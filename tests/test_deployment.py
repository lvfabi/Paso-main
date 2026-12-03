"""Exercise the same root-file import used by the Vercel Python runtime."""
import importlib.util
from pathlib import Path
import unittest

from fastapi.testclient import TestClient


class DeploymentTests(unittest.TestCase):
    def test_root_entrypoint_serves_frontend_and_api(self):
        entrypoint = Path(__file__).resolve().parents[1] / "app.py"
        spec = importlib.util.spec_from_file_location("vercel_entrypoint", entrypoint)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        with TestClient(module.app) as client:
            page = client.get("/")
            self.assertEqual(page.status_code, 200)
            self.assertIn('data-connected="true"', page.text)
            for asset in ["/js/main.js", "/styles/navigation.css", "/assets/clara/clara.png"]:
                self.assertEqual(client.get(asset).status_code, 200, asset)
            result = client.post("/api/variant", json={
                "template_id": "correo_v1", "skill_id": "completar_formulario",
                "difficulty": 2, "hints": 1, "incorrect": 0,
            })
            self.assertEqual(result.status_code, 200)
            self.assertIn(result.json()["origin"], {"reviewed_fallback", "ai"})
