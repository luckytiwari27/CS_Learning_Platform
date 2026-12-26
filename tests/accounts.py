import os
import tempfile

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from backend.app.main import app  # noqa: E402


def test_register_login_and_progress():
    client = TestClient(app)
    user = {"email": "a@example.com", "password": "password123"}
    assert client.post("/api/v1/auth/register", json=user).status_code == 200
    token = client.post("/api/v1/auth/login", json=user).json()["token"]
    auth = {"Authorization": f"Bearer {token}"}
    for score in (2, 1):
        client.put("/api/v1/progress/bubble-sort", json={"score": score, "total": 2}, headers=auth)
    assert client.get("/api/v1/progress", headers=auth).json()["bubble-sort"]["best"] == 2
    assert client.get("/api/v1/progress").status_code == 401