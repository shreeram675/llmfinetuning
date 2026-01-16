#!/bin/bash
echo "Stopping any existing uvicorn processes..."
pkill -f uvicorn

echo "Starting Backend Server..."
cd backend
# Run uvicorn with reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000
