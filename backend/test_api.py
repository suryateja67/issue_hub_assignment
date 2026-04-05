import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from server import app
import random


def get_random_email():
    return f"user{random.randint(1000,9999)}@test.com"


def get_random_key(prefix="PRJ"):
    return f"{prefix}{random.randint(1000,9999)}"


@pytest.mark.asyncio
async def test_signup():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = get_random_email()

        res = await client.post("/api/auth/signup", json={
            "name": "Test User",
            "email": email,
            "password": "password123"
        })

        assert res.status_code == 201
        assert "access_token" in res.json()


@pytest.mark.asyncio
async def test_login_invalid():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/api/auth/login", json={
            "email": "wrong@test.com",
            "password": "wrongpass"
        })

        assert res.status_code == 401


@pytest.mark.asyncio
async def test_unauthorized_access():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/projects")

        assert res.status_code == 403


@pytest.mark.asyncio
async def test_create_project():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = get_random_email()

        # Signup
        res = await client.post("/api/auth/signup", json={
            "name": "Project User",
            "email": email,
            "password": "password123"
        })
        assert res.status_code == 201

        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Create Project
        res = await client.post("/api/projects", json={
            "name": "Test Project",
            "key": get_random_key(),
            "description": "Test description"
        }, headers=headers)

        assert res.status_code == 201
        assert res.json()["name"] == "Test Project"


@pytest.mark.asyncio
async def test_create_issue():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = get_random_email()

        # Signup
        res = await client.post("/api/auth/signup", json={
            "name": "Issue User",
            "email": email,
            "password": "password123"
        })
        assert res.status_code == 201

        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Create Project
        res = await client.post("/api/projects", json={
            "name": "Issue Project",
            "key": get_random_key("ISS"),
            "description": "desc"
        }, headers=headers)

        assert res.status_code == 201
        project_id = res.json()["id"]

        # Create Issue
        res = await client.post(f"/api/projects/{project_id}/issues", json={
            "title": "Bug found",
            "description": "Fix this bug",
            "priority": "high"
        }, headers=headers)

        assert res.status_code == 201
        assert res.json()["title"] == "Bug found"


@pytest.mark.asyncio
async def test_health_check():
    transport = ASGITransport(app=app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/")

        assert res.status_code == 200
        assert "IssueHub API is running" in res.json()["message"]