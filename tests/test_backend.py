import os
import unittest
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.scenarios import FALLBACK
from backend.schemas import INSTRUCTIONS


class VariantTests(unittest.TestCase):
    client = TestClient(app)
    request = {
        "template_id": "correo_v1", "skill_id": "completar_formulario",
        "difficulty": 2, "hints": 3, "incorrect": 0,
    }

    def request_variant(self):
        response = self.client.post("/api/variant", json=self.request)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def test_served_frontend(self):
        self.assertIn('lang="es-CL"', self.client.get("/").text)
        self.assertIn('data-connected="true"', self.client.get("/index.html").text)
        self.assertEqual(self.client.get("/js/main.js").status_code, 200)
        clip = self.client.get("/audio/documento-asistencia-2.mp3")
        self.assertEqual(clip.status_code, 200)
        self.assertEqual(clip.headers["content-type"], "audio/mpeg")
        self.assertTrue(clip.content.startswith(b"ID3"))

    def test_no_configuration(self):
        with patch.dict(os.environ, {"OPENAI_API_KEY": "", "OPENAI_MODEL": ""}):
            self.assertEqual(self.request_variant(), FALLBACK.model_dump())

    def test_invalid_proposal(self):
        proposal = FALLBACK.model_dump(exclude={"origin"})
        proposal["instruction"] = "Ingrese sus datos reales"
        with patch("backend.provider.propose", AsyncMock(return_value=proposal)):
            self.assertEqual(self.request_variant(), FALLBACK.model_dump())

    def test_document_challenge_is_local_to_apply_level(self):
        proposal = FALLBACK.model_dump(exclude={"origin"})
        proposal["challenge_id"] = "documento_guion"
        with patch("backend.provider.propose", AsyncMock(return_value=proposal)):
            self.assertEqual(self.request_variant(), FALLBACK.model_dump())

    def test_timeout(self):
        with patch("backend.provider.propose", AsyncMock(side_effect=TimeoutError)):
            self.assertEqual(self.request_variant(), FALLBACK.model_dump())

    def test_allowed_proposal_from_test_double(self):
        proposal = dict(
            FALLBACK.model_dump(exclude={"origin"}), exercise_id="repaso_digito",
            profile_id="demo03", challenge_id="correo_digito",
            instruction=INSTRUCTIONS["correo_digito"],
        )
        with patch("backend.provider.propose", AsyncMock(return_value=proposal)):
            self.assertEqual(self.request_variant(), dict(proposal, origin="ai"))

    def test_rejects_form_values(self):
        response = self.client.post("/api/variant", json=dict(self.request, correo="practica01@example.com"))
        self.assertEqual(response.status_code, 422)
