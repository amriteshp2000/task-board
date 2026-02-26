<div align="center">
  <h1 align="center">✦ Task Board</h1>
  <p align="center">
    A modern, priority-based task management application built with React and FastAPI.
  </p>
</div>

<div align="center">

[![React](https://img.shields.io/badge/React-18.2.0-blue?logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-05998b?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.8+-blue?logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

</div>

---

![Task Board Screenshot](./image.png) <!-- It's good practice to add a screenshot of your app! -->

A modern, priority-based task management application built with React and FastAPI. This application helps you stay focused by organizing tasks by urgency, tracking progress with subtasks, and providing a fluid user experience with drag-and-drop reordering.

## ✨ Features

*   **Priority-Based Management**: Organize tasks by urgency (Low, Medium, High, Urgent) with visual color coding and pulsing indicators for urgent items.
*   **Drag-and-Drop Reordering**: Manually prioritize tasks using a smooth drag-and-drop interface powered by `@dnd-kit`.
*   **Subtasks**: Break down complex tasks into smaller steps with individual progress bars.
*   **Progress Tracking**: Visual progress bars for overall task completion and individual task progress.
*   **Dark/Light Mode**: Toggle between a crisp light theme and a sleek dark theme.
*   **Search & Filter**: Real-time filtering of tasks by title or description.
*   **Celebrations**: Confetti animation triggers upon completing all tasks.
*   **Responsive Design**: Built with Tailwind CSS for a seamless experience across devices.

## 🛠️ Tech Stack

### Frontend
*   **React**: UI Library
*   **Tailwind CSS**: Utility-first CSS framework for styling
*   **@dnd-kit**: Modern, lightweight drag-and-drop toolkit
*   **Axios**: Promise-based HTTP client
*   **React Transition Group**: For smooth UI animations
*   **Canvas Confetti**: For celebration effects

### Backend
*   **FastAPI**: Modern, high-performance web framework for building APIs with Python
*   **Python**: Backend logic and data processing
*   **Pydantic**: Data validation and settings management using Python type hints
*   **Uvicorn**: Lightning-fast ASGI server implementation

## 🚀 Getting Started

### Prerequisites
*   Node.js (v14 or higher)
*   Python (v3.8 or higher)

### Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  Create a virtual environment (optional but recommended):
    ```bash
    # Windows
    python -m venv venv
    venv\Scripts\activate

    # macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```

4.  **Run the server:**

    You have two options to run the server for development:

    *   **Recommended (with hot-reloading):** Use the Uvicorn CLI. This will automatically restart the server when you change a file.
        ```bash
        uvicorn app:app --reload --port 8000
        ```
    *   **Alternative (no hot-reloading):** Run the Python script directly.
        ```bash
        python app.py
        ```
    The backend API will start at `http://localhost:8000`. You can view the interactive API documentation at `http://localhost:8000/docs`.

### Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm start
    ```
    The application will open in your browser at `http://localhost:3000`.

## 🐳 Running with Docker Compose (Development)

For a streamlined development experience, you can use Docker Compose to run both the frontend and backend services with a single command. This method provides hot-reloading for both services.

1.  **Prerequisites:**
    *   Docker and Docker Compose must be installed.

2.  **Build and run the services:**
    From the root of the project, run:
    ```bash
    docker-compose up --build
    ```
    The application will be available at `http://localhost:3000`, with the backend API at `http://localhost:8000`.

## 📦 Running with Docker (Production)

This project is fully containerized. You can build and run the entire application with a single command.

1.  **Build the Docker image:**
    From the root of the project, run:
    ```bash
    docker build -t task-board .
    ```

2.  **Run the Docker container:**
    ```bash
    docker run -d -p 8000:8000 --name task-board-app task-board
    ```

The application will be available at `http://localhost:8000`.

## License
This project is licensed under the MIT License.