# HireMe AI — Interactive macOS Portfolio & Recruiter Assistant

HireMe AI transforms a static PDF resume into an interactive macOS-inspired desktop web application. Recruiters and hiring managers can browse project folders, preview or download the resume, chat with an AI assistant grounded strictly in candidate data, and evaluate role fit using an automated Job Description (JD) Matcher.

## Key Features

- **macOS Desktop Experience:** Glassmorphic menu bar, live clock, desktop project folders, interactive Dock, and draggable floating windows with active z-index focus management.
- **Structured Resume Extraction:** Parses PDF resumes at server startup using `pypdf` and enforces strict Pydantic JSON schemas via the Groq API (`openai/gpt-oss-120b`).
- **Hallucination-Guardrailed AI Chat (`/api/chat`):** Answers technical and HR interview questions strictly from parsed resume context, rendering formatted Markdown replies.
- **JD Role Matcher (`/api/match-jd`):** Analyzes pasted job descriptions against candidate skills and experience, returning a compatibility score, matched skill tags, relevant projects, and a one-click chat pitch.
- **Serverless Monorepo Architecture:** Runs a React (Vite) frontend alongside a Python FastAPI backend deployed as serverless functions on Vercel.

## Architecture & Request Flow

1. **Cold Start / Startup Parsing:** On initialization, FastAPI extracts text from `backend/Resume_GauravTripathiREAL.pdf`, validates the structured output against the `Resume` Pydantic model, and caches it in memory.
2. **Hydration (`GET /api/resume`):** On page load, the React frontend fetches the cached JSON profile to dynamically populate desktop folders, the skills terminal, contact details, and resume preview.
3. **Interactive Inference (`POST /api/chat` & `POST /api/match-jd`):** User queries and job descriptions are evaluated against the cached resume object via Groq's low-latency inference API without re-parsing the PDF.

## Tech Stack

- **Frontend:** React, Vite, Custom CSS3 (Glassmorphism & Keyframe Animations), `lucide-react`, `react-markdown`
- **Backend:** Python, FastAPI, Pydantic, PyPDF, Python-Dotenv
- **AI & LLM:** Groq SDK (`openai/gpt-oss-120b` with JSON Schema Mode)
- **Deployment:** Vercel (Static Vite Build + Python Serverless Functions)

## Project Structure

```text
hiremeai/
├── api/
│   └── index.py                   # Vercel serverless ASGI entrypoint
├── backend/
│   ├── main.py                    # FastAPI routes, PDF parser & Groq inference
│   └── Resume_GauravTripathiREAL.pdf
├── frontend/
│   ├── public/
│   │   └── resume.pdf             # Static PDF for direct recruiter download
│   ├── src/
│   │   ├── App.jsx                # Desktop UI, draggable windows & JD matcher
│   │   └── App.css                # macOS window & Dock styling
│   └── vite.config.js             # Local /api dev proxy
├── requirements.txt               # Python runtime dependencies
└── vercel.json                    # Build & rewrite configuration