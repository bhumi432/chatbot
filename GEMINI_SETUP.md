# Gemini 2.0 Flash Integration Guide

This guide will help you set up Google Gemini 2.0 Flash Experimental model (or Gemini 1.5 Flash) with your chatbot backend.

## Quick Start (Windows)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Run setup script:**
   ```bash
   setup.bat
   ```

3. **Get your Gemini API key:**
   - Visit: https://aistudio.google.com/app/apikey
   - Create an API key and copy it

4. **Add API key to `.env`:**
   - Open `backend/.env`
   - Add: `GEMINI_API_KEY=your_api_key_here`

5. **Start the server:**
   ```bash
   venv\Scripts\activate
   uvicorn main:app --reload --port 8000
   ```

## Step 1: Get Your Gemini API Key

1. **Go to Google AI Studio:**
   - Visit: https://aistudio.google.com/app/apikey
   - Sign in with your Google account

2. **Create an API Key:**
   - Click "Create API Key"
   - Select or create a Google Cloud project
   - Copy your API key (starts with `AIza...`)

3. **Note:** Keep your API key secure and never commit it to version control!

## Step 2: Configure Backend

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a `.env` file:**
   ```bash
   # Copy the example file
   cp .env.example .env
   ```

3. **Add your API key to `.env`:**
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

   Replace `your_actual_api_key_here` with your actual Gemini API key.

## Step 3: Install Dependencies

1. **Activate your virtual environment:**
   ```bash
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

2. **Install/Update dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   This will install:
   - `google-generativeai` - Gemini API client
   - `python-dotenv` - For loading environment variables

## Step 4: Run the Backend

```bash
uvicorn main:app --reload --port 8000
```

You should see:
```
✅ Gemini API configured successfully
INFO:     Uvicorn running on http://0.0.0.0:8000
```

## Step 5: Verify Integration

1. **Check backend logs:**
   - You should see "✅ Gemini API configured successfully"
   - If you see a warning, check your API key

2. **Test the API:**
   - Open http://localhost:8000/docs
   - Try the `/chat` endpoint with a test message
   - You should get a real AI response from Gemini

3. **Test from frontend:**
   - Make sure frontend `.env` has `VITE_USE_MOCK_API=false`
   - Send a message in the chatbot
   - You should see responses from Gemini!

## Step 6: Update Frontend Configuration

1. **Go to root directory:**
   ```bash
   cd ..
   ```

2. **Update `.env` file:**
   ```env
   VITE_API_BASE=http://localhost:8000
   VITE_USE_MOCK_API=false
   ```

3. **Restart frontend dev server:**
   ```bash
   npm run dev
   ```

## Features

### Action Buttons

The backend handles different actions:

- **Summarize**: Asks Gemini to summarize the conversation
- **Translate**: Translates user message to Spanish
- **Code**: Requests code examples from Gemini
- **Reset**: Resets the conversation

### Model Information

- **Model**: `gemini-2.0-flash-exp` (Gemini 2.5 Flash)
- **Provider**: Google Gemini
- **Speed**: Very fast responses
- **Cost**: Free tier available (with rate limits)

## Troubleshooting

### Error: "GEMINI_API_KEY not found"

**Solution:**
1. Check that `.env` file exists in `backend/` directory
2. Verify `GEMINI_API_KEY=your_key` is in the file
3. Make sure there are no spaces around the `=` sign
4. Restart the backend server

### Error: "API key is invalid"

**Solution:**
1. Verify your API key is correct
2. Check that you copied the entire key
3. Make sure there are no extra spaces or characters
4. Get a new API key from https://aistudio.google.com/app/apikey

### Error: "Quota exceeded" or "Rate limit"

**Solution:**
1. You've hit the free tier rate limit
2. Wait a bit and try again
3. Consider upgrading your Google Cloud plan
4. Check your usage at https://aistudio.google.com/

### Error: "Module not found: google.generativeai"

**Solution:**
```bash
cd backend
pip install google-generativeai python-dotenv
```

### Backend not responding

**Solution:**
1. Check that backend is running: `http://localhost:8000/health`
2. Check backend logs for errors
3. Verify CORS is configured correctly
4. Check that frontend URL matches CORS settings

## API Usage and Limits

### Free Tier Limits

- **Requests per minute**: Varies by account
- **Daily quota**: Check your Google Cloud console
- **Rate limits**: May apply during high traffic

### Monitoring Usage

1. **Google AI Studio Dashboard:**
   - Visit: https://aistudio.google.com/
   - Check your usage and quotas

2. **Google Cloud Console:**
   - Monitor API usage
   - Set up billing alerts
   - Check rate limits

## Advanced Configuration

### Change Model

To use a different Gemini model, update `main.py`:

```python
# Use Gemini Pro instead
GEMINI_MODEL = genai.GenerativeModel('gemini-pro')

# Use Gemini 1.5 Flash
GEMINI_MODEL = genai.GenerativeModel('gemini-1.5-flash')
```

### Adjust Generation Settings

You can configure generation parameters:

```python
generation_config = {
    "temperature": 0.7,
    "top_p": 0.8,
    "top_k": 40,
    "max_output_tokens": 2048,
}

GEMINI_MODEL = genai.GenerativeModel(
    'gemini-2.0-flash-exp',
    generation_config=generation_config
)
```

### Add Safety Settings

Configure content filtering:

```python
safety_settings = [
    {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
    {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
    {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
    {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
]

GEMINI_MODEL = genai.GenerativeModel(
    'gemini-2.0-flash-exp',
    safety_settings=safety_settings
)
```

## Security Best Practices

1. **Never commit `.env` file** to version control
2. **Use environment variables** in production
3. **Rotate API keys** regularly
4. **Monitor usage** for unexpected activity
5. **Set up billing alerts** in Google Cloud
6. **Use least privilege** principles for API keys

## Next Steps

1. ✅ Gemini is integrated and working
2. 🔄 Test all action buttons (summarize, translate, code)
3. 🔄 Customize system prompts for your use case
4. 🔄 Add error handling and retry logic
5. 🔄 Monitor usage and optimize costs
6. 🔄 Deploy to production

## Support

- **Gemini API Docs**: https://ai.google.dev/docs
- **Google AI Studio**: https://aistudio.google.com/
- **API Reference**: https://ai.google.dev/api
- **Pricing**: https://ai.google.dev/pricing

Happy chatting! 🚀
