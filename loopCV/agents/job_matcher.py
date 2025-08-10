import os
import json
from langchain_nvidia_ai_endpoints import ChatNVIDIA
from typing import List

import sys
sys.path.append(os.path.join(os.path.dirname(__file__)))
from cv_scrapper import parse_cv
from job_crawler import multi_site_scrape

llm = ChatNVIDIA(model="mistralai/mixtral-8x7b-instruct-v0.1")

def batch_jobs(jobs: List[dict], batch_size=10):
    for i in range(0, len(jobs), batch_size):
        yield jobs[i:i+batch_size]

def llm_match(cv, jobs, llm):
    prompt = (
        f"Given the following candidate profile:\n"
        f"{json.dumps(cv, indent=2, ensure_ascii=False)}\n\n"
        f"And the following list of job postings:\n"
        f"{json.dumps(jobs, indent=2, ensure_ascii=False)}\n\n"
        "For each job, rate the match quality from 0 (not a fit) to 10 (perfect fit), "
        "and briefly explain your reasoning. Return a JSON list like:\n"
        "[{\"job_index\": int, \"score\": int, \"reason\": str}]\n"
        "Only output the JSON list."
    )
    response = llm.invoke(prompt)
   
    try:
        text = response.content if hasattr(response, "content") else response
        start = text.find("[")
        end = text.rfind("]")
        result_json = text[start:end+1]
        return json.loads(result_json)
    except Exception as e:
        print(f"LLM parsing error: {e}")
        return []

def process_single_cv(cv_path):
    """Process a single uploaded CV file and return job matches"""
    if not os.path.exists(cv_path):
        print(f"CV file not found: {cv_path}")
        return {}

    print(f"Processing uploaded CV: {cv_path}")
    cv = parse_cv(cv_path)

    import random
    
    # Default major tech cities in India
    default_cities = ["Bengaluru", "Pune", "Hyderabad", "Delhi", "Mumbai", "Chennai", "Noida", "Gurgaon"]
    
    # First, try to extract location directly from work experience
    preferred_location = None  # Start with None to track if we found a valid location
    
    # Check if CV has work experience with location
    if isinstance(cv.get("experience"), list):
        for exp in cv["experience"]:
            if isinstance(exp, dict) and exp.get("location"):
                exp_location = exp["location"].strip()
                # Filter out education cities and remote locations
                excluded_locations = ["remote", "dharwad", "dharwad, india", "dharwad karnataka", "dharwad, karnataka"]
                if exp_location and exp_location.lower() not in excluded_locations:
                    preferred_location = exp_location
                    break
    
    # If no work location found, check main location field (but not if it seems like education location)
    if not preferred_location and cv.get("location"):
        main_location = cv["location"].strip()
        # Comprehensive list of education-related locations to exclude
        excluded_main_locations = [
            "dharwad", "dharwad, india", "dharwad karnataka", "dharwad, karnataka",
            "dharwad, ka", "dharwad ka", "dharwad india"
        ]
        # Only use main location if it doesn't seem like an education-only location
        if main_location and main_location.lower() not in excluded_main_locations:
            preferred_location = main_location
    
    # If still no valid location found, use a random major city
    if not preferred_location:
        preferred_location = random.choice(default_cities)
    
    # Final safety check - if location is still Dharwad somehow, replace with random city
    if preferred_location and "dharwad" in preferred_location.lower():
        preferred_location = random.choice(default_cities)
        print(f"Detected Dharwad location, replaced with: {preferred_location}")
    
    print(f"Final selected location: {preferred_location}")
    print(f"CV main location field: {cv.get('location')}")
    if isinstance(cv.get("experience"), list):
        print(f"Experience locations: {[exp.get('location') for exp in cv['experience'] if exp.get('location')]}")

    prompt = (
        f"Given the following candidate profile, extract the most relevant job title/keyword.\n"
        f"Return a JSON object: {{'job_keyword': str}}.\n"
        f"Profile:\n{json.dumps(cv, indent=2, ensure_ascii=False)}"
    )
    response = llm.invoke(prompt)
    try:
        content = response.content if hasattr(response, "content") else response
        json_start = content.find("{")
        json_end = content.rfind("}")
        job_info = json.loads(content[json_start:json_end+1])
        job_keyword = job_info.get("job_keyword") or job_info.get("keyword") or job_info.get("title")
        location = preferred_location  # Use our extracted location
                
    except Exception as e:
        print(f"LLM parsing error for job keyword: {e}")
        job_keyword = "Python Developer"
        location = random.choice(default_cities)  # Use random major city as fallback
    print(f"Extracted job keyword: {job_keyword}, location: {location}")

    jobs = multi_site_scrape(job_keyword, location, results_wanted=20)
    print(f"Found {len(jobs)} jobs for {job_keyword} in {location}.")

    matches = []
    for job_batch in batch_jobs(jobs, batch_size=10):
        batch_result = llm_match(cv, job_batch, llm)
        for entry in batch_result:
            i = entry.get("job_index", -1)
            if 0 <= i < len(job_batch):
                job = job_batch[i]
                matches.append({
                    "score": entry.get("score"),
                    "reason": entry.get("reason"),
                    "job": job,
                })
    matches.sort(key=lambda x: x["score"], reverse=True)
    return matches[:5]

def process_cv_directory(cv_dir="data"):
    """Process all CV files in a directory - kept for backward compatibility"""
    import glob

    cv_files = glob.glob(os.path.join(cv_dir, "*.pdf")) + \
               glob.glob(os.path.join(cv_dir, "*.docx")) + \
               glob.glob(os.path.join(cv_dir, "*.txt"))
    if not cv_files:
        print(f"No CV files found in {cv_dir}/. Please add at least one .pdf, .docx, or .txt file.")
        return {}

    print(f"Found {len(cv_files)} CV(s):", cv_files)

    all_matches = {}
    for cv_path in cv_files:
        print(f"\nProcessing CV: {cv_path}")
        matches = process_single_cv(cv_path)
        all_matches[os.path.basename(cv_path)] = matches

    output_path = os.path.join(cv_dir, "candidate_llm_matches.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(all_matches, f, indent=2, ensure_ascii=False)
    print(f"\nSaved LLM-based candidate-job matches to {output_path}")

    print("results:", all_matches)
    return all_matches


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Process CVs and match with jobs using LLM.")
    parser.add_argument("--cv-dir", type=str, default="data", help="Directory containing CV files")
    args = parser.parse_args()

    process_cv_directory(args.cv_dir)