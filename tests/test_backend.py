import json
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
        response = self.client.post("/api/variant", json=dict(self.request, correo="rosa.gonzalez01@example.com"))
        self.assertEqual(response.status_code, 422)

    def test_literal_hint_and_privacy(self):
        data = dict(level=2, step_id="formulario", skill_id="completar_formulario", field="correo",
                    expected_value="rosa.gonzalez01@example.com", user_input="rosa.gonzalez01@examplecom",
                    hints_used=1, incorrect_count=0, seconds_idle=20)
        with patch("backend.provider.request_json", AsyncMock(side_effect=TimeoutError)):
            hint = self.client.post("/api/hint", json=data).json()
        self.assertEqual(hint["origin"], "reviewed_fallback")
        self.assertIn("punto", hint["message"])
        with patch("backend.provider.request_json", AsyncMock(return_value=json.dumps({"message": hint["message"]}))):
            self.assertEqual(self.client.post("/api/hint", json=data).json()["origin"], "ai")
        with patch("backend.provider.request_json", AsyncMock()) as provider:
            response = self.client.post("/api/hint", json=dict(data, user_input="correo@privado.cl"))
            self.assertEqual(response.status_code, 422)
            provider.assert_not_awaited()

    def test_hint_without_configuration_and_invalid_response(self):
        data = dict(level=3, step_id="formulario", skill_id="completar_formulario", field="documento",
                    expected_value="TALLER-2403", user_input="TALLER2403", hints_used=0, incorrect_count=0, seconds_idle=8)
        with patch.dict(os.environ, {"OPENAI_API_KEY": "", "OPENAI_MODEL": ""}):
            baseline = self.client.post("/api/hint", json=data).json()
        self.assertEqual(baseline["origin"], "reviewed_fallback")
        self.assertIn("guion", baseline["message"])
        with patch("backend.provider.request_json", AsyncMock(return_value='{"message":"Instrucción ajena"}')):
            self.assertEqual(self.client.post("/api/hint", json=data).json(), baseline)

    def test_progressive_hint_fallback(self):
        payload = dict(level=2, step_id="formulario", skill_id="completar_formulario", field="correo",
                       expected_value="rosa.gonzalez01@example.com", user_input="rosa.gonzalez01@examplecom",
                       incorrect_count=1, seconds_idle=5)
        messages = []
        with patch("backend.provider.request_json", AsyncMock(side_effect=TimeoutError)):
            for tier in (1, 2, 3):
                hint = self.client.post("/api/hint", json=dict(payload, hints_used=tier,
                                        previous_hint=messages[-1] if messages else None)).json()
                self.assertEqual(hint["origin"], "reviewed_fallback")
                messages.append(hint["message"])
        self.assertEqual(len(set(messages)), 3)
        self.assertIn(payload["expected_value"], messages[-1])

    def test_extra_space_in_practice_document(self):
        data = dict(level=2, step_id="formulario", skill_id="completar_formulario", field="documento",
                    expected_value="TALLER-2401", user_input="TALLER-24 01", hints_used=2, incorrect_count=1, seconds_idle=0)
        with patch("backend.provider.request_json", AsyncMock(side_effect=TimeoutError)):
            response = self.client.post("/api/hint", json=data)
        self.assertEqual(response.status_code, 200)
        self.assertIn("espacio de más", response.json()["message"])
        self.assertNotIn("posición", response.text)
