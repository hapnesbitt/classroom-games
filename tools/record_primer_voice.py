#!/usr/bin/env python3
"""Record Primer's voice: one small AAC clip per sentence, read by the Kokoro voice af_heart.

Runs on a Mac (needs afconvert) with kokoro-onnx installed and its model files:
    KOKORO_DIR=~/homelab/kokoro-worker ~/homelab/kokoro-worker/venv/bin/python tools/record_primer_voice.py [es]

With "es" it records the Spanish pages (topics.es.js) with the Kokoro voice ef_dora into primer/voice/es/.

It records only sentences that have no clip yet, deletes clips nothing uses any more, and rewrites
primer/voice/clips.js (the list primer.js checks before playing). Then run python3 tools/build_sw.py.
Kokoro-82M and its voices are Apache-2.0; the clips are made here, nothing is fetched at play time.
"""
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ES = sys.argv[1:] == ["es"]          # other languages: add their Kokoro voice to languages.js and a line here (I18N.md)
OUT = os.path.join(ROOT, "primer", "voice", "es") if ES else os.path.join(ROOT, "primer", "voice")
KOKORO_DIR = os.path.expanduser(os.environ.get("KOKORO_DIR", "~/homelab/kokoro-worker"))
VOICE, LANG, SPEED = ("ef_dora", "es", 0.9) if ES else ("af_heart", "en-us", 0.9)
CLIPS_VAR = "PCLIPS_I18N.es" if ES else "PCLIPS"

# How to say a few words the model reads wrong (text on screen stays as it is).
SAY_AS = {"T. rex": "Te rex"} if ES else {"T. rex": "Tee rex"}


def lines():
    out = subprocess.run(["node", os.path.join(ROOT, "tools", "primer_voice_lines.js")] + (["es"] if ES else []),
                         check=True, capture_output=True, text=True).stdout
    return [json.loads(x) for x in out.splitlines() if x.strip()]


def spoken(text):
    for a, b in SAY_AS.items():
        text = text.replace(a, b)
    return text


def main():
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro

    os.makedirs(OUT, exist_ok=True)
    want = lines()
    keys = {x["key"] for x in want}
    todo = [x for x in want if not os.path.exists(os.path.join(OUT, x["key"] + ".m4a"))]
    print(f"{len(want)} sentences, {len(todo)} to record")
    if todo:
        k = Kokoro(os.path.join(KOKORO_DIR, "models", "kokoro-v1.0.int8.onnx"),
                   os.path.join(KOKORO_DIR, "models", "voices-v1.0.bin"))
        with tempfile.TemporaryDirectory() as tmp:
            for n, x in enumerate(todo, 1):
                samples, rate = k.create(spoken(x["text"]), voice=VOICE, speed=SPEED, lang=LANG)
                # trim the model's leading/trailing near-silence, keep 60 ms each side
                loud = np.nonzero(np.abs(samples) > 0.01)[0]
                if len(loud):
                    pad = int(rate * 0.06)
                    samples = samples[max(0, loud[0] - pad): loud[-1] + pad]
                wav = os.path.join(tmp, "a.wav")
                sf.write(wav, samples, rate, subtype="PCM_16")
                dst = os.path.join(OUT, x["key"] + ".m4a")
                subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "32000", wav, dst], check=True)
                print(f"  {n}/{len(todo)} {x['key']} {x['text']}")
    for f in os.listdir(OUT):
        if f.endswith(".m4a") and f[:-4] not in keys:
            os.remove(os.path.join(OUT, f))
            print("  removed unused", f)
    have = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith(".m4a"))
    with open(os.path.join(OUT, "clips.js"), "w") as fh:
        fh.write(f"// Made by tools/record_primer_voice.py: the sentences that have a recorded clip (voice {VOICE}).\n")
        if "." in CLIPS_VAR:
            fh.write("window.PCLIPS_I18N = window.PCLIPS_I18N || {};\n")
        fh.write(f'window.{CLIPS_VAR} = "' + " ".join(have) + '";\n')
    print(f"clips.js: {len(have)} clips")
    return 0


if __name__ == "__main__":
    sys.exit(main())
