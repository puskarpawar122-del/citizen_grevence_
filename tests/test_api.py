from fastapi.testclient import TestClient
from app.main import app


def test_root_service_discovery():
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        body = response.json()
        assert body["version"] == "2.0.0"
        assert body["docs"] == "/docs"
        assert body["health"] == "/health"


def test_health():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"


def test_complaints_requires_authentication():
    with TestClient(app) as client:
        response = client.get("/complaints")
        assert response.status_code == 401


def test_complaint_creation_requires_valid_coordinates():
    with TestClient(app) as client:
        login = client.post("/auth/login", json={"username": "admin", "password": "ChangeMe-Admin-123!"})
        assert login.status_code == 200
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        response = client.post("/complaints", headers=headers, json={
            "subject": "Broken streetlight",
            "description": "Streetlight is not working near the park.",
            "category": "Electricity",
            "department": "Electrical",
            "latitude": 120,
            "longitude": 75,
        })
        assert response.status_code == 422


def test_duplicate_threshold_is_validated():
    with TestClient(app) as client:
        login = client.post("/auth/login", json={"username": "admin", "password": "ChangeMe-Admin-123!"})
        assert login.status_code == 200
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        response = client.get("/analytics/duplicates?threshold=1.5", headers=headers)
        assert response.status_code == 400


def test_complaints_pagination_returns_bounded_array():
    with TestClient(app) as client:
        login = client.post("/auth/login", json={"username": "admin", "password": "ChangeMe-Admin-123!"})
        assert login.status_code == 200
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        response = client.get("/complaints?limit=2&offset=0", headers=headers)
        assert response.status_code == 200
        assert isinstance(response.json(), list)
        assert len(response.json()) <= 2


def test_complaints_pagination_rejects_invalid_bounds():
    with TestClient(app) as client:
        login = client.post("/auth/login", json={"username": "admin", "password": "ChangeMe-Admin-123!"})
        assert login.status_code == 200
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        assert client.get("/complaints?limit=0", headers=headers).status_code == 422
        assert client.get("/complaints?limit=101", headers=headers).status_code == 422
        assert client.get("/complaints?offset=-1", headers=headers).status_code == 422
