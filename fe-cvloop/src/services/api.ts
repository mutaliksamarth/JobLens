// services/api.ts - API service functions

import type { 
  CVUploadResponse, 
  JobSearchResponse, 
  JobMatchResponse, 
  UploadAndMatchResponse,
  JobResult 
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiService = {
  // Upload CV
  async uploadCV(file: File): Promise<CVUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload-cv/`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Upload failed');
    }

    return response.json();
  },

  // Search jobs
  async searchJobs(params: {
    job_role: string;
    location: string;
    is_remote: boolean;
    results_wanted: number;
  }): Promise<JobSearchResponse> {
    const queryParams = new URLSearchParams({
      job_role: params.job_role,
      location: params.location,
      is_remote: params.is_remote.toString(),
      results_wanted: params.results_wanted.toString()
    });

    const response = await fetch(`${API_BASE_URL}/search-jobs/?${queryParams}`);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Search failed');
    }

    return response.json();
  },

  // Match jobs with existing jobs list
  async matchJobsWithList(cvFilename: string, jobs: JobResult[]): Promise<JobMatchResponse> {
    const response = await fetch(`${API_BASE_URL}/match-jobs/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cv_filename: cvFilename,
        jobs: jobs
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Matching failed');
    }

    return response.json();
  },

  // Match jobs with search
  async matchJobsWithSearch(
    cvFilename: string, 
    searchTerm: string, 
    location: string
  ): Promise<JobMatchResponse> {
    const formData = new FormData();
    formData.append('cv_filename', cvFilename);
    formData.append('search_term', searchTerm);
    formData.append('location', location);

    const response = await fetch(`${API_BASE_URL}/match-jobs/`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Matching failed');
    }

    return response.json();
  },

  // Upload and match (quick match)
  async uploadAndMatch(file: File): Promise<UploadAndMatchResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload-and-match/`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Upload and match failed');
    }

    return response.json();
  }
};
