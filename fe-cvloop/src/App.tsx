import { useState } from 'react'
import JobSearch from './components/JobSearch'
import UploadAndMatch from './components/UploadAndMatch'
import { Search, Upload, GitBranch } from 'lucide-react'
import type { Job, UploadResponse } from './types/shared'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState<'search' | 'upload'>('search')
  
  // Job Search state
  const [jobs, setJobs] = useState<Job[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [jobSearchPage, setJobSearchPage] = useState(1)
  
  // Upload and Match state
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadPage, setUploadPage] = useState(1)

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600/20 rounded-xl">
                <GitBranch className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">JobLens</h1>
                <p className="text-sm text-gray-400">AI-Powered Job Matching</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex space-x-1 bg-gray-900/30 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'search'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Job Search</span>
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>CV Matching</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 pb-12">
        {activeTab === 'search' ? (
          <JobSearch 
            jobs={jobs}
            setJobs={setJobs}
            loading={searchLoading}
            setLoading={setSearchLoading}
            error={searchError}
            setError={setSearchError}
            currentPage={jobSearchPage}
            setCurrentPage={setJobSearchPage}
          />
        ) : (
          <UploadAndMatch 
            result={uploadResult}
            setResult={setUploadResult}
            uploading={uploading}
            setUploading={setUploading}
            error={uploadError}
            setError={setUploadError}
            currentPage={uploadPage}
            setCurrentPage={setUploadPage}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <p className="text-center text-gray-500 text-sm">
            Built with AI • Powered by FastAPI & React
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App