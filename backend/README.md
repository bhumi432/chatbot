# Chatbot Backend (FastAPI)

FastAPI backend server for the chatbot frontend. This backend implements the `/chat` endpoint that the frontend expects.

## Features

- ✅ FastAPI REST API
- ✅ CORS configured for frontend
- ✅ `/chat` endpoint matching frontend contract
- ✅ Action button support (summarize, translate, code, reset)
- ✅ Conversation ID management
- ✅ Error handling
- ✅ Ready for LLM integration

## Installation

1. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Running the Server

### Development Mode

```bash
# Using uvicorn directly
uvicorn main:app --reload --port 8000

# Or using Python
python main.py
```

The server will start at `http://localhost:8000`

### API Documentation

Once the server is running, you can access:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## API Endpoints

### POST /chat

Main endpoint for chat interactions.

**Request:**
```json
{
  "messages": [
    {"role": "user", "content": "Hello"}
  ],
  "action": "summarize",
  "conversation_id": "conv_123"
}
```

**Response:**
```json
{
  "conversation_id": "conv_123",
  "reply": "Response text",
  "metadata": {
    "model": "model-name",
    "tokens": 123
  }
}
```

## Integrating with LLM

The backend includes placeholder functions for LLM integration. You need to replace the `generate_response()` function in `main.py` with your actual LLM integration.

### Option 1: Hugging Face Inference API

1. Install dependencies:
   ```bash
   pip install huggingface_hub
   ```

2. Get your Hugging Face token from https://huggingface.co/settings/tokens

3. Update `generate_response()` in `main.py`:
   ```python
   from huggingface_hub import InferenceClient
   
   client = InferenceClient(token="your_hf_token")
   
   def generate_response(messages, action):
       response = client.chat_completion(
           model="meta-llama/Meta-Llama-3-8B-Instruct",
           messages=[{"role": msg.role, "content": msg.content} for msg in messages]
       )
       return response.choices[0].message.content
   ```

### Option 2: OpenAI API

1. Install dependencies:
   ```bash
   pip install openai
   ```

2. Get your OpenAI API key from https://platform.openai.com/api-keys

3. Update `generate_response()` in `main.py`:
   ```python
   from openai import OpenAI
   
   client = OpenAI(api_key="your_openai_key")
   
   def generate_response(messages, action):
       response = client.chat.completions.create(
           model="gpt-3.5-turbo",
           messages=[{"role": msg.role, "content": msg.content} for msg in messages]
       )
       return response.choices[0].message.content
   ```

### Option 3: Local Ollama

1. Install Ollama from https://ollama.ai

2. Run a model locally:
   ```bash
   ollama run llama2
   ```

3. Update `generate_response()` in `main.py`:
   ```python
   import requests
   
   def generate_response(messages, action):
       response = requests.post(
           "http://localhost:11434/api/chat",
           json={
               "model": "llama2",
               "messages": [{"role": msg.role, "content": msg.content} for msg in messages]
           }
       )
       return response.json()["message"]["content"]
   ```

### Option 4: Other LLM Providers

You can integrate with any LLM provider by updating the `generate_response()` function. Examples:
- Anthropic Claude API
- Google Gemini API
- Cohere API
- Local models via transformers library

## Environment Variables

Create a `.env` file for sensitive data:

```env
# LLM API Keys (example)
HUGGING_FACE_TOKEN=your_token_here
OPENAI_API_KEY=your_key_here

# Server configuration
HOST=0.0.0.0
PORT=8000
```

Load environment variables using `python-dotenv`:
```bash
pip install python-dotenv
```

```python
from dotenv import load_dotenv
load_dotenv()
```

## CORS Configuration

The backend is configured to allow requests from:
- `http://localhost:3000` (Vite dev server)
- `http://localhost:5173` (Alternative Vite port)

To add more origins, update the `allow_origins` list in `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://your-frontend-url.com",
    ],
    ...
)
```

## Testing

Test the API using curl:

```bash
# Health check
curl http://localhost:8000/health

# Chat endpoint
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello"}],
    "action": null,
    "conversation_id": null
  }'
```

Or use the Swagger UI at http://localhost:8000/docs

## Deployment

### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t chatbot-backend .
docker run -p 8000:8000 chatbot-backend
```

### Using Cloud Services

Deploy to:
- **Railway**: https://railway.app
- **Render**: https://render.com
- **Fly.io**: https://fly.io
- **AWS Lambda**: Use Mangum adapter
- **Google Cloud Run**: Container-based deployment
- **Azure Container Apps**: Container-based deployment

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit API keys** to version control
2. **Use environment variables** for sensitive data
3. **Implement rate limiting** for production
4. **Add authentication** if needed
5. **Validate and sanitize** user input
6. **Use HTTPS** in production
7. **Implement request logging** and monitoring

## Troubleshooting

### Port already in use
```bash
# Change port in main.py or use:
uvicorn main:app --reload --port 8001
```

### CORS errors
- Check that frontend URL is in `allow_origins`
- Verify backend is running
- Check browser console for specific error

### LLM integration not working
- Verify API keys are correct
- Check network connectivity
- Review LLM provider documentation
- Check server logs for errors

## Next Steps

1. ✅ Backend is ready and running
2. 🔄 Integrate with your preferred LLM
3. 🔄 Update frontend `.env` to disable mock mode
4. 🔄 Test end-to-end integration
5. 🔄 Deploy to production

## Support

For issues or questions:
- Check the main project README.md
- Review API documentation at /docs
- Check server logs for error messages
