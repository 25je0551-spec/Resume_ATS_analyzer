import json
import os
from typing import List, Optional, cast

import fitz
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import StreamingResponse
from groq import Groq
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_groq import ChatGroq
from pydantic import BaseModel, Field
from tavily import TavilyClient

app = FastAPI()

PREFERRED_GROQ_MODELS = [
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
]


class StructuredChatGroq(ChatGroq):
    """ChatGroq wrapper defaulting structured outputs to json_schema for Groq OSS models."""

    def with_structured_output(
        self, schema=None, *, method="json_schema", include_raw=False, strict=None, **kwargs
    ):
        return super().with_structured_output(
            schema,
            method=method,
            include_raw=include_raw,
            strict=strict,
            **kwargs,
        )


class Workexperience(BaseModel):
    company: Optional[str] = Field(description="Name of the company")
    title: Optional[str] = Field(description="Job title")
    start_date: Optional[str] = Field(description="Start date of employment")
    end_date: Optional[str] = Field(description="End date of employment, or 'Present'")
    responsibilities: Optional[List[str]] = Field(
        description="List of key duties and achievements"
    )


class Education(BaseModel):
    institution: Optional[str] = Field(description="Name of the university or school")
    degree: Optional[str] = Field(description="Degree obtained")
    graduation_year: Optional[str] = Field(description="Year of graduation")


class CandidateProfile(BaseModel):
    name: Optional[str] = Field(description="Full name of the candidate")
    email: Optional[str] = Field(description="Email address")
    phone: Optional[str] = Field(description="Phone number")
    skills: Optional[List[str]] = Field(
        description="List of all technical and soft skills mentioned"
    )
    experience: Optional[List[Workexperience]] = Field(description="List of work experiences")
    education: Optional[List[Education]] = Field(description="List of educational background")


class ATSanalysis(BaseModel):
    ats_score: int = Field(
        description="An overall alignment score from 0 to 100 evaluating how well the candidate fits the job description and resume best practices."
    )
    strengths: List[str] = Field(
        description="3-5 key areas where the candidate's profile strongly matches the requirements or demonstrates excellence."
    )
    weaknesses: List[str] = Field(
        description="Areas where the candidate is missing key requirements, links, or fails to show impact"
    )
    suggestions: List[str] = Field(
        description="Actionable, concrete steps the candidate can take to improve their resume and match percentage."
    )


class SkillGapAnalysis(BaseModel):
    matching_skills: List[str] = Field(
        description="Skills the candidate possesses that match the job description."
    )
    missing_skills: List[str] = Field(
        description="Key skills required by the job that are missing from the resume."
    )
    learning_priority: List[str] = Field(
        description="arrange the missing skills in priority order starting from highly required skills to least required skills"
    )
    overall_gap_assessment: str = Field(
        description="A 1-2 sentence summary of the candidate's skill alignment."
    )


class ImprovedBullets(BaseModel):
    original: str = Field(description="Original resume bullets")
    improved: str = Field(description="improved ATS friendly bullets")


class ResumeImprovement(BaseModel):
    improved_bullets: List[ImprovedBullets] = Field(
        description="A list of the top 2 bullet points that needed the most improvement, along with their rewritten versions."
    )
    overall_feedback: List[str] = Field(
        description=" 2-3 sentence professional summary to give overall feedback."
    )


class Internship(BaseModel):
    title: str = Field(description="Internship title")
    company: str = Field(description="Company name")
    application_link: str


class InternshipList(BaseModel):
    internships: List[Internship]


def resolve_groq_model(api_key: str) -> str:
    override = os.getenv("GROQ_MODEL", "").strip()
    try:
        client = Groq(api_key=api_key)
        available_ids = {m.id for m in client.models.list().data}
    except Exception:
        return override or "openai/gpt-oss-20b"

    if override and override in available_ids:
        return override
    for candidate in PREFERRED_GROQ_MODELS:
        if candidate in available_ids:
            return candidate
    return "openai/gpt-oss-20b"


def make_llm(model_id: str, temperature: float = 0.0) -> ChatGroq:
    if model_id.startswith("openai/"):
        return StructuredChatGroq(model=model_id, temperature=temperature)
    return ChatGroq(model=model_id, temperature=temperature)


def extract_text_from_bytes(pdf_bytes: bytes) -> str:
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    text = ""
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text += str(page.get_text("text")) + "\n"
    return text


def rank_jobs(profile: CandidateProfile, jobs: InternshipList):
    candidate_skills = {skill.lower() for skill in (profile.skills or [])}
    ranked_jobs = []

    for job in jobs.internships:
        job_text = job.title.lower()
        matched_skills = [skill for skill in candidate_skills if skill in job_text]
        score = int(len(matched_skills) / max(len(candidate_skills), 1) * 100)
        ranked_jobs.append(
            {
                "title": job.title,
                "company": job.company,
                "score": score,
                "matching_skills": matched_skills,
                "application_link": job.application_link,
            }
        )

    ranked_jobs.sort(key=lambda x: x["score"], reverse=True)
    return ranked_jobs


