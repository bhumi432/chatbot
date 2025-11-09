# Troubleshooting Guide

## Error: "Failed to fetch"

This error occurs when the frontend cannot connect to the backend API. Here are the solutions:

### Solution 1: Enable Mock API Mode (Recommended for Testing)

If you don't have a backend running yet, enable mock mode:

1. **Open your `.env` file** in the root directory
2. **Set the following:**
   ```env
   VITE_USE_MOCK_API=true
   VITE_API_BASE=http://localhost:8000
   ```
3. **Restart your development server:**
   - Stop the server (Ctrl+C)
   - Start it again: `npm run dev`
4. **Refresh your browser**

Mock mode will simulate API responses without requiring a backend.

### Solution 2: Start Your Backend Server

If you have a FastAPI backend:

1. **Make sure your backend is running:**
   ```bash
   # In your backend directory
   uvicorn main:app --reload --port 8000
   ```

2. **Check that the backend is accessible:**
   - Open `http://localhost:8000/docs` in your browser
   - You should see the FastAPI Swagger UI

3. **Set your `.env` file:**
   ```env
   VITE_USE_MOCK_API=false
   VITE_API_BASE=http://localhost:8000
   ```

4. **Restart your frontend dev server**

### Solution 3: Fix CORS Issues

If your backend is running but you're still getting errors:

1. **Make sure CORS is enabled in your FastAPI backend:**
   ```python
   from fastapi import FastAPI
   from fastapi.middleware.cors import CORSMiddleware
   
   app = FastAPI()
   
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:3000"],  # Your frontend URL
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

2. **Restart your backend server**

### Solution 4: Check Network Tab

1. **Open browser DevTools** (F12)
2. **Go to the Network tab**
3. **Try sending a message**
4. **Look for the `/chat` request:**
   - If it shows "Failed" or "CORS error", check your backend
   - If it shows 404, check your backend endpoint URL
   - If there's no request, check your `.env` file

### Solution 5: Verify Environment Variables

1. **Check your `.env` file exists** in the root directory
2. **Verify the format:**
   ```env
   VITE_API_BASE=http://localhost:8000
   VITE_USE_MOCK_API=true
   ```
   - No quotes around values
   - No spaces around the `=` sign
   - Use `VITE_` prefix (for Vite)

3. **After changing `.env`, restart your dev server**

### Quick Fix Checklist

- [ ] `.env` file exists in root directory
- [ ] `VITE_USE_MOCK_API=true` is set (for testing without backend)
- [ ] Dev server was restarted after changing `.env`
- [ ] Browser was refreshed
- [ ] Backend is running (if not using mock mode)
- [ ] Backend URL matches `VITE_API_BASE` in `.env`
- [ ] CORS is configured in backend (if using real backend)

### Still Having Issues?

1. **Check the browser console** for detailed error messages
2. **Check the terminal** where your dev server is running
3. **Verify your backend endpoint** responds to POST requests at `/chat`
4. **Try mock mode first** to verify the frontend works

## Other Common Issues

### Issue: Styles Not Loading

**Solution:**
- Make sure Tailwind CSS is installed: `npm install`
- Check that `src/styles/tailwind.css` is imported in `src/main.tsx`
- Restart the dev server

### Issue: TypeScript Errors

**Solution:**
- Run `npm install` to ensure all dependencies are installed
- Check `tsconfig.json` is correct
- Restart your IDE/editor

### Issue: Tests Not Running

**Solution:**
- Make sure all test dependencies are installed: `npm install`
- Check `jest.config.js` and `babel.config.js` exist
- Run `npm test` to see specific error messages
