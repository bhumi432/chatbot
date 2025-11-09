"""
FastAPI Backend for Chatbot
Implements the /chat endpoint that the frontend expects
Integrated with Google Gemini 2.5 Flash model
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
import os
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="Chatbot API",
    description="Backend API for the chatbot frontend with Gemini 2.5 Flash",
    version="1.0.0"
)

# ============================================================================
# Gemini API Configuration
# ============================================================================

# Load Gemini API key from environment variable
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    # Configure Gemini API
    genai.configure(api_key=GEMINI_API_KEY)
    # Use Gemini 2.0 Flash Experimental (latest fast model)
    # Alternative models: 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'
    try:
        GEMINI_MODEL = genai.GenerativeModel('gemini-2.0-flash-exp')
        print("✅ Gemini API configured successfully with gemini-2.0-flash-exp")
    except Exception as e:
        # Fallback to stable model if experimental is not available
        print(f"⚠️  Experimental model not available, using gemini-1.5-flash: {e}")
        GEMINI_MODEL = genai.GenerativeModel('gemini-1.5-flash')
        print("✅ Gemini API configured successfully with gemini-1.5-flash")
else:
    GEMINI_MODEL = None
    print("⚠️  WARNING: GEMINI_API_KEY not found. Set it in your environment or .env file")
    print("   The API will return placeholder responses until configured.")

# CORS middleware - Configure this for your frontend URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Vite dev server
        "http://localhost:5173",  # Alternative Vite port
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# Data Models (matching frontend contract)
# ============================================================================

class Message(BaseModel):
    """Chat message model"""
    role: str  # "user" | "system" | "assistant"
    content: str


class ChatRequest(BaseModel):
    """Request model for /chat endpoint"""
    messages: List[Message]
    action: Optional[str] = None
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    """Response model for /chat endpoint"""
    conversation_id: str
    reply: str
    metadata: Optional[Dict[str, Any]] = None


# ============================================================================
# Gemini LLM Integration
# ============================================================================

def _build_gemini_history(messages: List[Message]) -> list:
    """
    Build Gemini chat history from message list.
    
    Args:
        messages: List of messages (excluding the current user message)
        
    Returns:
        List of chat history items in Gemini format
    """
    history = []
    for msg in messages:
        if msg.role == "user":
            history.append({"role": "user", "parts": [msg.content]})
        elif msg.role == "assistant":
            history.append({"role": "model", "parts": [msg.content]})
    return history


def generate_response(
    messages: List[Message],
    action: Optional[str] = None
) -> str:
    """
    Generate a response using Google Gemini 2.5 Flash model.
    
    Args:
        messages: List of conversation messages
        action: Optional action from button panel (summarize, translate, code, reset)
        
    Returns:
        Generated response text from Gemini
    """
    # Handle reset action
    if action == "reset":
        return "Conversation has been reset. How can I help you today?"
    
    # Check if Gemini is configured
    if not GEMINI_MODEL:
        # Fallback to placeholder if Gemini is not configured
        last_message = messages[-1] if messages else None
        user_content = last_message.content if last_message else "Hello"
        return f"I understand you said: '{user_content}'. Please configure GEMINI_API_KEY in your environment variables to enable AI responses."
    
    try:
        # Get the current user message (last message)
        current_message = messages[-1] if messages else None
        if not current_message or current_message.role != "user":
            return "Error: No user message found in the request."
        
        user_message = current_message.content
        
        # Handle different actions with prompts
        if action == "summarize":
            # For summarize, include full conversation context
            conversation_text = "\n".join([
                f"{'User' if msg.role == 'user' else 'Assistant'}: {msg.content}" 
                for msg in messages if msg.role in ["user", "assistant"]
            ])
            user_message = f"Please provide a concise summary of the following conversation:\n\n{conversation_text}"
            # Use generate_content for summarize since we're providing full context
            response = GEMINI_MODEL.generate_content(user_message)
        elif action == "translate":
            user_message = f"Translate the following text to Spanish. Only provide the translation without any additional explanation:\n\n{user_message}"
            # Build history for translate (maintain context)
            history = _build_gemini_history(messages[:-1])
            if history:
                chat = GEMINI_MODEL.start_chat(history=history)
                response = chat.send_message(user_message)
            else:
                response = GEMINI_MODEL.generate_content(user_message)
        elif action == "code":
            user_message = f"Provide a clear, well-commented code example for: {user_message}. Use proper code formatting with markdown code blocks."
            # Build history for code (maintain context)
            history = _build_gemini_history(messages[:-1])
            if history:
                chat = GEMINI_MODEL.start_chat(history=history)
                response = chat.send_message(user_message)
            else:
                response = GEMINI_MODEL.generate_content(user_message)
        else:
            # Default: regular conversation with history
            history = _build_gemini_history(messages[:-1])
            if history:
                chat = GEMINI_MODEL.start_chat(history=history)
                response = chat.send_message(user_message)
            else:
                # No history, start fresh conversation
                response = GEMINI_MODEL.generate_content(user_message)
        
        # Extract text from response
        return response.text
        
    except Exception as e:
        # Handle errors gracefully
        error_msg = str(e)
        print(f"Error calling Gemini API: {error_msg}")
        
        # Return user-friendly error message
        if "API_KEY" in error_msg or "authentication" in error_msg.lower():
            return "Error: Gemini API key is invalid or not configured. Please check your GEMINI_API_KEY environment variable."
        elif "quota" in error_msg.lower() or "rate limit" in error_msg.lower():
            return "Error: API quota exceeded or rate limit reached. Please try again later."
        else:
            return f"Error generating response: {error_msg}. Please try again."


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "message": "Chatbot API is running",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Main chat endpoint that the frontend calls
    
    Request body:
    {
        "messages": [{"role": "user", "content": "Hello"}],
        "action": "summarize",  # optional
        "conversation_id": "conv_123"  # optional
    }
    
    Response:
    {
        "conversation_id": "conv_123",
        "reply": "Response text",
        "metadata": {"model": "model-name", "tokens": 123}
    }
    """
    try:
        # Handle reset action
        if request.action == "reset":
            # Create a new conversation ID
            conversation_id = f"conv_{uuid.uuid4().hex[:12]}"
            reply = generate_response(request.messages, request.action)
            return ChatResponse(
                conversation_id=conversation_id,
                reply=reply,
                metadata={
                    "model": "placeholder",
                    "tokens": len(reply.split()),
                    "action": "reset"
                }
            )
        
        # Generate response using LLM (placeholder)
        reply = generate_response(request.messages, request.action)
        
        # Use existing conversation_id or create a new one
        conversation_id = request.conversation_id or f"conv_{uuid.uuid4().hex[:12]}"
        
        # Calculate tokens (rough estimate)
        token_count = len(reply.split())
        
        # Return response
        return ChatResponse(
            conversation_id=conversation_id,
            reply=reply,
            metadata={
                "model": "gemini-2.0-flash-exp" if GEMINI_MODEL else "placeholder",
                "tokens": token_count,
                "action": request.action,
                "timestamp": datetime.now().isoformat(),
                "provider": "google-gemini" if GEMINI_MODEL else "placeholder"
            }
        )
        
    except Exception as e:
        # Handle errors
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Internal server error",
                "message": str(e),
                "code": "INTERNAL_ERROR"
            }
        )


# ============================================================================
# Run the server
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
