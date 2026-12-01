import os
os.environ["DATABASE_URL"] = "sqlite:///./data/test_grievance.db"
os.environ["APP_SECRET_KEY"] = "test-secret-key-for-tests-only"
from fastapi.testclient import TestClient
from app.main import app

def test_health():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["prototype"] is True
