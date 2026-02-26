"""
schemas.py - Pydantic request/response models for the Task Board API.

Leverages Pydantic v2 for strict validation, serialization, and
auto-generated OpenAPI documentation.
"""

from pydantic import BaseModel, Field
from enum import Enum
from typing import Optional


class PriorityEnum(str, Enum):
    """Allowed priority levels for task creation and display."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class TaskCreateRequest(BaseModel):
    """Request body for creating a new task."""
    title: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="The task description",
        examples=["Buy groceries"],
    )
    priority: PriorityEnum = Field(
        default=PriorityEnum.MEDIUM,
        description="Task priority level",
    )
    description: Optional[str] = Field(
        default=None,
        max_length=1000,
        description="A more detailed description of the task.",
    )


class TaskUpdateRequest(BaseModel):
    """Request body for updating an existing task."""
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="The new task description",
        examples=["Buy organic groceries"],
    )
    priority: Optional[PriorityEnum] = Field(
        default=None,
        description="The new task priority level",
    )
    description: Optional[str] = Field(
        default=None,
        max_length=1000,
        description="The new detailed description of the task.",
    )


class SubTaskCreateRequest(BaseModel):
    """Request body for creating a new subtask."""
    title: str = Field(..., min_length=1, max_length=200)


class TaskReorderRequest(BaseModel):
    """Request body for reordering tasks."""
    ordered_ids: list[str] = Field(..., description="A list of task IDs in the desired new order.")


class SubTaskResponse(BaseModel):
    """Serialized sub-task object."""
    id: str
    title: str
    completed: bool


class SubTaskProgressResponse(BaseModel):
    """Sub-task completion statistics."""
    total: int
    completed: int
    percentage: float


class TaskResponse(BaseModel):
    """Serialized task object returned in API responses."""
    id: str
    title: str
    description: Optional[str] = None
    priority: str
    completed: bool
    created_at: str
    completed_at: Optional[str] = None
    subtasks: list[SubTaskResponse]
    subtask_progress: SubTaskProgressResponse
    position: int


class ProgressResponse(BaseModel):
    """Task completion statistics."""
    total: int
    completed: int
    percentage: float


class TaskListResponse(BaseModel):
    """Response containing all tasks and progress stats."""
    tasks: list[TaskResponse]
    progress: ProgressResponse