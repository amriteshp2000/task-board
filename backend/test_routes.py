import pytest
from httpx import AsyncClient, ASGITransport
from app import app
from models import task_store, JSON_FILE
from typing import AsyncGenerator
import os

# Since task_store is a global singleton, we need to clear it for each test run
# to ensure test isolation. A pytest fixture is perfect for this.
@pytest.fixture(autouse=True)
def clear_task_store():
    """Fixture to clear the singleton task_store before and after each test."""
    task_store._tasks.clear()
    yield  # This is where the test runs
    task_store._tasks.clear()
    # Also, remove the data file to ensure a clean state for the next test
    if os.path.exists(JSON_FILE):
        os.remove(JSON_FILE)

@pytest.fixture()
async def client() -> AsyncGenerator[AsyncClient, None]:
    """Provides an async client for making requests to the test app."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac

@pytest.mark.anyio
async def test_health_check(client: AsyncClient):
    """Test the API health check endpoint."""
    response = await client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

@pytest.mark.anyio
async def test_create_and_get_tasks(client: AsyncClient):
    """Test creating a task and then getting the list of tasks."""
    # 1. Initially, there should be no tasks
    response = await client.get("/api/tasks")
    assert response.status_code == 200
    data = response.json()
    assert data["tasks"] == []
    assert data["progress"]["total"] == 0

    # 2. Create a new task
    new_task_payload = {"title": "My First API Task", "priority": "high"}
    response = await client.post("/api/tasks", json=new_task_payload)
    assert response.status_code == 201
    data = response.json()
    assert len(data["tasks"]) == 1
    assert data["tasks"][0]["title"] == "My First API Task"
    assert data["tasks"][0]["priority"] == "high"
    assert data["progress"]["total"] == 1
    
    task_id = data["tasks"][0]["id"]

    # 3. Get the task list again to verify it was saved
    response = await client.get("/api/tasks")
    assert response.status_code == 200
    data = response.json()
    assert len(data["tasks"]) == 1
    assert data["tasks"][0]["id"] == task_id

@pytest.mark.anyio
async def test_delete_task(client: AsyncClient):
    """Test deleting a task via the API."""
    # Create a task to delete
    post_response = await client.post("/api/tasks", json={"title": "Task to delete"})
    task_id = post_response.json()["tasks"][0]["id"]
    assert len(post_response.json()["tasks"]) == 1

    # Delete the task
    delete_response = await client.delete(f"/api/tasks/{task_id}")
    assert delete_response.status_code == 200
    assert len(delete_response.json()["tasks"]) == 0
    assert delete_response.json()["progress"]["total"] == 0

    # Verify deleting a non-existent task returns a 404
    delete_response_404 = await client.delete(f"/api/tasks/{task_id}")
    assert delete_response_404.status_code == 404

@pytest.mark.anyio
async def test_update_task(client: AsyncClient):
    """Test updating a task's title and priority via the API."""
    # Create a task
    post_response = await client.post("/api/tasks", json={"title": "Original", "priority": "low"})
    task_id = post_response.json()["tasks"][0]["id"]

    # Update the task
    update_payload = {"title": "Updated Title", "priority": "urgent"}
    patch_response = await client.patch(f"/api/tasks/{task_id}", json=update_payload)
    assert patch_response.status_code == 200
    data = patch_response.json()
    assert data["tasks"][0]["title"] == "Updated Title"
    assert data["tasks"][0]["priority"] == "urgent"

@pytest.mark.anyio
async def test_reorder_route_precedence(client: AsyncClient):
    """
    Test that PATCH /api/tasks/reorder is matched correctly and not
    interpreted as PATCH /api/tasks/{task_id} with task_id='reorder'.
    """
    # Create some tasks
    t1_id = (await client.post("/api/tasks", json={"title": "Task 1"})).json()["tasks"][0]["id"]
    t2_id = (await client.post("/api/tasks", json={"title": "Task 2"})).json()["tasks"][0]["id"]

    # Reorder them
    reorder_payload = {"ordered_ids": [t2_id, t1_id]}
    response = await client.patch("/api/tasks/reorder", json=reorder_payload)
    
    # If the route order was wrong, this would be 400 or 422. We expect 200.
    assert response.status_code == 200