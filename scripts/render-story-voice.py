"""Render story mode's narration with Kokoro, an open-source neural voice
(Apache 2.0), entirely on this machine: no paid service, no API key.

Setup, once:
    python3 -m venv .tts && .tts/bin/pip install kokoro-onnx soundfile
    mkdir -p .tts/model && cd .tts/model
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Render (needs ffmpeg):
    node -e '<see AGENTS.md>' > story.json        # the STORY lines, as JSON
    .tts/bin/python scripts/render-story-voice.py story.json .tts/model assets/images/story hm_omega

Then paste the printed STORY_AUDIO_MS line into design/avinash-console.html
so the progress bar matches the recordings. The narrator is hm_omega, an
Indian male voice, reading English with British-style (non-rhotic) phonemes,
which sit closest to Indian English; hm_psi is the other Indian male voice.
Set STORY_LANG=en-us to change the phoneme set.

Each line is spoken beat by beat (sentence, or up to a held "…"), at a pace
set by the line's mood, and the beats are joined with measured silences so
the pauses land where the script puts them. One mp3 per line:
<chapter id>-<line number>.mp3
"""
import json, re, subprocess, sys, os
import numpy as np
from kokoro_onnx import Kokoro

story_json, model_dir, out_dir, voice = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
only = sys.argv[5] if len(sys.argv) > 5 else None
os.makedirs(out_dir, exist_ok=True)
k = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))

# Conversational pace: a first-person story told, not read out, and brisk.
MOOD = {"": 1.2, "hush": 1.08, "punch": 1.14, "lift": 1.24, "warm": 1.14}

# How the names are said where they come from. The captions keep the proper
# spelling; only the voice reads these respellings. Sources: Wikipedia's IPA
# for Gurugram [ɡʊɾʊɡɾaːm], Pune [puɳe], Udaipur [ʊdəjpʊɾ]; AIESEC's own
# "eye-sek"; Convin, the contact-centre QA platform, said "con-vin".
SAY = [
    ("Gurugram", "Guru-graam"), ("Pune", "Poonay"), ("Udaipur", "Ooday-pur"),
    ("Jaipur", "Jaipur"), ("Kasol", "Kasole"), ("Parvati", "Paarvati"),
    ("AIESEC", "Eye-sec"), ("Convin's", "Con-vin's"), ("Convin", "Con-vin"),
    ("Chat360", "Chat three-sixty"), ("Tragenie", "Tra-genie"), ("Yapita", "Yaa-pita"),
    ("Pilani", "Pilaani"), ("RCS", "R C S"), ("Nosh House", "Nosh House"),
]

def say(text):
    for a, b in SAY:
        text = re.sub(r"\b" + re.escape(a) + r"\b", b, text)
    return text
LANG = os.environ.get("STORY_LANG", "en-gb")
GAIN = {"hush": 0.82}

def beats(text):
    parts = re.findall(r"[^.?!…]+(?:[.?!…]+[\"'’”)]*|$)", text)
    out = []
    for i, p in enumerate(parts):
        t = p.strip()
        if not t:
            continue
        words = len(t.split())
        held, asks = t.endswith("…"), t.rstrip("\"'’”)").endswith("?")
        last = i == len(parts) - 1
        pause = 0.16
        if words <= 4: pause = 0.26
        if held: pause = 0.42
        if asks: pause = 0.34
        out.append((t.replace("…", "..."), 0 if last else pause, words <= 4))
    return out

for ch in json.load(open(story_json)):
    for n, line in enumerate(ch["lines"], 1):
        name = f'{ch["id"]}-{n}'
        if only and not name.startswith(only):
            continue
        speed = MOOD.get(line["m"], MOOD[""])
        chunks, sr = [], 24000
        for text, pause, short in beats(say(line["t"])):
            audio, sr = k.create(text, voice=voice, speed=max(0.8, speed - (0.04 if short else 0)), lang=LANG)
            chunks.append(audio)
            if pause:
                chunks.append(np.zeros(int(sr * pause), dtype=np.float32))
        a = np.concatenate(chunks) * GAIN.get(line["m"], 1.0)
        a = np.concatenate([np.zeros(int(sr * 0.08), dtype=np.float32), a, np.zeros(int(sr * 0.12), dtype=np.float32)])
        raw = (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-af", "loudnorm=I=-18:TP=-2:LRA=9", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k",
                        os.path.join(out_dir, name + ".mp3")], input=raw, check=True)
        print(name, f"{len(a)/sr:.1f}s", flush=True)

if not only:
    ms = {}
    for f in sorted(os.listdir(out_dir)):
        if f.endswith(".mp3"):
            d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                os.path.join(out_dir, f)], capture_output=True, text=True).stdout
            ms[f[:-4]] = int(float(d) * 1000)
    print("var STORY_AUDIO_MS = " + json.dumps(ms, separators=(",", ":")) + ";")
