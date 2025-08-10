# JobLens - AI-Powered Job Matching Platform

JobLens is a full-stack application that helps job seekers find the best matching opportunities using AI-powered CV analysis and job matching algorithms.

## 🚀 Features

- **CV Upload & Processing**: Upload your CV in PDF, DOCX, or TXT format
- **Smart Job Search**: Search for jobs across multiple platforms
- **AI-Powered Matching**: Get intelligent job matches with detailed reasoning
- **Match Scoring**: See compatibility scores for each job opportunity
- **Modern UI**: Clean, responsive React interface with Tailwind CSS

## 🏗️ Architecture

### Backend (FastAPI)
- **CV Scraper Agent**: Extracts and parses CV content
- **Job Crawler Agent**: Searches jobs across multiple sites
- **Job Matcher Agent**: Uses LLM to match CVs with job requirements
- **REST API**: Provides endpoints for all functionality

### Frontend (React + TypeScript)
- **CV Upload Component**: Drag & drop file upload
- **Job Search Interface**: Advanced search with filters
- **Job Matcher**: AI-powered matching interface
- **Results Dashboard**: View and compare matches

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

## 🛠️ Installation & Setup

### Option 1: Quick Start (Recommended)

```bash
# Make sure you're in the GenAI directory
cd /home/mutaliksamarth/GenAI

# Run the start script
./start_JobLens.sh
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd JobLens

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn python-multipart

# Start the backend
python main.py
```

#### Frontend Setup
```bash
cd fe-cvloop

# Install dependencies
npm install

# Start the development server
npm run dev
```

## 🌐 Usage

1. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

2. **Upload Your CV**
   - Go to the "Upload CV" tab
   - Drag & drop or browse for your CV file
   - Supported formats: PDF, DOCX, TXT

3. **Search for Jobs**
   - Use the "Search Jobs" tab
   - Enter job role, location, and preferences
   - View search results

4. **Get AI Matches**
   - Go to "Match Jobs" tab
   - Choose to match against existing results or search new jobs
   - Get AI-powered match scores and reasoning

5. **View Results**
   - Check the "Results" tab for all your matches
   - Sort by match score
   - Apply directly through job links

## 🔧 API Endpoints

### CV Management
- `POST /upload-cv/` - Upload and process CV
- `POST /upload-and-match/` - Upload CV and get instant matches

### Job Search
- `GET /search-jobs/` - Search for jobs with filters

### Job Matching
- `POST /match-jobs/` - Match CV against job listings

## 🎨 Frontend Components

- **CVUpload**: Handles file upload with drag & drop
- **JobSearch**: Advanced job search interface
- **JobMatcher**: AI matching configuration
- **ResultsDisplay**: Match results and job listings

## 🧠 AI Features

- **CV Parsing**: Extracts skills, experience, and qualifications
- **Semantic Matching**: Uses LLM to understand job requirements
- **Match Scoring**: Provides percentage compatibility scores
- **Detailed Reasoning**: Explains why jobs match your profile

## 🚀 Deployment

### Development
Both servers run in development mode with hot reloading enabled.

### Production
For production deployment:
1. Build the React app: `npm run build`
2. Serve static files through a web server
3. Run FastAPI with a production WSGI server like Gunicorn

## 📁 Project Structure

```
GenAI/
├── JobLens/                 # Backend (FastAPI)
│   ├── main.py            # API server
│   ├── agents/            # AI agents
│   │   ├── cv_scrapper.py
│   │   ├── job_crawler.py
│   │   └── job_matcher.py
│   └── data/              # Uploaded files
├── fe-cvloop/             # Frontend (React)
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   └── types/         # TypeScript types
│   ├── package.json
│   └── vite.config.ts
└── start_JobLens.sh        # Start script
```

## 🔍 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Check what's using the port
   lsof -i :8000  # Backend
   lsof -i :5173  # Frontend
   
   # Kill the process
   kill -9 <PID>
   ```

2. **CORS Issues**
   - Backend already includes CORS middleware
   - Make sure both servers are running on expected ports

3. **File Upload Issues**
   - Check file format (PDF, DOCX, TXT only)
   - Ensure file size is reasonable
   - Check backend logs for errors

4. **AI Matching Not Working**
   - Verify backend agents are properly configured
   - Check if LLM dependencies are installed
   - Review backend logs for AI service errors

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🔗 Links

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

---

Made with ❤️ for job seekers everywhere!
