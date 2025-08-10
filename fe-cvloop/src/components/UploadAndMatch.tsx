import { useState, useRef } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Upload, FileText, Loader2, CheckCircle, AlertCircle, Star, MapPin, Briefcase, ExternalLink } from 'lucide-react'
import type { UploadResponse } from '../types/shared'

interface UploadAndMatchProps {
  result: UploadResponse | null
  setResult: Dispatch<SetStateAction<UploadResponse | null>>
  uploading: boolean
  setUploading: Dispatch<SetStateAction<boolean>>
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

export default function UploadAndMatch({ 
  result, 
  setResult, 
  uploading, 
  setUploading, 
  error, 
  setError, 
  currentPage, 
  setCurrentPage 
}: UploadAndMatchProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const matchesPerPage = 6

  // Pagination calculations
  const sortedMatches = result?.matches ? [...result.matches].sort((a, b) => b.score - a.score) : []
  const totalPages = sortedMatches.length > 0 ? Math.ceil(sortedMatches.length / matchesPerPage) : 0
  const startIndex = (currentPage - 1) * matchesPerPage
  const endIndex = startIndex + matchesPerPage
  const currentMatches = sortedMatches.slice(startIndex, endIndex)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
      if (allowedTypes.includes(file.type)) {
        setSelectedFile(file)
        setError('')
      } else {
        setError('Please select a PDF, DOCX, or TXT file')
        setSelectedFile(null)
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const response = await fetch('http://localhost:8000/upload-and-match/', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Failed to upload and process CV')
      }

      const data: UploadResponse = await response.json()
      setResult(data)
      setCurrentPage(1) // Reset to first page on new upload
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setUploading(false)
    }
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400 bg-green-400/20'
    if (score >= 6) return 'text-yellow-400 bg-yellow-400/20'
    return 'text-red-400 bg-red-400/20'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  return (
    <div className="space-y-8">
      {/* Upload Section */}
      <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-purple-600/20 rounded-lg">
            <Upload className="w-5 h-5 text-purple-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">CV Matching</h2>
        </div>

        {/* File Upload Area */}
        <div className="space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-700 hover:border-gray-600 rounded-xl p-8 text-center cursor-pointer transition-colors group"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-gray-800/50 rounded-full group-hover:bg-gray-800/70 transition-colors">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <p className="text-white font-medium mb-1">
                  {selectedFile ? 'Change file' : 'Choose your CV'}
                </p>
                <p className="text-gray-400 text-sm">
                  Supports PDF, DOCX, and TXT files
                </p>
              </div>
            </div>
          </div>

          {/* Selected File Info */}
          {selectedFile && (
            <div className="flex items-center justify-between bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600/20 rounded-lg">
                  <FileText className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium">{selectedFile.name}</p>
                  <p className="text-gray-400 text-sm">{formatFileSize(selectedFile.size)}</p>
                </div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="w-full flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white px-6 py-3 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing CV...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Upload & Find Matches</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Success Message */}
          <div className="bg-green-900/50 border border-green-700 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div>
              <p className="text-green-300 font-medium">CV processed successfully!</p>
              <p className="text-green-400 text-sm">{result.message}</p>
            </div>
          </div>

          {/* Job Matches */}
          {result.matches && result.matches.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Job Matches ({result.matches.length})
                </h3>
                <div className="text-sm text-gray-400">
                  Sorted by match score
                </div>
              </div>

              <div className="grid gap-4">
                {currentMatches.map((match, index) => (
                    <div
                      key={index}
                      className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
                    >
                      {/* Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-lg font-semibold text-white">
                              {match.job.title}
                            </h4>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchScoreColor(match.score)}`}>
                              <div className="flex items-center space-x-1">
                                <Star className="w-3 h-3" />
                                <span>{match.score}/10</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span className="flex items-center space-x-1">
                              <Briefcase className="w-4 h-4" />
                              <span>{match.job.company_name}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{formatLocation(match.job.location)}</span>
                            </span>
                            {match.job.compensation && (
                              <span className="text-green-400 font-medium">
                                {match.job.compensation.min_amount && match.job.compensation.max_amount
                                  ? `₹${match.job.compensation.min_amount.toLocaleString()} - ₹${match.job.compensation.max_amount.toLocaleString()}`
                                  : match.job.compensation.min_amount
                                  ? `From ₹${match.job.compensation.min_amount.toLocaleString()}`
                                  : 'Salary negotiable'
                                }
                              </span>
                            )}
                          </div>
                        </div>
                        {match.job.job_url && (
                          <a
                            href={match.job.job_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                          >
                            <span>Apply</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>

                      {/* Description */}
                      {match.job.description && (
                        <div className="mb-4">
                          <p className="text-gray-300 text-sm line-clamp-3 leading-relaxed">
                            {match.job.description}
                          </p>
                        </div>
                      )}

                      {/* Reasoning */}
                      {match.reason && (
                        <div className="bg-gray-800/50 rounded-lg p-4">
                          <h5 className="text-sm font-medium text-gray-300 mb-2">Why this matches your CV:</h5>
                          <p className="text-gray-400 text-sm leading-relaxed">
                            {match.reason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
              
              {/* Pagination Controls */}
              {sortedMatches.length > matchesPerPage && (
                <div className="flex justify-center items-center mt-6 space-x-4">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-gray-300">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* No Matches */}
          {result.matches && result.matches.length === 0 && (
            <div className="text-center py-8">
              <div className="p-4 bg-gray-800/30 rounded-full w-fit mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-400 mb-2">No matches found</h3>
              <p className="text-gray-500">Try uploading a different CV or check back later for new opportunities</p>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!result && !error && !uploading && (
        <div className="text-center py-12">
          <div className="p-4 bg-gray-800/30 rounded-full w-fit mx-auto mb-4">
            <Upload className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">Upload your CV to get started</h3>
          <p className="text-gray-500">We'll analyze your CV and find the best matching job opportunities</p>
        </div>
      )}
    </div>
  )
}