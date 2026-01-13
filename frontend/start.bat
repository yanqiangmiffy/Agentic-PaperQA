@echo off
echo Starting PaperQA Frontend...

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Start development server
echo Starting Vite dev server on http://localhost:3000
npm run dev

pause
