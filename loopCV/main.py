from fastapi import FastAPI, UploadFile, File, Form, Query, Body
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
import json

# Agent imports
from agents.cv_scrapper import extract_text, parse_cv
from agents.job_crawler import multi_site_scrape
from agents.job_matcher import llm_match, process_cv_directory, process_single_cv

app = FastAPI(title="CV LOOP API")

# Allow CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "data"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}

def allowed_file(filename):
    return os.path.splitext(filename)[1].lower() in ALLOWED_EXTENSIONS





@app.get("/search-jobs/")
async def search_jobs(
    job_role: str = Query(..., description="Job Role"),
    location: str = Query("Remote", description="Job Location"),
    is_remote: bool = Query(False, description="Remote only (checkbox in UI)"), 
    results_wanted: int = Query(10, description="Number of results"),
    
):
 
    try:
        jobs = multi_site_scrape(
            search_term=job_role,
            location=location,
            results_wanted=results_wanted,
            is_remote=is_remote,
           
        )
        return {"results": jobs}
    except Exception as e:
        print("SEARCH JOBS ERROR:", e)
        return JSONResponse(status_code=400, content={"error": str(e)})






# Upload CV and process all CVs in the directory for job matching
@app.post("/upload-and-match/")
async def upload_and_match(file: UploadFile = File(...)):
    if not allowed_file(file.filename):
        return JSONResponse(status_code=400, content={"error": "Unsupported file type. Allowed: pdf, docx, txt"})
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        # Save uploaded file
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        # Process only the uploaded CV file for job matching
        matches = process_single_cv(file_location)
        
        return {
            "filename": file.filename,
            "message": "CV uploaded and processed for job matching.",
            "matches": matches
        }
    except Exception as e:
        print("UPLOAD AND MATCH ERROR:", e)
        return JSONResponse(status_code=400, content={"error": str(e)})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, port=8000)