def ndjson_line(event_type: str, **payload) -> str:
    return json.dumps({"type": event_type, **payload}, ensure_ascii=False) + "\n"


@app.post("/api/py_analyze")
async def analyze_resume_endpoint(
    resume: UploadFile = File(...),
    jobDescription: str = Form(...),
):
    pdf_bytes = await resume.read()

    def event_stream():
        try:
            api_key = os.getenv("GROQ_API_KEY", "").strip()
            if not api_key:
                yield ndjson_line(
                    "error",
                    message=(
                        "GROQ_API_KEY is not configured in Vercel Environment Variables. "
                        "Add GROQ_API_KEY (and TAVILY_API_KEY) in Vercel Project Settings -> "
                        "Environment Variables and redeploy, or use Demo Mode."
                    ),
                )
                return

            if not jobDescription.strip():
                yield ndjson_line("error", message="Please provide a target job description.")
                return

            model_id = resolve_groq_model(api_key)
            llm_zero = make_llm(model_id, temperature=0.0)
            llm_low = make_llm(model_id, temperature=0.2)

            warnings: List[str] = []

            yield ndjson_line(
                "stage",
                stage="extract",
                status="running",
                message="Extracting text from PDF resume...",
            )
            raw_text = extract_text_from_bytes(pdf_bytes)
            if not raw_text.strip():
                yield ndjson_line(
                    "error",
                    message="Could not extract any readable text from the uploaded PDF.",
                )
                return
            yield ndjson_line(
                "stage", stage="extract", status="done", message="PDF text extracted."
            )

            yield ndjson_line(
                "stage",
                stage="parse",
                status="running",
                message="Parsing structured candidate profile...",
            )
            parse_prompt = PromptTemplate(
                template="""
    You are an expert HR assistant.

    Extract information from the resume.

IMPORTANT:
- Never invent information.
- Never use placeholder values such as John Doe, Jane Doe, john@example.com.
- If information is missing, return null or an empty value.
- Only return information explicitly present in the resume.

    Resume:
    {resume_text}

    Return all available information in the required structured format.
    If a field is missing, leave it empty.
    """,
                input_variables=["resume_text"],
            )
            profile = cast(
                CandidateProfile,
                (parse_prompt | llm_zero.with_structured_output(CandidateProfile)).invoke(
                    {"resume_text": raw_text}
                ),
            )
            yield ndjson_line(
                "stage", stage="parse", status="done", message="Candidate profile structured."
            )

            yield ndjson_line(
                "stage",
                stage="ats",
                status="running",
                message="Running ATS evaluation agent...",
            )
            ats_prompt = PromptTemplate(
                template="""
        You are an ATS (Applicant Tracking System) expert.

        Analyze the following candidate profile.

        Candidate Profile:
        {profile}
        Job Description:
        {job_description}

        Evaluate:

        1. Resume completeness
        2. Skill relevance
        3. Education
        4. Experience
        5. Project quality
        6. ATS friendliness

        Return:
        - score (0-100)
        - strengths
        - weaknesses
        - suggestions
        """,
                input_variables=["profile", "job_description"],
            )
            analysis = cast(
                ATSanalysis,
                (ats_prompt | llm_low.with_structured_output(ATSanalysis)).invoke(
                    {
                        "job_description": jobDescription,
                        "profile": profile.model_dump_json(),
                    }
                ),
            )
            yield ndjson_line(
                "stage", stage="ats", status="done", message="ATS score and audit ready."
            )

            yield ndjson_line(
                "stage",
                stage="skill_gap",
                status="running",
                message="Analyzing skill gaps and learning priorities...",
            )
            gap_prompt = PromptTemplate(
                template="""
        Candidate Skills:
        {skills}

        Job Description:
        {job_description}

        Identify:

        1. Skills already matched
        2. Missing skills
        3. Learning priority order

        """,
                input_variables=["skills", "job_description"],
            )
            gap_analysis = cast(
                SkillGapAnalysis,
                (gap_prompt | llm_zero.with_structured_output(SkillGapAnalysis)).invoke(
                    {
                        "skills": profile.skills or [],
                        "job_description": jobDescription,
                    }
                ),
            )
            yield ndjson_line(
                "stage", stage="skill_gap", status="done", message="Skill gap matrix complete."
            )

            yield ndjson_line(
                "stage",
                stage="improve",
                status="running",
                message="Rewriting resume bullets with ATS coach...",
            )
            improve_prompt = PromptTemplate(
                template="""
You are an expert resume coach.

Resume:
{resume}

Job Description:
{job_description}
IMPORTANT:
Return valid structured output.

improved_bullets MUST be a list.
Do NOT return improved_bullets as a string.

Tasks:

1. Rewrite weak resume bullet points.
2. Improve ATS keywords.
3. Add measurable impact where appropriate.
4. Make the resume more attractive to recruiters.

Return:
- improved_bullets
- overall_feedback
""",
                input_variables=["resume", "job_description"],
            )
            improvement = cast(
                ResumeImprovement,
                (improve_prompt | llm_zero.with_structured_output(ResumeImprovement)).invoke(
                    {
                        "resume": raw_text[:3000],
                        "job_description": jobDescription[:1000],
                    }
                ),
            )
            yield ndjson_line(
                "stage",
                stage="improve",
                status="done",
                message="Bullet improvements generated.",
            )

            yield ndjson_line(
                "stage",
                stage="internships",
                status="running",
                message="Searching and ranking live internship matches...",
            )
            ranked_jobs = []
            search_query = ""
            try:
                tavily_key = os.getenv("TAVILY_API_KEY", "").strip()
                if not tavily_key:
                    warnings.append(
                        "Live internship search skipped: TAVILY_API_KEY is not set in Vercel Environment Variables."
                    )
                    yield ndjson_line(
                        "stage",
                        stage="internships",
                        status="skipped",
                        message="Internship search skipped (TAVILY_API_KEY missing).",
                    )
                elif not profile.skills:
                    warnings.append(
                        "No skills were parsed from the resume, so internship search was skipped."
                    )
                    yield ndjson_line(
                        "stage",
                        stage="internships",
                        status="skipped",
                        message="Skipped internship search (no skills parsed).",
                    )
                else:
                    query_prompt = PromptTemplate(
                        template="""
Generate a SHORT search query (maximum 10 words).
Examples:

Java Spring Boot Internship
Frontend React Internship
Data Analyst Internship SQL Excel
Python Backend Internship FastAPI

Return ONLY the search query.
Do not use AND, OR, brackets, explanations, or Boolean operators.

Candidate Skills:
{skills}
Rules:
1.Focus on internships.
2.Prioritize internships posted in the last 60 days.
3.Prioritize opportunities that are currently accepting applications.
4. Do NOT search for:
   - Reddit posts
   - Courses
   - Tutorials
   - YouTube videos
   - Certifications
   - Bootcamps
   - Training programs
   - Blogs
   - Career guides
   - Learning resources
5. Prioritize actual hiring opportunities from:
   - Internshala
   - Wellfound
   - Naukri
   - LinkedIn
   - Indeed
   - Company career pages
6. Use the candidate's strongest skills.
7. Do not assume AI/ML unless present in the resume.
8. Return only one concise search query.
9. Maximum 10 words.
""",
                        input_variables=["skills"],
                    )
                    query = (query_prompt | llm_low | StrOutputParser()).invoke(
                        {"skills": ", ".join((profile.skills or [])[:20])}
                    )
                    search_query = str(query)[:350]
                    tavily_client = TavilyClient(api_key=tavily_key)
                    search_results = tavily_client.search(
                        query=search_query, max_results=6, search_depth="advanced"
                    )["results"]
                    for item in search_results:
                        if "content" in item:
                            item["content"] = item["content"][:500]

                    extract_prompt = PromptTemplate(
                        template="""
        You are an internship extraction agent.
        Search Results:
        {results}
        Tasks:
        1. Find actual internships/jobs only.
        2. Ignore blogs.
        3. Ignore tutorials.
        4. Ignore news articles.
        5. Ignore career guides.
        For each internship extract:
        - title
        - company
        - application_link
        Return structured output.
        """,
                        input_variables=["results"],
                    )
                    jobs = cast(
                        InternshipList,
                        (extract_prompt | llm_zero.with_structured_output(InternshipList)).invoke(
                            {"results": str(search_results)}
                        ),
                    )
                    ranked_jobs = rank_jobs(profile, jobs)
                    yield ndjson_line(
                        "stage",
                        stage="internships",
                        status="done",
                        message="Internship matches ranked.",
                    )
            except Exception as exc:
                warnings.append(f"Live internship search skipped: {str(exc)}")
                yield ndjson_line(
                    "stage",
                    stage="internships",
                    status="skipped",
                    message="Internship search unavailable; core analysis ready.",
                )

            yield ndjson_line(
                "result",
                data={
                    "profile": profile.model_dump(),
                    "analysis": analysis.model_dump(),
                    "gap_analysis": gap_analysis.model_dump(),
                    "improvement": improvement.model_dump(),
                    "ranked_jobs": ranked_jobs,
                    "search_query": search_query,
                    "raw_text": raw_text[:5000],
                    "warnings": warnings,
                    "is_demo": False,
                },
            )
        except Exception as exc:
            yield ndjson_line("error", message=str(exc))

    return StreamingResponse(event_stream(), media_type="application/x-ndjson")
