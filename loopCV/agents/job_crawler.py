import json
from jobspy.model import ScraperInput, Site
from jobspy.indeed import Indeed
from jobspy.linkedin import LinkedIn
from jobspy.naukri import Naukri
from jobspy.glassdoor import Glassdoor
from jobspy.google import Google


def to_json_safe(obj):
  
    if isinstance(obj, dict):
        return {k: to_json_safe(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [to_json_safe(i) for i in obj]
    elif hasattr(obj, "value"):
      
        return obj.value
    elif hasattr(obj, "isoformat"):
        # Dates
        return obj.isoformat()
    else:
        return obj

def multi_site_scrape(
    search_term: str,
    location: str,
    results_wanted: int = 15,
    is_remote: bool = False,
    hours_old: int | None = None,
    sites: list[Site] = [Site.INDEED, Site.LINKEDIN, Site.NAUKRI, Site.GLASSDOOR],
):
    scraper_input = ScraperInput(
        site_type=sites,
        search_term=search_term,
        location=location,
        results_wanted=results_wanted,
        is_remote=is_remote,
        hours_old=hours_old,
    )

    all_jobs = []
    for site in sites:
        try:
            if site == Site.INDEED:
                jobs = Indeed().scrape(scraper_input).jobs
            elif site == Site.LINKEDIN:
                jobs = LinkedIn().scrape(scraper_input).jobs
            elif site == Site.NAUKRI:
                jobs = Naukri().scrape(scraper_input).jobs
            elif site == Site.GLASSDOOR:
                jobs = Glassdoor().scrape(scraper_input).jobs
            elif site == site.GOOGLE:
                jobs = Google().scrape(scraper_input).jobs

            else:
                jobs = []
            all_jobs.extend([to_json_safe(job.model_dump()) for job in jobs])
        except Exception as e:
            print(f"Error scraping {site.value}: {e}")
    
    print(all_jobs)

    return all_jobs
    
if __name__ == "__main__":
    search_term = input("Enter job keyword (e.g. Python Developer): ")
    location = input("Enter location (e.g. Remote or Bangalore): ")
    results = multi_site_scrape(search_term, location, results_wanted=20)
    with open("data/job_results.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(results)} jobs to data/job_results.json")