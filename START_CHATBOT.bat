@echo off
echo ==========================================
echo   Starting Chatbot Application
echo ==========================================
echo.

REM Start backend server in a new window
echo Starting backend server...
start "Chatbot Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload --port 8000"

REM Wait a bit for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server
echo Starting frontend server...
echo.
echo Backend is running in a separate window.
echo Frontend will open in your browser shortly...
echo.

npm run dev

pause
