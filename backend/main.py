import json
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
client = Groq(api_key=os.getenv("GROQ_API_KEY"))
model = "openai/gpt-oss-120b"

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


def read_pdf(file_path: Path) -> str:
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text


def parse_resume(resume_text: str) -> Resume:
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
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Parse the following resume:\n\n{resume_text}"},
        ],
        response_format={"type": "json_object"},
    )
    data = json.loads(response.choices[0].message.content)
    return Resume(**data)


def ask_candidate(question: str, resume: Resume) -> str:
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
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": question},
        ],
    )
    return response.choices[0].message.content


def evaluate_jd_match(job_description: str, resume: Resume) -> JDMatchResult:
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
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Job Description:\n\n{job_description}"},
        ],
        response_format={"type": "json_object"},
    )
    data = json.loads(response.choices[0].message.content)
    return JDMatchResult(**data)


resume_text = read_pdf(BASE_DIR / "Resume_GauravTripathiREAL.pdf")
cached_resume = parse_resume(resume_text)


@app.get("/api")
def home():
    return {"message": "HireMe AI backend is running", "candidate": cached_resume.name}


@app.get("/api/resume")
def get_resume():
    return cached_resume


@app.post("/api/chat")
def chat(request: ChatRequest):
    answer = ask_candidate(request.question, cached_resume)
    return {"answer": answer}


@app.post("/api/match-jd")
def match_jd(request: JDRequest):
    return evaluate_jd_match(request.job_description, cached_resume)