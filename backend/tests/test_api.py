import os
import secrets
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

temp = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE_URL="sqlite:///" + (Path(temp.name) / "test.db").as_posix(),
    JWT_SECRET_KEY=secrets.token_urlsafe(48),
    GEMINI_API_KEY="",
)

from main import app
from database.session import engine
from schemas.employee import EmployeeSpec

API = "/api/v1"


def tearDownModule():
    engine.dispose()
    temp.cleanup()


class HireAITests(unittest.TestCase):
    def setUp(self):
        self.client = self.enterContext(TestClient(app))

    def login(self):
        credentials = {"email": secrets.token_hex(6) + "@example.com", "password": "ExampleOnly123!"}
        response = self.client.post(API + "/auth/register", json=dict(credentials, full_name="Demo User"))
        self.assertEqual(response.status_code, 201, response.text)
        login = self.client.post(API + "/auth/login", json=credentials)
        self.assertEqual(login.status_code, 200)
        self.client.headers["Authorization"] = "Bearer " + login.json()["access_token"]

    def test_health_and_auth(self):
        self.assertEqual(self.client.get("/health").json(), {"status": "ok"})
        self.assertEqual(self.client.get(API + "/employees").status_code, 401)
        self.login()
        for route in ("/auth/me", "/stats/dashboard", "/activity", "/settings", "/employees"):
            with self.subTest(route=route):
                self.assertEqual(self.client.get(API + route).status_code, 200)

    def test_validation_does_not_echo_password(self):
        response = self.client.post(API + "/auth/register", json={
            "full_name": "   ", "email": "demo@example.com", "password": "z!5pwd"
        })
        self.assertEqual(response.status_code, 422)
        self.assertNotIn("z!5pwd", response.text)

    def test_missing_key(self):
        self.login()
        response = self.client.post(API + "/employees/create", json={"description": "Create a marketing assistant"})
        self.assertEqual(response.status_code, 502)
        self.assertIn("GEMINI_API_KEY", response.text)

    @patch("services.employee_service.get_gemini_service")
    def test_employee_lifecycle(self, gemini):
        self.login()
        gemini.return_value.generate_employee_spec.return_value = EmployeeSpec(
            name="Nour", department="Sales", role="Analyst", goal="Review sales",
            daily_tasks=["Summarize orders"], weekly_tasks=["Review trends"],
        )
        base = API + "/employees"
        employee = self.client.post(base + "/create", json={"description": "مساعد لمراجعة المبيعات"})
        self.assertEqual(employee.status_code, 201, employee.text)
        uid = employee.json()["id"]
        url = base + "/" + uid
        self.assertEqual(self.client.post(url + "/run", json={}).json()["status"], "blocked")
        hired = self.client.post(base + "/hire", json={"employee_id": uid})
        self.assertEqual(hired.json()["status"], "hired")
        preview = self.client.post(url + "/run", json={"task_type": "generic_task", "params": {}})
        self.assertTrue(preview.json()["extra_data"]["preview"])
        self.assertEqual(self.client.get(API + "/stats/dashboard").json()["total_tasks"], 2)
        self.assertEqual(self.client.patch(url + "/status", json={"status": "paused"}).json()["status"], "paused")
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get(url).status_code, 404)
