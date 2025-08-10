export interface Job {
  id: string
  title: string
  company_name: string
  job_url: string
  location: {
    country: string[] | string
    city: string
    state: string | null
  }
  description?: string
  compensation?: {
    interval: string
    min_amount: number
    max_amount: number
    currency: string
  }
  date_posted?: string
  is_remote: boolean
  experience_range?: string
  company_rating?: number
  company_reviews_count?: number
  work_from_home_type?: string
}

export interface JobMatch {
  score: number
  reason: string
  job: Job
}

export interface UploadResponse {
  filename: string
  message: string
  matches: JobMatch[]
}

export interface SearchFormData {
  jobRole: string
  location: string
  isRemote: boolean
  resultsWanted: number
}
