@echo off
echo ==========================================
echo   Starting Chatbot Backend Server
echo ==========================================
echo.

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found!
    echo.
    echo Please create .env file and add your GEMINI_API_KEY
    echo See PASTE_API_KEY_HERE.txt for instructions
    echo.
    pause
    exit /b 1
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Check if API key is set
findstr /C:"GEMINI_API_KEY=your_gemini_api_key_here" .env >nul
if %errorlevel% == 0 (
    echo.
    echo WARNING: You need to add your Gemini API key to .env file!
    echo Please edit .env and replace 'your_gemini_api_key_here' with your actual API key
    echo.
    pause
    exit /b 1
)

echo.
echo Starting server...
echo.
uvicorn main:app --reload --port 8000

pause
