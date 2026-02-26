"""
models.py - Data models and in-memory storage for the Task Board application.

Implements a TaskStore class that manages tasks in memory with full CRUD
operations and a priority system (Low, Medium, High, Urgent).
"""
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from typing import Optional, List, Dict
import uuid
import json
from pathlib import Path

# Define the path for our JSON data file
DATA_DIR = Path(__file__).parent / "data"
JSON_FILE = DATA_DIR / "tasks.json"

class Priority(str, Enum):
    """Task priority levels, ordered from lowest to highest urgency."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


@dataclass
class SubTask:
    """Represents a single sub-task belonging to a parent task."""
    title: str
    completed: bool = False
    id: str = field(default_factory=lambda: str(uuid.uuid4()))

    def to_dict(self) -> dict:
        """Serialize the sub-task to a dictionary."""
        return asdict(self)


@dataclass
class Task:
    """Represents a single task with title, completion status, and priority."""
    title: str
    description: Optional[str] = None
    priority: Priority = Priority.MEDIUM
    completed: bool = False
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    completed_at: Optional[str] = None
    subtasks: List[SubTask] = field(default_factory=list)
    position: int = 0

    @property
    def subtask_progress(self) -> dict:
        """Calculate completion progress of subtasks."""
        if not self.subtasks:
            return {"total": 0, "completed": 0, "percentage": 0}

        total = len(self.subtasks)
        completed_count = sum(1 for st in self.subtasks if st.completed)
        percentage = round((completed_count / total) * 100, 1) if total > 0 else 0

        return {"total": total, "completed": completed_count, "percentage": percentage}

    def to_dict(self) -> dict:
        """Serialize the task to a dictionary for JSON responses."""
        data = asdict(self)
        data["priority"] = self.priority.value
        data["subtasks"] = [st.to_dict() for st in self.subtasks]
        data["subtask_progress"] = self.subtask_progress
        return data

    def mark_complete(self) -> None:
        """Mark the task as completed and record the completion timestamp."""
        self.completed = True
        self.completed_at = datetime.now().isoformat()

    def mark_incomplete(self) -> None:
        """Mark the task as incomplete and clear the completion timestamp."""
        self.completed = False
        self.completed_at = None


class TaskStore:
    """
    In-memory task storage with CRUD operations.

    Tasks are stored in a dictionary keyed by task ID for O(1) lookups.
    Supports smart sorting by priority and completion status.
    """

    def __init__(self):
        self._tasks: Dict[str, Task] = {}
        self._load_from_json()

    def _load_from_json(self):
        """Load tasks from the JSON file into memory."""
        if not JSON_FILE.exists():
            return  # No data file yet, start fresh

        with open(JSON_FILE, "r") as f:
            data = json.load(f)
            for task_id, task_data in data.items():
                # Reconstruct SubTask objects from dictionaries
                subtasks = [SubTask(**st) for st in task_data.get("subtasks", [])]
                task_data["subtasks"] = subtasks
                # Reconstruct Task object
                self._tasks[task_id] = Task(**task_data)

    def _save_to_json(self):
        """Save the current state of tasks to the JSON file."""
        DATA_DIR.mkdir(exist_ok=True)
        # Serialize all task objects to dictionaries for JSON compatibility
        tasks_as_dict = {task_id: task.to_dict() for task_id, task in self._tasks.items()}
        with open(JSON_FILE, "w") as f:
            json.dump(tasks_as_dict, f, indent=4)

    def add_task(
        self, title: str, priority: str = "medium", description: Optional[str] = None
    ) -> Task:
        """
        Create and store a new task.

        Args:
            title: The task description.
            priority: Priority level string ('low', 'medium', 'high', 'urgent').

        Returns:
            The newly created Task object.

        Raises:
            ValueError: If the title is empty or priority is invalid.
        """
        title = title.strip()
        if not title:
            raise ValueError("Task title cannot be empty.")

        if description:
            description = description.strip()

        try:
            priority_enum = Priority(priority.lower())
        except ValueError:
            raise ValueError(
                f"Invalid priority '{priority}'. "
                f"Choose from: {', '.join(p.value for p in Priority)}"
            )

        max_pos = max((t.position for t in self._tasks.values()), default=-1) if self._tasks else -1
        task = Task(
            title=title,
            priority=priority_enum,
            description=description,
            position=max_pos + 1)
        self._tasks[task.id] = task
        self._save_to_json()
        return task

    def update_task(
        self,
        task_id: str,
        title: Optional[str] = None,
        priority: Optional[str] = None,
        description: Optional[str] = None,
    ) -> Optional[Task]:
        """
        Update an existing task's title and/or priority.

        Args:
            task_id: The UUID of the task to update.
            title: The new title for the task.
            priority: The new priority for the task.
            description: The new detailed description.

        Returns:
            The updated Task object, or None if not found.

        Raises:
            ValueError: If the title is empty or priority is invalid.
        """
        task = self._tasks.get(task_id)
        if task is None:
            return None

        if title is not None:
            title = title.strip()
            if not title:
                raise ValueError("Task title cannot be empty.")
            task.title = title

        if description is not None:
            task.description = description.strip()

        if priority is not None:
            try:
                priority_enum = Priority(priority.lower())
                task.priority = priority_enum
            except ValueError:
                raise ValueError(
                    f"Invalid priority '{priority}'. "
                    f"Choose from: {', '.join(p.value for p in Priority)}"
                )

        self._save_to_json()
        return task

    def reorder_tasks(self, ordered_ids: list[str]):
        """
        Updates the position of tasks based on a new order.
        Args:
            ordered_ids: A list of task IDs in the desired new order.
        """
        for i, task_id in enumerate(ordered_ids):
            if task_id in self._tasks:
                self._tasks[task_id].position = i
        self._save_to_json()

    def add_subtask(self, task_id: str, subtask_title: str) -> Optional[Task]:
        """Adds a new subtask to a parent task."""
        task = self._tasks.get(task_id)
        if not task:
            return None

        subtask_title = subtask_title.strip()
        if not subtask_title:
            raise ValueError("Subtask title cannot be empty.")

        subtask = SubTask(title=subtask_title)
        task.subtasks.append(subtask)
        self._save_to_json()
        return task

    def find_subtask(
        self, task_id: str, subtask_id: str
    ) -> Optional[tuple[Task, SubTask]]:
        """Finds a task and a specific subtask within it."""
        task = self._tasks.get(task_id)
        if not task:
            return None

        for subtask in task.subtasks:
            if subtask.id == subtask_id:
                return task, subtask

        return None

    def toggle_subtask(self, task_id: str, subtask_id: str) -> Optional[Task]:
        """Toggles the completion status of a subtask."""
        result = self.find_subtask(task_id, subtask_id)
        if not result:
            return None

        task, subtask = result
        subtask.completed = not subtask.completed

        # If all subtasks are complete, mark the parent task as complete.
        # If any subtask is incomplete, mark the parent task as incomplete.
        if all(st.completed for st in task.subtasks):
            task.mark_complete()
        else:
            task.mark_incomplete()

        self._save_to_json()
        return task

    def get_all_tasks(self, apply_sorting: bool = True) -> list[dict]:
        """
        Retrieve all tasks, optionally sorted by priority.

        Sorting order: incomplete tasks first (sorted by priority, then manual position),
        then completed tasks. This keeps tasks grouped by priority.

        Args:
            apply_sorting: Whether to apply the standard sort order.

        Returns:
            A list of task dictionaries.
        """
        tasks = list(self._tasks.values())

        if apply_sorting:
            # Define the sort order for priorities, most urgent first.
            priority_order = {
                Priority.URGENT: 0,
                Priority.HIGH: 1,
                Priority.MEDIUM: 2,
                Priority.LOW: 3,
            }
            tasks.sort(
                key=lambda t: (
                    t.completed,  # Incomplete first
                    priority_order.get(t.priority, 99), # Then by priority
                    t.position,   # Finally by manual sort order within the priority group
                )
            )

        return [task.to_dict() for task in tasks]

    def toggle_complete(self, task_id: str) -> Optional[Task]:
        """
        Toggle the completion status of a task.

        Args:
            task_id: The UUID of the task to toggle.

        Returns:
            The updated Task, or None if not found.
        """
        task = self._tasks.get(task_id)
        if task is None:
            return None

        if task.completed:
            task.mark_incomplete()
        else:
            task.mark_complete()

        self._save_to_json()
        return task

    def delete_task(self, task_id: str) -> bool:
        """
        Remove a task from the store.

        Args:
            task_id: The UUID of the task to remove.

        Returns:
            True if the task was deleted, False if not found.
        """
        if task_id in self._tasks:
            del self._tasks[task_id]
            # After deleting, re-index the positions of the remaining tasks
            # to maintain a contiguous sequence. This prevents gaps in the ordering.
            remaining_tasks = sorted(self._tasks.values(), key=lambda t: t.position)
            for i, task in enumerate(remaining_tasks):
                task.position = i
            self._save_to_json()
            return True
        return False

    def get_progress(self) -> dict:
        """
        Calculate completion progress statistics.

        Returns:
            Dictionary with total, completed, and percentage fields.
        """
        total = len(self._tasks)
        if total == 0:
            return {"total": 0, "completed": 0, "percentage": 0}

        completed = sum(1 for t in self._tasks.values() if t.completed)
        percentage = round((completed / total) * 100, 1)

        return {
            "total": total,
            "completed": completed,
            "percentage": percentage,
        }


# Singleton store instance shared across the application
task_store = TaskStore()