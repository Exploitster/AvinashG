"""Render story mode's narration with Chatterbox, Resemble AI's open-source
neural voice (MIT licence), entirely on this machine: no paid service, no
API key. Chatterbox carries emotion and natural pacing, so each line is
spoken in one breath, the way a person tells a story, not beat by beat.

Setup, once (Python 3.11; ffmpeg on the PATH):
    uv venv -p 3.11 .tts && uv pip install -p .tts "chatterbox-tts==0.1.7" "setuptools<81" faster-whisper

Render:
    node -e '<see AGENTS.md>' > story.json        # the STORY lines, as JSON
    .tts/bin/python scripts/render-story-voice.py story.json assets/images/story [line-prefix]

The model downloads from Hugging Face on first run. Every line is checked
by ear, in a sense: Whisper transcribes the take, and a take that drifts
from the script is thrown away and recorded again with another seed. Then
paste the printed STORY_AUDIO_MS line into design/avinash-console.html so
the progress bar matches the recordings. One mp3 per line:
<chapter id>-<line number>.mp3
"""
import json, re, subprocess, sys, os, difflib
import numpy as np
import torch
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

story_json, out_dir = sys.argv[1], sys.argv[2]
only = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(out_dir, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
tts = ChatterboxTTS.from_pretrained(device="cpu")
ear = WhisperModel("small.en", device="cpu", compute_type="int8")

# How much feeling each mood gets. Higher exaggeration is more animated;
# a lower cfg_weight lets the voice keep a natural, quicker rhythm.
MOOD = {"": 0.55, "hush": 0.42, "punch": 0.7, "lift": 0.75, "warm": 0.55}
CFG = 0.4
TEMPO = 1.06       # a touch brisker than the model's own pace
GAP = 0.28         # no silence inside a line is held longer than this

# How the names are said where they come from. The captions keep the proper
# spelling; only the voice reads these respellings. Sources: Wikipedia's IPA
# for Gurugram [ɡʊɾʊɡɾaːm], Pune [puɳe], Udaipur [ʊdəjpʊɾ]; AIESEC's own
# "eye-sek"; Convin, the contact-centre QA platform, said "con-vin".
SAY = [
    ("Gurugram", "Guru-graam"), ("Pune", "Poonay"), ("Udaipur", "Ooday-pur"),
    ("Kasol", "Kasole"), ("Parvati", "Paarvati"),
    ("AIESEC", "Eye-sec"), ("Convin's", "Con-vin's"), ("Convin", "Con-vin"),
    ("Chat360", "Chat three-sixty"), ("Tragenie", "Tra-genie"), ("Yapita", "Yaa-pita"),
    ("Pilani", "Pilaani"), ("RCS", "R C S"),
]

def say(text):
    for a, b in SAY:
        text = re.sub(r"\b" + re.escape(a) + r"\b", b, text)
    return text.replace("…", "...")

def words(t):
    return re.sub(r"[^a-z0-9 ]", " ", t.lower().replace("-", " ")).split()

def tighten(a, sr):
    """Trim the ends and shorten any pause longer than GAP."""
    frame = int(sr * 0.02)
    n = len(a) // frame
    loud = np.sqrt((a[: n * frame].reshape(n, frame) ** 2).mean(1)) > 0.012
    if not loud.any():
        return a
    first, last = np.argmax(loud), n - np.argmax(loud[::-1])
    keep, run, limit = [], 0, int(GAP / 0.02)
    for i in range(first, last):
        run = 0 if loud[i] else run + 1
        if run <= limit:
            keep.append(a[i * frame:(i + 1) * frame])
    return np.concatenate(keep)

def take(text, mood, seed):
    torch.manual_seed(seed)
    w = tts.generate(text, exaggeration=MOOD.get(mood, MOOD[""]), cfg_weight=CFG)
    return w.squeeze(0).numpy().astype(np.float32)

for ch in json.load(open(story_json)):
    for n, line in enumerate(ch["lines"], 1):
        name = f'{ch["id"]}-{n}'
        if only and not name.startswith(only):
            continue
        text, sr, best = say(line["t"]), tts.sr, None
        for seed in (7, 11, 23, 42):
            a = tighten(take(text, line["m"], seed), sr)
            tmp = os.path.join(out_dir, ".take.wav")
            raw = (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", tmp], input=raw, check=True)
            heard = " ".join(s.text for s in ear.transcribe(tmp)[0])
            score = difflib.SequenceMatcher(None, words(line["t"]), words(heard)).ratio()
            if best is None or score > best[0]:
                best = (score, raw, heard)
            if score >= 0.9:
                break
        score, raw, heard = best
        os.remove(tmp)
        pad = int(sr * 0.06) * 2
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-af", f"adelay=60,apad=pad_len={pad},atempo={TEMPO},loudnorm=I=-18:TP=-2:LRA=9",
                        "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "64k",
                        os.path.join(out_dir, name + ".mp3")], input=raw, check=True)
        print(f"{name}  match {score:.2f}  heard: {heard.strip()}", flush=True)

if not only:
    ms = {}
    for f in sorted(os.listdir(out_dir)):
        if f.endswith(".mp3"):
            d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                os.path.join(out_dir, f)], capture_output=True, text=True).stdout
            ms[f[:-4]] = int(float(d) * 1000)
    print("var STORY_AUDIO_MS = " + json.dumps(ms, separators=(",", ":")) + ";")
