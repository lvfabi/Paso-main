from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from .hints import get_hint
from .schemas import HintResponse
from .scenarios import get_variant
from .schemas import VariantRequest, VariantResponse

app = FastAPI(title="Paso", docs_url=None, redoc_url=None, openapi_url=None)
app.post("/api/hint", response_model=HintResponse)(get_hint)
app.post("/api/variant", response_model=VariantResponse)(get_variant)
FRONTEND = Path(__file__).resolve().parents[1] / "frontend"


@app.get("/", response_class=HTMLResponse)
@app.get("/index.html", response_class=HTMLResponse)
def index():
    html = (FRONTEND / "index.html").read_text(encoding="utf-8")
    return html.replace("<body>", '<body data-connected="true">', 1)


app.mount("/", StaticFiles(directory=FRONTEND, html=True))
