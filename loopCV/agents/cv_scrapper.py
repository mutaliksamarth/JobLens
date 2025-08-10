import os
import re
import json
import pdfplumber
import docx
from typing import Dict, Any, List
import getpass
import os
from dotenv import load_dotenv

load_dotenv()

if not os.getenv("NVIDIA_API_KEY"):
    
    os.environ["NVIDIA_API_KEY"] = getpass.getpass("Enter your NVIDIA API key: ")

from langchain_nvidia_ai_endpoints import ChatNVIDIA

llm = ChatNVIDIA(model="mistralai/mixtral-8x7b-instruct-v0.1")



def extract_text_from_pdf(file_path):
    with pdfplumber.open(file_path) as pdf:
        return "\n".join(page.extract_text() or "" for page in pdf.pages)

def extract_text_from_docx(file_path):
    doc = docx.Document(file_path)
    return "\n".join(par.text for par in doc.paragraphs)

def extract_text(file_path):
    if file_path.lower().endswith(".pdf"):
        return extract_text_from_pdf(file_path)
    elif file_path.lower().endswith(".docx"):
        return extract_text_from_docx(file_path)
    elif file_path.lower().endswith(".txt"):
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()
    else:
        raise ValueError("Unsupported file format: " + file_path)

def extract_email(text):
    match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b', text)
    return match.group(0) if match else ""

def extract_phone(text):
    match = re.search(r'((?:\+\d{1,3}[- ]?)?\d{10,14})', text)
    return match.group(0) if match else ""

def extract_section(text, section_names):
    pattern = r"(?i)(" + "|".join(re.escape(name) for name in section_names) + r")\s*[:\n]"
    sections = list(re.finditer(pattern, text))
    if not sections:
        return ""
    start = sections[0].end()
    end = len(text)
    if len(sections) > 1:
        end = sections[1].start()
    return text[start:end].strip()

def extract_name(text):
 
    for line in text.splitlines():
        l = line.strip()
        if l and not l.lower().startswith(("curriculum", "resume", "email", "phone", "contact")):
            return l
    return ""

def extract_education(text):
    return extract_section(text, ["Education", "Academic Background", "Educational Qualifications"])

def extract_experience(text):
    return extract_section(text, ["Experience", "Professional Experience", "Work History", "Employment"])

def extract_skills(text):
    section = extract_section(text, ["Skills", "Technical Skills", "Key Skills"])
    skills = re.split(r'[\n,;•]', section)
    return [s.strip() for s in skills if s.strip()]



def correct_with_llm(scraped: Dict[str, Any]) -> Dict[str, Any]:
    prompt = (
        "Given the following possibly messy CV data extracted by simple scraping, "
        "extract and add the candidate's location (city and/or country) ONLY from the work experience section or contact information. "
        "DO NOT extract or infer location from the education section. "
        "If no work experience location is found, set location to null or empty string. "
        "DO NOT use education institution locations like university cities. "
        "Correct and structure the data in this JSON format:\n"
        "{\n"
        "  \"name\": string,\n"
        "  \"email\": string,\n"
        "  \"phone\": string,\n"
        "  \"education\": [ {\"degree\": str, \"institution\": str, \"start_year\": str, \"end_year\": str} ],\n"
        "  \"experience\": [ {\"company\": str, \"role\": str, \"start_date\": str, \"end_date\": str, \"description\": str, \"location\": str} ],\n"
        "  \"skills\": [str],\n"
        "}\n"
        "Fill missing info if possible, clean up values, and return only the JSON object. Here is the data:\n\n"
        f"{json.dumps(scraped, indent=2, ensure_ascii=False)}"
    )
    response = llm.invoke(prompt)
   
    try:
        content = response.content
        json_start = content.find("{")
        json_end = content.rfind("}")
        fixed_json = content[json_start:json_end+1]
        return json.loads(fixed_json)
    except Exception:
        return scraped

def extract_experience_with_llm(experience_text: str) -> list:
    """
    Use LLM to extract structured experience data from raw experience section text.
    """
    prompt = (
        "Extract the candidate's work experience from the following text and return it as a JSON array of objects, "
        "each with keys: company, role, start_date, end_date, description, location. "
        "For location field: ONLY extract the actual work location (city where the job was performed). "
        "DO NOT use education cities or university locations as work location. "
        "If the actual work location is not mentioned, leave location as empty string. "
        "If information is missing, leave the value as an empty string. Only return the JSON array.\n\n"
        f"Experience section:\n{experience_text}"
    )
    response = llm.invoke(prompt)
    try:
        content = response.content
        json_start = content.find("[")
        json_end = content.rfind("]")
        fixed_json = content[json_start:json_end+1]
        return json.loads(fixed_json)
    except Exception:
        return []

def parse_cv(file_path):
    text = extract_text(file_path)
    scraped = {
        "name": extract_name(text),
        "email": extract_email(text),
        "phone": extract_phone(text),
        "education": extract_education(text),
        "experience": extract_experience_with_llm(extract_experience(text)),
        "skills": extract_skills(text)
    }
    return correct_with_llm(scraped)

if __name__ == "__main__":
    import sys
    file_path = sys.argv[1] if len(sys.argv) > 1 else "/home/mutaliksamarth/GenAI/loopCV/data/resume.pdf"
    data = parse_cv(file_path)
    print(json.dumps(data, indent=2, ensure_ascii=False))