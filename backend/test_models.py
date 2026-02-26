import pytest
from models import TaskStore, Priority

@pytest.fixture
def store():
    """Provides a fresh, empty TaskStore instance for each test function."""
    return TaskStore()

def test_add_task(store: TaskStore):
    """Test that a valid task can be added and its title is stripped."""
    task = store.add_task(title="  Test Task  ", priority="high")
    assert task.title == "Test Task"
    assert task.priority == Priority.HIGH
    assert len(store._tasks) == 1
    
    all_tasks = store.get_all_tasks(apply_sorting=False)
    assert all_tasks[0]['id'] == task.id

def test_add_task_invalid_priority(store: TaskStore):
    """Test that adding a task with an invalid priority raises a ValueError."""
    with pytest.raises(ValueError, match="Invalid priority 'critical'"):
        store.add_task(title="Invalid Task", priority="critical")

def test_add_task_empty_title(store: TaskStore):
    """Test that adding a task with an empty or whitespace-only title raises a ValueError."""
    with pytest.raises(ValueError, match="Task title cannot be empty"):
        store.add_task(title="   ")

def test_delete_task(store: TaskStore):
    """Test deleting an existing task and a non-existent task."""
    task = store.add_task(title="To Be Deleted")
    assert store.delete_task(task.id) is True
    assert len(store._tasks) == 0
    
    # Test deleting a non-existent task returns False
    assert store.delete_task("non-existent-id") is False

def test_delete_task_reindexing(store: TaskStore):
    """Test that deleting a task re-indexes the positions of remaining tasks."""
    t1 = store.add_task(title="Task 1") # position 0
    t2 = store.add_task(title="Task 2") # position 1
    t3 = store.add_task(title="Task 3") # position 2

    assert store._tasks[t1.id].position == 0
    assert store._tasks[t2.id].position == 1
    assert store._tasks[t3.id].position == 2

    # Delete the middle task
    store.delete_task(t2.id)
    assert len(store._tasks) == 2

    # The remaining tasks should be re-indexed to fill the gap.
    # t1 should keep position 0, t3 should move from position 2 to 1.
    assert store._tasks[t1.id].position == 0
    assert store._tasks[t3.id].position == 1

def test_toggle_complete(store: TaskStore):
    """Test toggling a task's completion status and timestamps."""
    task = store.add_task(title="Toggle Me")
    assert task.completed is False
    
    store.toggle_complete(task.id)
    assert task.completed is True
    assert task.completed_at is not None
    
    store.toggle_complete(task.id)
    assert task.completed is False
    assert task.completed_at is None

def test_update_task(store: TaskStore):
    """Test updating a task's attributes successfully."""
    task = store.add_task(title="Original Title", priority="medium")
    
    updated_task = store.update_task(
        task_id=task.id,
        title="  New Title  ",
        priority="urgent",
        description="A new description."
    )
    
    assert updated_task.title == "New Title"
    assert updated_task.priority == Priority.URGENT
    assert updated_task.description == "A new description."

def test_get_all_tasks_sorting(store: TaskStore):
    """Test sorting is by completion, then priority, then position."""
    # 1. Add tasks in a mixed-up order of priority
    t_low = store.add_task(title="Low Prio", priority="low")          # pos 0
    t_urgent = store.add_task(title="Urgent Prio", priority="urgent")    # pos 1
    t_high = store.add_task(title="High Prio", priority="high")        # pos 2
    t_urgent_completed = store.add_task(title="Urgent Completed", priority="urgent") # pos 3

    # 2. Mark one as complete
    store.toggle_complete(t_urgent_completed.id)

    # 3. Manually reorder the incomplete tasks to have positions that
    #    conflict with priority, to test that priority takes precedence.
    #    Order by position: Low, High, Urgent
    store.reorder_tasks([t_low.id, t_high.id, t_urgent.id])

    # 4. Get sorted tasks
    sorted_tasks = store.get_all_tasks(apply_sorting=True)
    sorted_ids = [t['id'] for t in sorted_tasks]

    # 5. Assert order.
    # Expected: Incomplete tasks sorted by PRIORITY, then completed tasks.
    # - Urgent (Incomplete)
    # - High (Incomplete)
    # - Low (Incomplete)
    # - Urgent (Completed)
    assert sorted_ids == [t_urgent.id, t_high.id, t_low.id, t_urgent_completed.id]

def test_reorder_tasks(store: TaskStore):
    """Test that reordering tasks updates their positions correctly."""
    t1 = store.add_task(title="Task 1")
    t2 = store.add_task(title="Task 2")
    
    store.reorder_tasks([t2.id, t1.id])
    
    assert store._tasks[t1.id].position == 1
    assert store._tasks[t2.id].position == 0