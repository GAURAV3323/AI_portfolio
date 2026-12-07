import json
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
MODEL_NAME = "openai/gpt-oss-120b"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    duration: str | None = None
    description: str | None = None
    skills_used: list[str] = []


class Resume(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    total_experience_years: float | None = None
    skills: list[str] = []
    experiences: list[Experience] = []
    education: list[str] = []
    projects: list[str] = []
    certifications: list[str] = []


class ChatRequest(BaseModel):
    question: str


class JDRequest(BaseModel):
    job_description: str


class JDMatchResult(BaseModel):
    match_score: int
    summary: str
    matched_skills: list[str] = []
    relevant_projects: list[str] = []
    missing_or_partial: list[str] = []


_cached_resume: Resume | None = None


def get_groq_client() -> Groq:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing in Vercel Environment Variables.",
        )
    return Groq(api_key=api_key)


def read_pdf(file_path: Path) -> str:
    if not file_path.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Resume PDF not found at {file_path}",
        )
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text


def get_cached_resume() -> Resume:
    global _cached_resume
    if _cached_resume is not None:
        return _cached_resume

    client = get_groq_client()
    resume_text = read_pdf(BASE_DIR / "Resume_GauravTripathiREAL.pdf")
    resume_schema = Resume.model_json_schema()

    system_prompt = f"""
    You are an expert resume parser.
    Extract information from the resume based on its meaning, not only based on exact section headings.
    Return ONLY valid JSON matching this schema:

    {resume_schema}

    Important rules:
    1. Do not invent information.
    2. If a value is not available, return null.
    3. If a list has no information, return an empty list.
    4. Include internships inside experiences.
    5. Extract skills mentioned across the entire resume.
    """
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Parse the following resume:\n\n{resume_text}"},
        ],
        response_format={"type": "json_object"},
    )
    data = json.loads(response.choices[0].message.content)
    _cached_resume = Resume(**data)
    return _cached_resume


@app.get("/api")
@app.get("/")
def home():
    return {
        "message": "HireMe AI backend is running",
        "groq_key_configured": bool(os.getenv("GROQ_API_KEY")),
    }


@app.get("/api/resume")
@app.get("/resume")
def get_resume():
    return get_cached_resume()


@app.post("/api/chat")
@app.post("/chat")
def chat(request: ChatRequest):
    resume = get_cached_resume()
    client = get_groq_client()
    system_prompt = f"""
You are an AI assistant representing a job candidate.

Below is everything you know about the candidate:
{resume.model_dump_json(indent=2)}

Rules:
1. Answer only using this information.
2. Never hallucinate.
3. If information is unavailable, say: "I don't have enough information to answer that."
4. Be professional and concise.
5. Answer as if HR or a technical interviewer is interviewing this candidate.
"""
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": request.question},
        ],
    )
    return {"answer": response.choices[0].message.content}


@app.post("/api/match-jd")
@app.post("/match-jd")
def match_jd(request: JDRequest):
    resume = get_cached_resume()
    client = get_groq_client()
    match_schema = JDMatchResult.model_json_schema()
    system_prompt = f"""
You are an expert technical recruiter evaluating how well a candidate's resume matches a job description.

Candidate Resume:
{resume.model_dump_json(indent=2)}

Return ONLY valid JSON matching this schema:
{match_schema}

Rules:
1. Base everything strictly on the candidate's actual resume—never invent skills or experience.
2. Give a realistic match_score between 0 and 100.
3. Keep summary to 2-3 punchy, recruiter-friendly sentences highlighting strongest alignment.
4. List only skills actually present in the resume under matched_skills.
5. List relevant projects or experiences from the resume under relevant_projects.
6. List key JD requirements not explicitly shown on the resume under missing_or_partial (max 4 items).
"""
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Job Description:\n\n{request.job_description}"},
        ],
        response_format={"type": "json_object"},
    )
    data = json.loads(response.choices[0].message.content)
    return JDMatchResult(**data)