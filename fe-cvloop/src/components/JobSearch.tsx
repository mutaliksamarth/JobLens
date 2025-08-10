import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Search, MapPin, Briefcase, ExternalLink, Loader2, Globe, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Job, SearchFormData } from '../types/shared'

interface JobSearchProps {
  jobs: Job[]
  setJobs: Dispatch<SetStateAction<Job[]>>
  loading: boolean
  setLoading: Dispatch<SetStateAction<boolean>>
  error: string
  setError: Dispatch<SetStateAction<string>>
  currentPage: number
  setCurrentPage: Dispatch<SetStateAction<number>>
}

// Helper function to format location
const formatLocation = (location: { 
  country: string | string[]
  city: string
  state: string | null 
}): string => {
  if (!location) return 'Location not specified'
  
  const parts = []
  
  if (location.city) parts.push(location.city)
  if (location.state) parts.push(location.state)
  
  // Handle country which can be a string or array
  if (location.country) {
    if (Array.isArray(location.country)) {
      // Take the first country if it's an array
      const countryName = location.country[0]
      if (typeof countryName === 'string') {
        // Extract readable country name (e.g., from "uk,united kingdom" take "united kingdom")
        const readable = countryName.split(',').find(c => c.length > 3) || countryName.split(',')[0]
        parts.push(readable.replace(/^\w/, c => c.toUpperCase()))
      }
    } else if (typeof location.country === 'string') {
      const readable = location.country.split(',').find(c => c.length > 3) || location.country.split(',')[0]
      parts.push(readable.replace(/^\w/, c => c.toUpperCase()))
    }
  }
  
  return parts.length > 0 ? parts.join(', ') : 'Location not specified'
}

export default function JobSearch({ 
  jobs, 
  setJobs, 
  loading, 
  setLoading, 
  error, 
  setError, 
  currentPage, 
  setCurrentPage 
}: JobSearchProps) {
  const [formData, setFormData] = useState<SearchFormData>({
    jobRole: '',
    location: 'Remote',
    isRemote: false,
    resultsWanted: 10
  })
  const jobsPerPage = 6

  // Pagination calculations
  const totalPages = Math.ceil(jobs.length / jobsPerPage)
  const startIndex = (currentPage - 1) * jobsPerPage
  const endIndex = startIndex + jobsPerPage
  const currentJobs = jobs.slice(startIndex, endIndex)

  const handleSearch = async () => {
    if (!formData.jobRole.trim()) {
      setError('Please enter a job role')
      return
    }

    setLoading(true)
    setError('')
    setJobs([])
    setCurrentPage(1) // Reset to first page on new search

    try {
      const params = new URLSearchParams({
        job_role: formData.jobRole,
        location: formData.location,
        is_remote: formData.isRemote.toString(),
        results_wanted: formData.resultsWanted.toString()
      })

      const response = await fetch(`http://localhost:8000/search-jobs/?${params}`)
      
      if (!response.ok) {
        throw new Error('Failed to search jobs')
      }

      const data = await response.json()
      setJobs(data.results || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Search Form */}
      <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-600/20 rounded-lg">
            <Search className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">Search Jobs</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Job Role */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Job Role</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Frontend Developer"
                value={formData.jobRole}
                onChange={(e) => setFormData({ ...formData, jobRole: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. New York, NY"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          

          {/* Search Button */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 opacity-0">Search</label>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white px-4 py-2.5 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{loading ? 'Searching...' : 'Search'}</span>
            </button>
          </div>
        </div>

        {/* Remote Toggle */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input
              type="checkbox"
              id="remote"
              checked={formData.isRemote}
              onChange={(e) => setFormData({ ...formData, isRemote: e.target.checked })}
              className="sr-only"
            />
            <label
              htmlFor="remote"
              className={`flex items-center space-x-2 cursor-pointer px-3 py-2 rounded-lg border transition-colors ${
                formData.isRemote
                  ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                  : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:text-gray-300'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">Remote only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      {jobs.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Found {jobs.length} job{jobs.length !== 1 ? 's' : ''}
            </h3>
            {totalPages > 1 && (
              <span className="text-sm text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
            )}
          </div>

          <div className="grid gap-4">
            {currentJobs.map((job, index) => (
              <div
                key={job.id || index}
                className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">
                      {job.title}
                    </h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span className="flex items-center space-x-1">
                        <Briefcase className="w-4 h-4" />
                        <span>{job.company_name}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{formatLocation(job.location)}</span>
                      </span>
                      {job.date_posted && (
                        <span className="text-gray-500">{job.date_posted}</span>
                      )}
                      {job.compensation && (
                        <span className="text-green-400 font-medium">
                          {job.compensation.min_amount && job.compensation.max_amount
                            ? `$${job.compensation.min_amount.toLocaleString()} - $${job.compensation.max_amount.toLocaleString()}`
                            : job.compensation.min_amount
                            ? `From Rs{job.compensation.min_amount.toLocaleString()}`
                            : 'Salary negotiable'
                          }
                        </span>
                      )}
                    </div>
                  </div>
                  {job.job_url && (
                    <a
                      href={job.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                    >
                      <span>View Job</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {job.description && (
                  <p className="text-gray-300 text-sm line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-4 pt-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center space-x-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800/50 border border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!loading && jobs.length === 0 && !error && (
        <div className="text-center py-12">
          <div className="p-4 bg-gray-800/30 rounded-full w-fit mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">Ready to find your next opportunity?</h3>
          <p className="text-gray-500">Enter a job role and location to get started</p>
        </div>
      )}
    </div>
  )
}