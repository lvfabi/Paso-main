"""Genera los clips desde los textos de la interfaz. Uso y créditos en frontend/audio/CREDITOS.md."""

import argparse
import mimetypes
import shutil
import tempfile
import json
import subprocess
from urllib.parse import urlsplit
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
CATALOG = """
global.window = global;
require('./frontend/js/config.js');
require('./frontend/js/data/household.js');
require('./frontend/js/data/mission.js');
require('./frontend/js/data/guidance.js');
const { mission, guidance } = Paso;
const catalog = { "bienvenida-indicacion": guidance.greeting };
// Hogar utiliza indicaciones dinámicas del pago, sin los antiguos campos.
for (const id of ["certificados"]) {
  const scenario = mission.setup(1, null, id);
  for (const field of Object.keys(scenario.expected)) {
    catalog["campo-" + field + "-indicacion"] = guidance.fieldDirection(mission.fieldLabel(scenario, field));
  }
}
for (const [key, guide] of Object.entries(guidance.resultGuides)) {
  catalog["cierre-" + key + "-indicacion"] = guide.direction;
  guide.hints.forEach((hint, index) => { catalog["cierre-" + key + "-" + (index + 1)] = hint; });
}
function add(key, scenario) {
  const guide = guidance.forStep(key, scenario);
  catalog[guide.audioGroup + '-indicacion'] = guide.direction;
  catalog[guide.audioGroup + '-explicacion'] = guide.explanation;
  guide.hints.forEach((hint, index) => { catalog[guide.audioGroup + '-' + (index + 1)] = hint; });
}
for (const [index] of mission.levels.entries()) {
  const scenario = mission.setup(index + 1);
  for (const step of scenario.steps) add(step.id, scenario);
  add('ficha', scenario);
}
for (const key of Object.keys(mission.challenges)) add(key);
process.stdout.write(JSON.stringify(catalog));
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("demo", type=Path, help="Carpeta demo de sanoTTS-es-cl")
    parser.add_argument("--grupo", help="Regenerar solo las pistas y explicación de este grupo")
    args = parser.parse_args()
    demo = args.demo.resolve()
    catalog = json.loads(subprocess.check_output(["node", "-e", CATALOG], cwd=ROOT, encoding="utf-8"))
    if args.grupo:
        catalog = {stem: text for stem, text in catalog.items() if stem.startswith(args.grupo + "-")}
        if not catalog:
            parser.error("Grupo de audio desconocido")
    with sync_playwright() as driver, tempfile.TemporaryDirectory() as temp:
        browser = driver.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        def asset(route):
            path = (demo / (urlsplit(route.request.url).path.lstrip("/") or "index.html")).resolve()
            if path.is_relative_to(demo) and path.is_file():
                route.fulfill(path=str(path), content_type=mimetypes.guess_type(path.name)[0] or "application/octet-stream")
            else:
                route.abort()
        page.route("**/*", asset)
        page.goto("http://voz.test/")
        page.locator("#voice").select_option("copihue")
        for stem, text in catalog.items():
            page.locator("#text").fill(text)
            page.locator("#download").evaluate("el => el.disabled = true")
            page.locator("#speak").click()
            with page.expect_download() as result:
                page.locator("#download").click()
            wav = Path(temp) / "voz.wav"
            result.value.save_as(wav)
            target = ROOT / "frontend" / "audio" / (stem + ".mp3")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav),
                            "-codec:a", "libmp3lame", "-b:a", "80k", "-af", "loudnorm=I=-18:TP=-1.5:LRA=7",
                            "-ar", "24000", "-metadata", "title=" + text, str(target)], check=True)
            print(stem, flush=True)
        browser.close()


if __name__ == "__main__":
    main()
