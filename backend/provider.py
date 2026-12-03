import asyncio
import json
import math
import os

import httpx

from .schemas import CATALOG, INSTRUCTIONS, Exercise, VariantRequest

RESPONSES_URL = "https://api.openai.com/v1/responses"


def timeout_seconds():
    try:
        value = float(os.getenv("OPENAI_TIMEOUT_SECONDS", "8"))
        return value if math.isfinite(value) and 0 < value <= 8 else 8
    except ValueError:
        return 8


def output_text(response):
    if response.get("status") != "completed":
        raise ValueError("Respuesta incompleta")
    texts = [
        part["text"]
        for item in response["output"] if item["type"] == "message"
        for part in item["content"] if part["type"] == "output_text"
    ]
    if len(texts) != 1:
        raise ValueError("Se esperaba una única propuesta")
    return texts[0]


async def propose(context: VariantRequest):
    raw = await request_json(
        "Elija un microejercicio de correo de práctica. Respete cada combinación del catálogo y copie su instrucción aprobada.",
        {"contexto": context.model_dump(), "catalogo": CATALOG, "instrucciones": INSTRUCTIONS},
        "paso_exercise", Exercise.model_json_schema(),
    )
    return Exercise.model_validate_json(raw)


async def request_json(instruction, data, name, schema):
    key = os.getenv("OPENAI_API_KEY", "").strip()
    model = os.getenv("OPENAI_MODEL", "").strip()
    if not key or not model:
        raise ValueError("Proveedor sin configuración")
    payload = {
        "model": model, "store": False, "instructions": instruction + " Nunca describa índices ni posiciones de caracteres.",
        "input": json.dumps(data, ensure_ascii=False),
        "text": {"format": {"type": "json_schema", "name": name, "strict": True, "schema": schema}},
    }
    seconds = timeout_seconds()
    async with asyncio.timeout(seconds), httpx.AsyncClient(timeout=seconds) as client:
        response = await client.post(
            RESPONSES_URL, json=payload, headers={"Authorization": f"Bearer {key}"}
        )
        response.raise_for_status()
        return output_text(response.json())
