// types/api.ts - Type definitions for API responses

export interface CVUploadResponse {
  filename: string;
  message: string;
  parsed: boolean;
  fields: CVFields;
}

export interface CVFields {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  experience?: string[];
  education?: string[];
  summary?: string;
}

export interface JobResult {
  title: string;
  company: string;
  location: string;
  description: string;
  date_posted: string;
  job_url: string;
  salary?: string;
  job_type?: string;
}

export interface JobSearchResponse {
  results: JobResult[];
}

export interface MatchResult {
  job: JobResult;
  match_score: number;
  reasoning: string;
}

export interface JobMatchResponse {
  matches: MatchResult[];
}

export interface UploadAndMatchResponse {
  filename: string;
  message: string;
  matches: MatchResult[];
}

export interface APIError {
  error: string;
}
