import json

import httpx

from . import provider
from .schemas import HintRequest, HintResponse


LABELS = {"horarios": "Horarios de atención", "consultas": "Consultas", "inscripcion": "Certificado de inscripción",
          "inicio": "Aparecen los servicios", "formulario": "Está abierto el formulario", "certificados": "Certificados", "confirmar": "Confirmar y enviar",
          "confirmacion": "Hay una confirmación y un número", "participacion": "Certificado de participación",
          "asistencia": "Certificado de asistencia"}


def guidance(request):
    value, expected = request.user_input, request.expected_value
    if expected is None:
        return "Revise qué recibirá y pulse «Iniciar solicitud».", "Está consultando la ficha del servicio."
    if not request.field:
        target = LABELS[expected]
        if value == expected:
            return f"La opción «{target}» coincide con el objetivo.", "La opción coincide."
        reason = f"Eligió «{LABELS[value]}» y el objetivo pide «{target}»." if value else "La tarea tiene una opción prevista."
        return f"Busque «{target}» y seleccione esa opción.", reason
    if value == expected:
        return "El dato coincide con la ficha. Puede continuar.", "El dato coincide."
    if value and value.strip() == expected:
        return "Hay un espacio sobrante al principio o al final. Bórrelo y vuelva a intentar.", "Hay un espacio sobrante."
    if value and len(value) > len(expected) and value.replace(" ", "") == expected.replace(" ", ""):
        return f"Hay un espacio de más en el texto. Bórrelo para que quede así: «{expected}».", "Hay un espacio de más."
    if request.field == "correo" and value == expected.replace(".com", "com"):
        return "Falta el punto antes de «com».", "Revise el final del correo."
    if request.field == "correo" and value == expected.replace("@", ""):
        return "Falta el símbolo «@» en el correo.", "Revise el correo de la ficha."
    if "-" in expected and value == expected.replace("-", ""):
        return f"Falta el guion «-» entre las letras y los números. Debe quedar así: «{expected}».", "Falta el guion."
    if value:
        area = "las letras y los números del final" if request.field == "documento" else "el dato"
        return f"Compare {area} con su ficha. Debe quedar «{expected}».", "El dato difiere de la ficha."
    return f"Copie «{expected}» de la ficha y pulse «Pegar» junto al campo.", "El campo está vacío o aún no se ha comprobado."


async def get_hint(request: HintRequest) -> HintResponse:
    message, reason = guidance(request)
    if request.hints_used == 1:
        message = ("Mire el correo de la ficha, especialmente el punto antes de «com»." if request.field == "correo"
                   else "Busque el valor de referencia junto al campo." if request.field
                   else {"ficha": "Busque el apartado que explica qué recibirá.", "revision": "Mire el resumen de los datos antes de confirmar.",
                         "resultado": "Mire el estado y el folio en su comprobante."}.get(request.step_id, "Lea los nombres de las opciones y el objetivo de este paso."))
    elif request.hints_used >= 3:
        if request.field:
            message = f"El campo debe quedar así: «{request.expected_value}»."
        else:
            message = f"Pulse «{LABELS.get(request.expected_value, 'Iniciar solicitud')}»."
    allowed = [message, "Vamos paso a paso: " + message[0].lower() + message[1:]]
    allowed = [option for option in allowed if option != request.previous_hint]
    message = allowed[0]
    schema = {"type": "object", "properties": {"message": {"type": "string", "enum": allowed}},
              "required": ["message"], "additionalProperties": False}
    try:
        raw = await provider.request_json(
            "Es Clara, guía paciente para personas mayores en Chile. Compare user_input con expected_value. "
            "Elija la indicación literal aprobada más adecuada a las señales. Use hasta dos frases, sin jerga "
            "ni trámites inventados. El tiempo no mide capacidad.",
            {"intento": request.model_dump(exclude={"previous_hint"}), "opciones": allowed}, "paso_hint", schema)
        result = json.loads(raw)
        if not isinstance(result, dict) or result.get("message") not in allowed:
            raise ValueError("Pista fuera del catálogo")
        return HintResponse(message=result["message"], reason=reason, origin="ai")
    except (httpx.HTTPError, TimeoutError, ValueError, KeyError, TypeError, AttributeError):
        return HintResponse(message=message, reason=reason, origin="reviewed_fallback")
