"""Genera los clips desde los textos de la interfaz. Uso y créditos en frontend/audio/CREDITOS.md."""

import argparse
import io
import json
import subprocess
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig


ROOT = Path(__file__).resolve().parents[1]
CATALOG = """
global.window = global;
require('./frontend/js/config.js');
require('./frontend/js/data/mission.js');
require('./frontend/js/data/guidance.js');
const { mission, guidance } = Paso;
const catalog = {};
function add(key, scenario) {
  const guide = guidance.forStep(key, scenario);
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
    parser.add_argument("modelo", type=Path, help="Ruta local al modelo ONNX con su archivo .onnx.json")
    args = parser.parse_args()
    catalog = json.loads(subprocess.check_output(["node", "-e", CATALOG], cwd=ROOT, encoding="utf-8"))
    voice = PiperVoice.load(args.modelo)
    settings = SynthesisConfig(length_scale=1.10)
    output = ROOT / "frontend" / "audio"
    output.mkdir(exist_ok=True)
    for stem, text in catalog.items():
        wav = io.BytesIO()
        with wave.open(wav, "wb") as stream:
            voice.synthesize_wav(text, stream, syn_config=settings)
        subprocess.run([
            "ffmpeg", "-loglevel", "error", "-y", "-i", "pipe:0", "-codec:a", "libmp3lame",
            "-b:a", "64k", "-af", "loudnorm=I=-18:TP=-1.5:LRA=7", "-ar", "24000",
            "-metadata", "title=" + text, str(output / (stem + ".mp3")),
        ], input=wav.getvalue(), check=True)
        print(stem, flush=True)


if __name__ == "__main__":
    main()
