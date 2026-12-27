import os
import tempfile

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.api.dependencies import get_db
from app.core.database import Base
from app.core.security import hash_password
from app.main import app
from app.models.admin import Admin


@pytest.fixture()
def client():
    fd, db_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    test_url = f"sqlite:///{db_path}"
    engine = create_engine(test_url, connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_conn, _):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()

    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSessionLocal() as db:
        db.add(
            Admin(
                email="admin@example.com",
                password_hash=hash_password("TestPass123!"),
                full_name="Test Admin",
                is_active=True,
            )
        )
        db.commit()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    engine.dispose()
    if os.path.exists(db_path):
        os.remove(db_path)


def test_health(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_admin_auth_and_crud_flow(client):
    # Unauthenticated admin access must fail
    unauth = client.get("/api/v1/admin/technologies")
    assert unauth.status_code == 401

    # Login with wrong password fails
    bad = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "wrong"},
    )
    assert bad.status_code == 401

    # Login with valid credentials
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestPass123!"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create technology
    tech_res = client.post(
        "/api/v1/admin/technologies",
        headers=headers,
        json={
            "name": "Python",
            "short_description": "Python interview guide",
            "icon": "Code2",
            "is_published": True,
        },
    )
    assert tech_res.status_code == 201
    tech_id = tech_res.json()["id"]

    # Create question
    q_res = client.post(
        "/api/v1/admin/questions",
        headers=headers,
        json={
            "technology_id": tech_id,
            "title": "What is Python?",
            "simple_explanation": "A high-level interpreted language.",
            "difficulty": "beginner",
            "is_published": True,
        },
    )
    assert q_res.status_code == 201

    # Public endpoint returns published technology and question
    pub_techs = client.get("/api/v1/technologies")
    assert pub_techs.status_code == 200
    assert len(pub_techs.json()) == 1
    assert pub_techs.json()[0]["question_count"] == 1

    pub_q = client.get("/api/v1/technologies/python/questions")
    assert pub_q.status_code == 200
    assert pub_q.json()["total"] == 1
    assert pub_q.json()["items"][0]["title"] == "What is Python?"

    # Search endpoint works
    search_res = client.get("/api/v1/search?q=Python")
    assert search_res.status_code == 200
    assert len(search_res.json()["technologies"]) == 1
