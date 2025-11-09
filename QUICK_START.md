# 🚀 Quick Start Guide - Everything is Ready!

## ✅ Setup Complete!

Your chatbot is fully configured and ready to use:

1. ✅ **Backend**: Gemini API key is configured
2. ✅ **Frontend**: Connected to backend (mock mode disabled)
3. ✅ **Dependencies**: All packages installed

## 🎯 Start the Application

### Step 1: Start the Backend Server

**Option A: Use the startup script (Easiest)**
```bash
cd backend
START_SERVER.bat
```

**Option B: Manual start**
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

You should see:
```
✅ Gemini API configured successfully with gemini-2.0-flash-exp
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Step 2: Start the Frontend

Open a **new terminal window** and run:

```bash
cd C:\Users\BHUMI\OneDrive\Desktop\chatbot
npm run dev
```

The frontend will open at `http://localhost:3000`

## 🧪 Test the Chatbot

1. **Open your browser** and go to: http://localhost:3000
2. **Send a message** - You should get real AI responses from Gemini!
3. **Try action buttons**:
   - **Summarize** - Summarizes the conversation
   - **Translate** - Translates to Spanish
   - **Code** - Generates code examples
   - **Reset** - Resets the conversation

## 📁 File Locations

- **Backend API Key**: `backend/.env` (already configured!)
- **Frontend Config**: `.env` (already configured!)
- **Backend Code**: `backend/main.py`
- **Frontend Code**: `src/App.tsx`

## 🔧 Troubleshooting

### Backend won't start
- Make sure you're in the `backend` folder
- Check that `.env` file exists with your API key
- Verify virtual environment is activated

### Frontend shows "Failed to fetch"
- Make sure backend is running on port 8000
- Check that `VITE_USE_MOCK_API=false` in frontend `.env`
- Restart both frontend and backend

### API errors
- Verify your Gemini API key is correct
- Check your API quota at https://aistudio.google.com/
- Review backend logs for error messages

## 🎉 You're All Set!

Your chatbot is ready to use with Google Gemini 2.0 Flash!

Happy chatting! 🚀
