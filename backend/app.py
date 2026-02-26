"""
app.py - Main FastAPI application.

Initializes the FastAPI app, includes API routes, configures CORS,
and serves the static React frontend in a production environment.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import uvicorn

from api_routes import router

app = FastAPI(
    title="Task Board API",
    description="Backend for the Task Board application.",
    version="1.0.0",
)

# Configure CORS to allow the React dev server to communicate with the API.
origins = [
    "http://localhost:3000",  # React dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the API routes from api_routes.py, prefixed with /api
app.include_router(router)


# This block must be at the end.
# It checks if the frontend build directory exists (for production) and serves it.
# In a development environment, this directory won't exist, and the check prevents a startup error.
STATIC_BUILD_DIR = Path(__file__).parent / "build"

if STATIC_BUILD_DIR.exists():
    app.mount("/", StaticFiles(directory=STATIC_BUILD_DIR, html=True), name="static")


if __name__ == "__main__":
    # This block allows running the app directly with `python app.py`
    # for simple development. It's an alternative to `uvicorn app:app --reload`.
    # Note: This does not support hot-reloading. For that, use the uvicorn command.
    uvicorn.run(app, host="0.0.0.0", port=8000)