"""
routes.py - API route definitions for the Task Board application.

Uses FastAPI's APIRouter for modular, well-documented endpoints.
All endpoints leverage Pydantic models for request validation
and response serialization, with auto-generated OpenAPI docs.
"""

from fastapi import APIRouter, HTTPException, status
from schemas import (
    TaskCreateRequest,
    TaskListResponse,
    SubTaskCreateRequest,
    TaskReorderRequest,
    TaskUpdateRequest,
)
from models import task_store

router = APIRouter(prefix="/api", tags=["Tasks"])


def _get_updated_task_list_response() -> dict:
    """Helper to fetch all tasks and progress for a consistent response body."""
    tasks = task_store.get_all_tasks(apply_sorting=True)
    progress = task_store.get_progress()
    return {"tasks": tasks, "progress": progress}


@router.get(
    "/health",
    tags=["Health Check"],
    summary="API Health Check",
    description="A simple endpoint to confirm the API is running and responsive.",
)
async def health_check():
    """Returns a status of 'ok' if the API is running."""
    return {"status": "ok"}


@router.get(
    "/tasks",
    response_model=TaskListResponse,
    summary="List all tasks",
    description="Retrieve all tasks sorted by their manual position (and completion status).",
)
async def get_tasks():
    """Fetch all tasks with smart priority sorting and progress stats."""
    return _get_updated_task_list_response()


@router.post(
    "/tasks",
    response_model=TaskListResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    description="Add a task with a title and optional priority. Returns the full updated list of tasks and progress.",
)
async def add_task(request: TaskCreateRequest):
    """
    Create a new task.

    - **title**: Task description (1-200 characters, required)
    - **priority**: Priority level (default: 'medium')
    """
    try:
        task_store.add_task(
            title=request.title,
            priority=request.priority.value,
            description=request.description,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return _get_updated_task_list_response()


@router.patch(
    "/tasks/reorder",
    response_model=TaskListResponse,
    summary="Reorder tasks",
    description="Updates the sort order of all tasks. Returns the full updated list of tasks.",
)
async def reorder_tasks(request: TaskReorderRequest):
    """
    Update the position of tasks based on a new order provided by the client.
    """
    task_store.reorder_tasks(request.ordered_ids)
    return _get_updated_task_list_response()


@router.patch(
    "/tasks/{task_id}",
    response_model=TaskListResponse,
    summary="Update a task",
    description="Update a task's title and/or priority. Returns the full updated list of tasks and progress.",
)
async def update_task(task_id: str, request: TaskUpdateRequest):
    """Update a task's title or priority."""
    # The request body can be empty, which means no update.
    if not request.model_dump(exclude_unset=True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Request body cannot be empty. Please provide a title or priority to update.",
        )

    try:
        updated_task = task_store.update_task(
            task_id,
            title=request.title,
            priority=request.priority.value if request.priority else None,
            description=request.description,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    if updated_task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )

    return _get_updated_task_list_response()


@router.post(
    "/tasks/{task_id}/subtasks",
    response_model=TaskListResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a subtask to a task",
)
async def add_subtask(task_id: str, request: SubTaskCreateRequest):
    """Add a new subtask to a specified parent task."""
    try:
        task = task_store.add_subtask(task_id, request.title)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Parent task not found."
        )

    return _get_updated_task_list_response()


@router.patch(
    "/tasks/{task_id}/subtasks/{subtask_id}/toggle",
    response_model=TaskListResponse,
    summary="Toggle subtask completion",
)
async def toggle_subtask(task_id: str, subtask_id: str):
    """Toggle the completion status of a single subtask."""
    task = task_store.toggle_subtask(task_id, subtask_id)

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parent task or subtask not found.",
        )

    return _get_updated_task_list_response()


@router.patch(
    "/tasks/{task_id}/toggle",
    response_model=TaskListResponse,
    summary="Toggle task completion",
    description="Toggle the completed status of a task by its ID. Returns the full updated list of tasks and progress.",
)
async def toggle_task(task_id: str):
    """Toggle completion status. Completed → Incomplete, or vice versa."""
    task = task_store.toggle_complete(task_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )

    return _get_updated_task_list_response()


@router.delete(
    "/tasks/{task_id}",
    response_model=TaskListResponse,
    summary="Delete a task",
    description="Permanently remove a task by its ID. Returns the full updated list of tasks and progress.",
)
async def delete_task(task_id: str):
    """Delete a task permanently from the store."""
    deleted = task_store.delete_task(task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )

    return _get_updated_task_list_response()