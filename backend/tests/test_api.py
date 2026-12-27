from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_risk_score():
    response = client.post(
        "/api/risk",
        json={
            "checks": {
                "secret_keys_server_side": True,
                "private_witnesses_not_logged": True,
            }
        },
    )

    assert response.status_code == 200
    assert response.json()["score"] == 40


def test_assistant():
    response = client.post(
        "/api/assistant",
        json={
            "question": "Explain CKKS",
            "experiment": {"precision_error": 0.001},
        },
    )

    assert response.status_code == 200
    assert response.json()["mode"] == "local-rule-based"


def test_zk_status_is_honest():
    response = client.get("/api/zk/status")

    assert response.status_code == 200

    data = response.json()

    assert data["circuit"] == "age_threshold"
    assert isinstance(data["ready"], bool)
    assert data["ready"] == data["proof_verified"]

    if data["ready"]:
        assert "successfully verified" in data["message"]
    else:
        assert data["proof_verified"] is False