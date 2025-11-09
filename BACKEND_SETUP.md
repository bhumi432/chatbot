# Backend Setup Guide

Quick guide to set up and run the FastAPI backend.

## Step 1: Navigate to Backend Directory

```bash
cd backend
```

## Step 2: Create Virtual Environment (Recommended)

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

## Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

## Step 4: Run the Backend Server

```bash
# Using uvicorn directly
uvicorn main:app --reload --port 8000

# Or using Python
python main.py
```

The server will start at `http://localhost:8000`

## Step 5: Verify Backend is Running

1. Open your browser and go to: http://localhost:8000/docs
2. You should see the Swagger UI with API documentation
3. Test the `/health` endpoint: http://localhost:8000/health

## Step 6: Update Frontend Configuration

1. Go back to the root directory:
   ```bash
   cd ..
   ```

2. Update your `.env` file:
   ```env
   VITE_API_BASE=http://localhost:8000
   VITE_USE_MOCK_API=false
   ```

3. Restart your frontend dev server:
   ```bash
   npm run dev
   ```

## Step 7: Test the Integration

1. Open the frontend at http://localhost:3000
2. Send a message in the chatbot
3. You should see responses from the backend (placeholder responses until you integrate an LLM)

## Next Steps: Integrate LLM

The backend currently returns placeholder responses. To get real AI responses:

1. Choose an LLM provider (Hugging Face, OpenAI, Ollama, etc.)
2. Follow the integration guide in `backend/README.md`
3. Update the `generate_response()` function in `backend/main.py`
4. Add your API keys to environment variables

## Troubleshooting

### Port 8000 already in use
```bash
# Use a different port
uvicorn main:app --reload --port 8001

# Then update frontend .env:
# VITE_API_BASE=http://localhost:8001
```

### Module not found errors
```bash
# Make sure you're in the backend directory
cd backend

# Activate virtual environment
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Reinstall dependencies
pip install -r requirements.txt
```

### CORS errors
- Make sure backend is running
- Check that frontend URL is in `allow_origins` in `backend/main.py`
- Verify `VITE_API_BASE` in frontend `.env` matches backend URL

### Connection refused
- Verify backend is running on the correct port
- Check `VITE_API_BASE` in frontend `.env`
- Make sure both frontend and backend are running
