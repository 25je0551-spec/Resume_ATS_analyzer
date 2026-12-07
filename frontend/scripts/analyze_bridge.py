import json
import os
import sys
import warnings as py_warnings
from pathlib import Path

# Suppress fitz deprecation noise on stderr
py_warnings.filterwarnings("ignore", category=FutureWarning)

# Resolve parent project directory (c:\MY GAMES\LangChain\LLMS\Resume) without modifying any existing file
ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from dotenv import find_dotenv, load_dotenv

load_dotenv(ROOT_DIR / ".env")
found_env = find_dotenv(usecwd=True)
if found_env:
    load_dotenv(found_env)

from groq import Groq
from langchain_groq import ChatGroq

import ats_agent
import extraction_agent
import project1
import query_agent
import resume_improvement_agent
import skill_gap_agent
from extraction_agent import extract, rank_jobs
from project1 import extract_text, parse_resume
from ats_agent import analyse_resume
from query_agent import generate_search_query
from resume_improvement_agent import improved_resume
from skill_gap_agent import analyse_skillgap
from tavily_agent import search_internships

PREFERRED_GROQ_MODELS = [
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
]


class StructuredChatGroq(ChatGroq):
    """ChatGroq wrapper defaulting structured outputs to json_schema for Groq OSS models."""

    def with_structured_output(self, schema=None, *, method="json_schema", include_raw=False, strict=None, **kwargs):
        return super().with_structured_output(
            schema,
            method=method,
            include_raw=include_raw,
            strict=strict,
            **kwargs,
        )


def ensure_available_groq_models():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return

    override_model = os.getenv("GROQ_MODEL", "").strip()
    available_ids = set()
    try:
        client = Groq(api_key=api_key)
        available_ids = {m.id for m in client.models.list().data}
    except Exception:
        return

    fallback_model = override_model if override_model in available_ids else None
    if not fallback_model:
        for candidate in PREFERRED_GROQ_MODELS:
            if candidate in available_ids:
                fallback_model = candidate
                break

    if not fallback_model:
        return

    use_json_schema = fallback_model.startswith("openai/")

    agent_modules = (
        project1,
        ats_agent,
        skill_gap_agent,
        resume_improvement_agent,
        query_agent,
        extraction_agent,
    )

    for mod in agent_modules:
        current_llm = getattr(mod, "llm", None)
        if current_llm is None:
            continue
        current_model = getattr(current_llm, "model_name", None) or getattr(current_llm, "model", None)
        if override_model or (current_model and current_model not in available_ids):
            temp = getattr(current_llm, "temperature", 0.0)
            cls = StructuredChatGroq if use_json_schema else ChatGroq
            mod.llm = cls(model=fallback_model, temperature=temp)


def emit(event_type: str, **payload):
    print(json.dumps({"type": event_type, **payload}, ensure_ascii=False), flush=True)


def main():
    if len(sys.argv) < 3:
        emit("error", message="Usage: analyze_bridge.py <pdf_path> <job_desc_path>")
        sys.exit(1)

    pdf_path = sys.argv[1]
    job_desc_path = sys.argv[2]

    with open(job_desc_path, "r", encoding="utf-8") as f:
        job_desc = f.read()

    ensure_available_groq_models()

    warnings = []

    emit("stage", stage="extract", status="running", message="Extracting text from PDF resume...")
    raw_text = extract_text(pdf_path)
    if not raw_text.strip():
        emit("error", message="Could not extract any readable text from the uploaded PDF.")
        sys.exit(1)
    emit("stage", stage="extract", status="done", message="PDF text extracted.")

    emit("stage", stage="parse", status="running", message="Parsing structured candidate profile...")
    profile = parse_resume(raw_text)
    emit("stage", stage="parse", status="done", message="Candidate profile structured.")

    emit("stage", stage="ats", status="running", message="Running ATS evaluation agent...")
    analysis = analyse_resume(profile, job_desc)
    emit("stage", stage="ats", status="done", message="ATS score and audit ready.")

    emit("stage", stage="skill_gap", status="running", message="Analyzing skill gaps and learning priorities...")
    gap_analysis = analyse_skillgap(profile, job_desc)
    emit("stage", stage="skill_gap", status="done", message="Skill gap matrix complete.")

    emit("stage", stage="improve", status="running", message="Rewriting resume bullets with ATS coach...")
    improvement = improved_resume(raw_text, job_desc)
    emit("stage", stage="improve", status="done", message="Bullet improvements generated.")

    emit("stage", stage="internships", status="running", message="Searching and ranking live internship matches...")
    ranked_jobs = []
    search_query = ""
    try:
        if not profile.skills:
            warnings.append("No skills were parsed from the resume, so internship search was skipped.")
            emit("stage", stage="internships", status="skipped", message="Skipped internship search (no skills parsed).")
        else:
            query = generate_search_query(profile)
            search_query = str(query)[:350]
            search_results = search_internships(search_query)
            for item in search_results:
                if "content" in item:
                    item["content"] = item["content"][:500]
            jobs = extract(search_results)
            ranked_jobs = rank_jobs(profile, jobs)
            emit("stage", stage="internships", status="done", message="Internship matches ranked.")
    except Exception as exc:
        warnings.append(f"Live internship search skipped: {str(exc)}")
        emit("stage", stage="internships", status="skipped", message="Internship search unavailable; core analysis ready.")

    result = {
        "profile": profile.model_dump(),
        "analysis": analysis.model_dump(),
        "gap_analysis": gap_analysis.model_dump(),
        "improvement": improvement.model_dump(),
        "ranked_jobs": ranked_jobs,
        "search_query": search_query,
        "raw_text": raw_text[:5000],
        "warnings": warnings,
        "is_demo": False,
    }
    emit("result", data=result)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        emit("error", message=str(exc))
        sys.exit(1)
