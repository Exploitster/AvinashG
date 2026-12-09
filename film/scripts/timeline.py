"""Lay the story's narration on one clock, word by word.

Every animation in the film and every caption hangs off this file, so a
number lands on screen as it is spoken and the captions follow the voice.

    <python with faster-whisper> film/scripts/timeline.py story.json assets/images/story

story.json is the STORY array exported from design/avinash-console.html with
its chapter titles (see film/README.md). Writes film/src/timeline.json and assets/images/story/film.en.vtt.

Whisper is given each line's own text as a prompt, so it spells the words the
way the script does; its word times are then matched back onto the script's
words, and any word it missed takes its share of the gap between neighbours.
"""
import json, os, re, subprocess, sys, difflib
from faster_whisper import WhisperModel

story_json, audio_dir = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
out_json = os.path.join(here, "..", "src", "timeline.json")
out_vtt = os.path.join(audio_dir, "film.en.vtt")

LEAD = 1.0        # silence before the first line
LINE_GAP = 0.35   # between lines of a chapter
CHAPTER_GAP = 1.2 # between chapters, while the next scene arrives
TAIL = 3.0        # after the last line
LEAD_IN = 0.05    # a caption shows a touch before its first word
# A beat of picture after a line, where the action it describes needs room
# to play out on screen: the train leaving, the truck pulling away.
HOLD = {"open-1": 0.6, "open-2": 0.4, "fest-2": 0.5, "cordelia-4": 0.6, "chat360-4": 0.5, "chat360-6": 0.5,
        "nosh-5": 0.5, "beyond-1": 1.0, "beyond-2": 2.4, "beyond-3": 2.6, "beyond-4": 0.8, "close-3": 0.4}

model = WhisperModel("small.en", device="cpu", compute_type="int8")


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower().replace("’", "'"))


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def align(text, path):
    """Script words with start and end times, relative to the line's audio."""
    script = text.split()
    segs, _ = model.transcribe(path, word_timestamps=True, initial_prompt=text, language="en")
    heard = [w for s in segs for w in s.words]
    a = [norm(w) for w in script]
    b = [norm(w.word) for w in heard]
    t = [None] * len(script)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            w = heard[blk.b + k]
            t[blk.a + k] = (w.start, w.end)
    # words Whisper did not hear the same way share the gap they sit in
    dur = duration(path)
    i = 0
    while i < len(script):
        if t[i] is not None:
            i += 1
            continue
        j = i
        while j < len(script) and t[j] is None:
            j += 1
        lo = t[i - 1][1] if i > 0 else 0.05
        hi = t[j][0] if j < len(script) else dur - 0.05
        hi = max(hi, lo + 0.05)
        weights = [max(2, len(script[k])) for k in range(i, j)]
        total, acc = sum(weights), lo
        for k in range(i, j):
            step = (hi - lo) * weights[k - i] / total
            t[k] = (acc, acc + step)
            acc += step
        i = j
    return [{"w": w, "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(script, t)], dur


def cues(words, base):
    """Split a line into captions of at most two short rows, at natural breaks."""
    out, cur = [], []
    for k, w in enumerate(words):
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        end_sentence = re.search(r"[.?!:]$", w["w"]) is not None
        end_clause = w["w"].endswith(",")
        last = k == len(words) - 1
        if last or (end_sentence and len(text) > 18) or (end_clause and len(text) > 46) or len(text) > 74:
            out.append(cur)
            cur = []
    res = []
    for c in out:
        text = " ".join(x["w"] for x in c)
        if len(text) > 42:  # two rows, broken near the middle at a space
            mid = len(text) // 2
            cut = min((m.start() for m in re.finditer(" ", text)), key=lambda p: abs(p - mid))
            text = text[:cut] + "\n" + text[cut + 1:]
        res.append({"s": base + c[0]["s"] - LEAD_IN, "e": base + c[-1]["e"], "text": text})
    return res


story = json.load(open(story_json))
clock, chapters, captions = LEAD, [], []
for ci, ch in enumerate(story):
    if ci:
        clock += CHAPTER_GAP
    start = clock
    lines = []
    for n, line in enumerate(ch["lines"], 1):
        if n > 1:
            clock += LINE_GAP
        name = f'{ch["id"]}-{n}'
        path = os.path.join(audio_dir, name + ".mp3")
        words, dur = align(line["t"], path)
        lines.append({"id": name, "text": line["t"], "start": round(clock, 3), "dur": round(dur, 3), "words": words})
        captions += cues(words, clock)
        print(f"{name:12s} {clock:7.2f}s  {dur:5.2f}s", flush=True)
        clock += dur + HOLD.get(name, 0)
    chapters.append({k: ch.get(k, "") for k in ("id", "title", "head", "sub", "org", "when")} |
                    {"start": round(start, 3), "end": round(clock, 3), "lines": lines})
total = round(clock + TAIL, 3)
json.dump({"fps": 30, "total": total, "chapters": chapters}, open(out_json, "w"), indent=1, ensure_ascii=False)

# each caption stays up until the next one starts, if that is soon
for i, c in enumerate(captions):
    nxt = captions[i + 1]["s"] if i + 1 < len(captions) else total
    c["e"] = min(max(c["e"] + 0.25, c["s"] + 0.8), nxt - 0.02) if nxt - c["e"] < 0.9 else c["e"] + 0.25


def stamp(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


with open(out_vtt, "w") as f:
    f.write("WEBVTT\n\n")
    for i, c in enumerate(captions, 1):
        f.write(f"{i}\n{stamp(c['s'])} --> {stamp(c['e'])}\n{c['text']}\n\n")
print(f"total {total:.2f}s, {len(captions)} captions")
