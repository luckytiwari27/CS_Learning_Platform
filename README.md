# CS Learning Platform

Interactive lessons for computer science: sorting and binary search visualizers,
quizzes with saved progress, logic circuits, a CPU simulator, a Python code
visualizer and an AI tutor.

Stack: Next.js, TypeScript, Tailwind, FastAPI, SQLAlchemy, Pyodide, Gemini API.

## Run locally
Backend (from the project root):

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r backend/requirements.txt
    python -m pytest tests
    uvicorn backend.app.main:app --reload

Frontend:

    cd frontend
    npm install
    npm run dev

## Environment variables
Backend: GEMINI_API_KEY, DATABASE_URL, FRONTEND_URL
Frontend: NEXT_PUBLIC_API_URL