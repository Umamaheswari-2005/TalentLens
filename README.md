# TalentLens

TalentLens is a resume-to-job-description analysis app that helps candidates understand how well they match a target role, where they are missing required skills, and what to improve next.

It combines:
- a React frontend for the user interface
- a Node.js/Express backend for API orchestration and MongoDB storage
- a FastAPI Python service for LLM-driven resume analysis and live resource fetching

## Features

- Resume vs JD match scoring
- Missing skills detection based on JD requirements not present in the resume
- Skill-gap learning resources fetched live from the web
- Mock interview question generation
- Resume improvement suggestions aligned with recruiter expectations
- MongoDB-backed analysis history

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios
- Backend: Node.js, Express, Mongoose, Multer
- Python service: FastAPI, Uvicorn, Groq, PyMuPDF, python-docx, BeautifulSoup
- Database: MongoDB

## Project Structure

```text
TalentLens/
├─ Frontend/
├─ Backend/
├─ python_service/
└─ README.md
```

## Environment Variables

### Backend

Create `Backend/.env` from `Backend/.env.example`.

Example:

```env
PYTHON_SERVICE_URL=http://127.0.0.1:8000
PORT=5000
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DB=Talentlens
```

### Python Service

Create `python_service/.env` from `python_service/.env.example`.

Example:

```env
GROQ_API_KEY=your_groq_api_key_here
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Umamaheswari-2005/TalentLens.git
cd TalentLens
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../Frontend
npm install
```

### 4. Install Python dependencies

```bash
cd ../python_service
python -m pip install -r requirements.txt
```

If `python` is not available on PATH on Windows, use your installed interpreter directly, for example:

```bash
C:\Users\YOUR_USERNAME\AppData\Local\Programs\Python\Python312\python.exe -m pip install -r requirements.txt
```

## Running the App

Run the services in three separate terminals.

### 1. Start the Python service

```bash
cd python_service
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Start the backend

```bash
cd Backend
npm run start
```

### 3. Start the frontend

```bash
cd Frontend
npm run dev
```

Then open the URL printed by Vite, usually:

```text
http://localhost:5173
```

## API Endpoints

### Backend

- `GET /health`
- `POST /api/analyze`
- `GET /api/analyses`
- `GET /api/analyses/:id`

### Python Service

- `GET /health`
- `POST /analyze`

## How It Works

1. The user uploads a resume and pastes a job description in the frontend.
2. The frontend sends the request to the Node.js backend.
3. The backend forwards the analysis payload to the FastAPI service.
4. The Python service:
   - extracts resume text
   - compares resume content against the JD
   - identifies missing JD skills not found in the resume
   - generates match score, skill-gap plan, mock interview, and resume fixes
   - fetches live learning resources only for the missing skills
5. The backend stores the result in MongoDB and returns it to the frontend.

## Notes

- MongoDB must be running locally for analysis history to be saved.
- Groq API access is required for LLM-based analysis.
- `node_modules`, `.env`, logs, and build output are intentionally excluded from Git tracking.

## Future Improvements

- One-command startup script for all services
- Deployment-ready environment config
- Better resume parsing for more file formats
- User authentication and saved profiles

## Author

Umamaheswari
