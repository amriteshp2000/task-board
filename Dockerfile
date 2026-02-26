# ===================================================================
# Development Build Stages
# ===================================================================

# --- Backend Development Base ---
# This stage installs Python dependencies. The source code will be mounted as a volume.
FROM python:3.11-slim AS backend-dev
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r ./backend/requirements.txt

# --- Frontend Development Base ---
# This stage installs Node.js dependencies. The source code will be mounted as a volume.
FROM node:18-alpine AS frontend-dev
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install

# ===================================================================
# Production Build Stages
# ===================================================================
# Stage 1: Build the React frontend
# Use a specific Node.js version for reproducibility
FROM node:18-alpine AS builder

WORKDIR /app/frontend

# Copy package files and install dependencies to leverage Docker cache
COPY frontend/package*.json ./
RUN npm install

# Copy the rest of the frontend source code
COPY frontend/ ./

# Build the production-ready static files
RUN npm run build

# Stage 2: Build the FastAPI backend
FROM python:3.11-slim AS production

WORKDIR /app

# Set environment variables to prevent Python from writing .pyc files and to run in unbuffered mode
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Install backend dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r ./backend/requirements.txt

# Copy the backend application code
COPY backend/ ./backend/

# Copy the built frontend from the builder stage into a directory the backend can serve
COPY --from=builder /app/frontend/build ./backend/build

# Expose the port the app will run on
EXPOSE 8000

# Command to run the application using Uvicorn. Binds to all network interfaces.
CMD ["uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "8000"]