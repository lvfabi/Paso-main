from typing import Literal
import re

from pydantic import BaseModel, ConfigDict, Field, model_validator

INSTRUCTIONS = {
    "correo_punto": "Compare el correo escrito con la tarjeta y revise dónde va el punto.",
    "correo_digito": "Compare el correo escrito con la tarjeta y revise el número antes de la arroba.",
}
CATALOG = {
    "repaso_punto": ("demo02", "correo_punto"),
    "repaso_digito": ("demo03", "correo_digito"),
}


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class VariantRequest(Contract):
    template_id: Literal["correo_v1"]
    skill_id: Literal["completar_formulario"]
    difficulty: Literal[2]
    hints: int = Field(ge=0, le=999)
    incorrect: int = Field(ge=0, le=999)


class Exercise(Contract):
    exercise_id: Literal["repaso_punto", "repaso_digito"]
    template_id: Literal["correo_v1"]
    skill_id: Literal["completar_formulario"]
    difficulty: Literal[2]
    profile_id: Literal["demo02", "demo03"]
    challenge_id: Literal["correo_punto", "correo_digito"]
    instruction: str = Field(min_length=1, max_length=120)

    @model_validator(mode="after")
    def check_catalog(self):
        if CATALOG[self.exercise_id] != (self.profile_id, self.challenge_id):
            raise ValueError("Combinación fuera del catálogo")
        if INSTRUCTIONS[self.challenge_id] != self.instruction:
            raise ValueError("Instrucción fuera del catálogo")
        return self


class VariantResponse(Exercise):
    origin: Literal["ai", "reviewed_fallback"]

class HintRequest(Contract):
    level: int = Field(ge=1, le=3)
    step_id: Literal["servicio", "ficha", "verificacion", "documento", "formulario", "refuerzo", "revision", "resultado"]
    skill_id: Literal["encontrar_y_elegir", "verificacion", "completar_formulario", "revisar_informacion", "confirmar_y_descargar"]
    field: Literal["correo", "documento", "codigo", "nombre"] | None = None
    user_input: str | None = Field(default=None, max_length=80)
    expected_value: str | None = Field(default=None, max_length=80)
    incorrect_count: int = Field(ge=0, le=999)
    previous_hint: str | None = Field(default=None, max_length=280)
    hints_used: int = Field(ge=0, le=999)
    seconds_idle: int = Field(ge=0, le=86400)

    @model_validator(mode="after")
    def validate_fixture(self):
        choices = {
            "servicio": ("encontrar_y_elegir", {"certificados"}, {"horarios", "consultas"}),
            "documento": ("encontrar_y_elegir", {"participacion", "asistencia"}, {"inscripcion"}),
            "resultado": ("confirmar_y_descargar", {"confirmacion"}, {"formulario", "inicio"}),
            "revision": ("revisar_informacion", {"confirmar"}, set()),
            "ficha": ("encontrar_y_elegir", {None}, set()),
        }
        if self.step_id in choices:
            skill, expected, extras = choices[self.step_id]
            valid = self.field is None and self.skill_id == skill
        else:
            skill = "verificacion" if self.step_id == "verificacion" else "completar_formulario"
            fields = {"verificacion": {"codigo"}, "refuerzo": {"correo"}, "formulario": {"nombre", "documento", "correo"}}
            valid = self.field in fields[self.step_id] and self.skill_id == skill
            fixtures = {
                "nombre": {"Rosa González Soto", "Elena Muñoz Rojas", "Luis Herrera Díaz"},
                "codigo": {"4261", "7394"},
                "correo": {"rosa.gonzalez01@example.com", "elena.munoz02@example.com", "luis.herrera03@example.com"},
                "documento": {f"TALLER-240{i}" for i in range(1, 4)},
            }
            expected = fixtures.get(self.field, set())
            extras = {value.replace(".com", "com").replace("-", "") for value in expected}
            for fixture in expected:
                extras.update(fixture[:i] + " " + fixture[i:] for i in range(len(fixture) + 1))
                extras.add(fixture.replace("@", ""))
            if self.field == "correo":
                extras.update(re.sub(r"\d@", "9@", value) for value in expected)
        if not valid or self.expected_value not in expected or self.user_input not in expected | extras | {"", None}:
            raise ValueError("Se requieren datos del escenario ficticio")
        return self


class HintResponse(Contract):
    message: str = Field(min_length=1, max_length=280)
    reason: str = Field(min_length=1, max_length=140)
    origin: Literal["ai", "reviewed_fallback"]
