# AdaptiveAI - AI-Powered Education Platform

This project is an AI-powered education platform for student practice, teacher-managed assignments, AI-assisted question generation, and submission review. It includes a Next.js frontend, a FastAPI backend, and an LLM-powered assessment engine with support for both local inference and Gemini-based generation.

## Project Structure

- **frontend/**: A Next.js application for the user interface (Student and Teacher dashboards).
- **backend/**: A FastAPI server handling authentication, assignment workflows, analytics, and grading.
- **ai_engine/**: Core AI logic for generating questions, assessments, and adaptive training content.
- **start_backend.sh**: Helper script to start the backend server on Unix-like systems.

## Prerequisites

- **Node.js**: v18 or higher
- **Python**: v3.8 or higher
- **npm** or **yarn**

## Setup Instructions

### 1. Backend Setup

Navigate to the root directory and set up the Python environment.

```bash
# Create a virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`

# Install backend dependencies
pip install -r backend/requirements.txt

# Optional: install training/inference dependencies
pip install -r ai_engine/requirements.txt
```

### 2. Frontend Setup

Navigate to the `frontend` directory and install the Node.js dependencies.

```bash
cd frontend
npm install
# or
yarn install
```

## Running the Application

### Start the Backend

You can use the provided helper script on Unix-like systems or run the backend manually.

```bash
# From the root directory
chmod +x start_backend.sh
./start_backend.sh

# OR manually
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Start the Frontend

Open a new terminal, navigate to the `frontend` folder, and start the development server.

```bash
cd frontend
npm run dev
```

The frontend will be available at [http://localhost:3000](http://localhost:3000).

## Features

- **User Roles**: Separate dashboards for Students and Teachers.
- **AI Content Generation**: Generates quizzes and study materials.
- **Adaptive Training**: Adjusts difficulty based on student performance.
- **Analytics**: Visualization of student progress.

## Notes

- Gemini-based generation requires `GEMINI_API_KEY` to be available, or a key to be provided through the request payload.
- The repository currently contains large model and dataset artifacts. Those should be moved to external storage or Git LFS before publishing to GitHub.
