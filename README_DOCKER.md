# CV Loop - Docker Setup

This project consists of a React frontend and FastAPI backend, both containerized with Docker.

## Project Structure

```
├── fe-cvloop/          # React frontend
│   ├── Dockerfile      # Production build
│   ├── Dockerfile.dev  # Development build
│   └── nginx.conf      # Nginx configuration
├── loopCV/             # FastAPI backend
│   └── Dockerfile      # Backend container
├── docker-compose.yml  # Production setup
└── docker-compose.dev.yml  # Development setup
```

## Prerequisites

- Docker and Docker Compose installed
  - For Docker Compose V1: `docker-compose` command
  - For Docker Compose V2: `docker compose` command (the script auto-detects)
- At least 4GB of available RAM
- Ports 3000 and 8000 available

## Quick Start

### Production Build

1. Build and run both services:
```bash
docker-compose up --build
```

2. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Development Build (with hot reloading)

1. Build and run development services:
```bash
docker-compose -f docker-compose.dev.yml up --build
```

2. The development setup includes:
   - Frontend hot reloading
   - Backend auto-restart on code changes
   - Volume mounts for live code editing

## Available Commands

### Production
```bash
# Start services (use docker compose or docker-compose based on your installation)
docker compose up
# OR
docker-compose up

# Start services in background
docker compose up -d

# Build and start services
docker compose up --build

# Stop services
docker compose down

# View logs
docker compose logs -f

# View logs for specific service
docker compose logs -f frontend
docker compose logs -f backend
```

### Development
```bash
# Start development services
docker compose -f docker-compose.dev.yml up
# OR
docker-compose -f docker-compose.dev.yml up

# Start in background
docker compose -f docker-compose.dev.yml up -d

# Build and start
docker compose -f docker-compose.dev.yml up --build

# Stop development services
docker compose -f docker-compose.dev.yml down
```

### Individual Services

#### Backend only:
```bash
# Production
docker compose up backend
# OR
docker-compose up backend

# Development
docker compose -f docker-compose.dev.yml up backend
```

#### Frontend only:
```bash
# Production
docker compose up frontend

# Development
docker compose -f docker-compose.dev.yml up frontend
```

## Environment Variables

Create a `.env` file in the root directory for environment-specific configurations:

```env
# Backend Configuration
NVIDIA_API_KEY=your_nvidia_api_key_here
FASTAPI_ENV=production

# Frontend Configuration
VITE_API_URL=http://localhost:8000
```

## Port Configuration

- **Frontend**: Port 3000
- **Backend**: Port 8000

To change ports, modify the `docker-compose.yml` files:

```yaml
services:
  frontend:
    ports:
      - "YOUR_PORT:80"  # For production
      - "YOUR_PORT:3000" # For development
  
  backend:
    ports:
      - "YOUR_PORT:8000"
```

## Data Persistence

- Backend uploads are persisted in a Docker volume named `backend_uploads`
- Development mode mounts the local `data` directory for easy access

## Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Check what's using the port
   sudo lsof -i :3000
   sudo lsof -i :8000
   
   # Kill the process or change ports in docker-compose.yml
   ```

2. **Build failures**:
   ```bash
   # Clean up Docker cache
   docker system prune -a
   
   # Rebuild without cache
   docker-compose build --no-cache
   ```

3. **Frontend can't connect to backend**:
   - Ensure both services are running
   - Check if backend is healthy: `curl http://localhost:8000/docs`
   - Verify network configuration in docker-compose.yml

4. **File upload issues**:
   ```bash
   # Check backend logs
   docker-compose logs backend
   
   # Verify data volume
   docker volume inspect backend_uploads
   ```

### Development Tips

1. **View container logs in real-time**:
   ```bash
   docker-compose logs -f
   ```

2. **Execute commands inside containers**:
   ```bash
   # Backend
   docker-compose exec backend bash
   
   # Frontend
   docker-compose exec frontend sh
   ```

3. **Restart specific service**:
   ```bash
   docker-compose restart backend
   docker-compose restart frontend
   ```

## Deployment

For production deployment:

1. Update environment variables
2. Configure reverse proxy (nginx/traefik)
3. Set up SSL certificates
4. Use production docker-compose.yml
5. Consider using Docker Swarm or Kubernetes for scaling

## API Endpoints

Once running, the backend provides these endpoints:

- `GET /docs` - Interactive API documentation
- `POST /upload-cv/` - Upload CV for processing
- `GET /search-jobs/` - Search for jobs
- `POST /match-cv-jobs/` - Match CV with jobs

See the full API documentation at http://localhost:8000/docs when the backend is running.
