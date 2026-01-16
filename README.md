# NewAIML - AI-Powered Education Platform

This project is an AI-powered education platform that facilitates student learning and teacher management. It features a Next.js frontend and a Python backend, leveraging a local or remote AI model for generating educational content.

## Project Structure

- **frontend/**: A Next.js application for the user interface (Student and Teacher dashboards).
- **backend/**: A Python-based API server (Flask/FastAPI) handling authentication and business logic.
- **ai_engine/**: Core AI logic for generating questions, assessments, and adaptive training content.
- **start_backend.sh**: Helper script to start the backend server.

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

# Install dependencies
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

You can use the provided helper script or run it manually.

```bash
# From the root directory
chmod +x start_backend.sh
./start_backend.sh

# OR manually (assuming app is in backend/main.py or similar)
python backend/auth.py # or the entry point for your backend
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

## Workflow & Methodology Report

A detailed report on the workflow technology and methodology used in this project can be found in `workflow_report.pdf` (generated from `workflow_report.md`).

## Contributing

1. Fork the repository.
2. Create a new feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.
# llm-finetune
