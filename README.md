# Chatbot Frontend

A modern, interactive chatbot UI built with React, TypeScript, and Tailwind CSS. This frontend communicates with a FastAPI backend to provide a seamless chat experience with action buttons, streaming support, and error handling.

## Features

- 💬 **Interactive Chat Interface** - Send messages and receive responses
- 🎯 **Action Buttons** - Configurable buttons (Summarize, Translate, Code, Reset)
- ⚡ **Streaming Support** - Real-time streaming responses with fallback
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS
- ♿ **Accessible** - ARIA labels and keyboard shortcuts
- 🔄 **Error Handling** - Retry mechanisms and error states
- 📱 **Responsive** - Works on desktop and mobile devices
- 🌙 **Dark Mode** - Automatic dark mode support

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool and dev server
- **Jest + React Testing Library** - Testing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (copy from `env.example`):
```bash
cp env.example .env
```

3. Configure your backend URL in `.env`:
```env
VITE_API_BASE=http://localhost:8000
```

4. For development with mock API (backend not required):
```env
VITE_USE_MOCK_API=true
VITE_API_BASE=http://localhost:8000
```

## Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Building

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Testing

Run tests:
```bash
npm test
```

Watch mode:
```bash
npm run test:watch
```

## Backend API Contract

### Endpoint

**POST** `{BASE_URL}/chat`

### Request Body

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Explain recursion simply."
    }
  ],
  "action": "summarize",
  "conversation_id": "conv_12345"
}
```

**Fields:**
- `messages` (array): Array of message objects with `role` ("user" | "system" | "assistant") and `content` (string)
- `action` (string | null): Optional action name from the button panel
- `conversation_id` (string | null): Optional conversation ID to continue context

### Response (Success)

```json
{
  "conversation_id": "conv_12345",
  "reply": "Recursion is when a function calls itself...",
  "metadata": {
    "model": "local-llama-7B",
    "tokens": 78
  }
}
```

**Fields:**
- `conversation_id` (string): Unique conversation identifier
- `reply` (string): Bot's response text
- `metadata` (object, optional): Additional metadata (model name, token count, etc.)

### Response (Error)

```json
{
  "error": "Error message",
  "message": "Detailed error message",
  "code": "ERROR_CODE"
}
```

### Streaming Support (Optional)

The frontend supports Server-Sent Events (SSE) for streaming responses. The backend can return a streaming response with `Content-Type: text/event-stream`. The frontend will gracefully fallback to regular JSON responses if streaming is not available.

**Streaming Format:**
```
data: {"reply": "chunk1"}
data: {"reply": "chunk2"}
data: [DONE]
```

## FastAPI Backend Example

Here's a minimal FastAPI backend implementation:

```python
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

app = FastAPI()

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    action: Optional[str] = None
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    metadata: Optional[Dict[str, Any]] = None

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    # Handle reset action
    if request.action == "reset":
        return ChatResponse(
            conversation_id=f"conv_{hash(str(request))}",
            reply="Conversation has been reset. How can I help you?",
            metadata={"model": "your-model", "tokens": 10}
        )
    
    # Process messages and generate response
    # TODO: Integrate with your LLM API (Hugging Face, local LLM, etc.)
    # DO NOT expose API keys in the frontend - handle all LLM calls in the backend
    
    last_message = request.messages[-1].content if request.messages else ""
    
    # Mock response (replace with actual LLM call)
    reply = f"Echo: {last_message}"
    
    return ChatResponse(
        conversation_id=request.conversation_id or f"conv_{hash(str(request))}",
        reply=reply,
        metadata={"model": "your-model", "tokens": len(reply.split())}
    )
```

**Important Notes:**
- Always keep API keys and secrets in the backend
- The frontend should never directly call LLM APIs
- Handle CORS properly for frontend-backend communication
- Implement proper error handling and validation

## Configuration

### Action Buttons

Configure action buttons in `src/App.tsx`:

```typescript
const ACTION_BUTTONS: ActionButton[] = [
  {
    id: 'summarize',
    label: 'Summarize',
    description: 'Summarize the conversation',
  },
  // Add more buttons...
];
```

### Environment Variables

- `VITE_API_BASE` - Backend API base URL (default: `http://localhost:8000`)
- `VITE_USE_MOCK_API` - Use mock API for development (set to `"true"` to enable)

## Project Structure

```
src/
  ├── components/          # React components
  │   ├── ChatWindow.tsx   # Message list container
  │   ├── MessageItem.tsx  # Single message bubble
  │   ├── Composer.tsx     # Input box and send button
  │   └── ButtonPanel.tsx  # Action buttons
  ├── hooks/
  │   └── useChat.ts       # Chat state management hook
  ├── utils/
  │   └── api.ts           # API wrapper for backend calls
  ├── mocks/
  │   └── api.ts           # Mock API responses
  ├── types/
  │   └── index.ts         # TypeScript type definitions
  ├── styles/
  │   └── tailwind.css     # Tailwind CSS styles
  ├── App.tsx              # Main app component
  └── main.tsx             # Entry point

tests/
  ├── ChatWindow.test.tsx  # Component tests
  └── setup.ts             # Test setup
```

## Keyboard Shortcuts

- **Enter** - Send message
- **Shift + Enter** - New line

## Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation support
- Screen reader friendly
- Proper semantic HTML

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
