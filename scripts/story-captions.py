"""Captions for story mode's film, timed from the recordings themselves.

    python scripts/story-captions.py write <timeline.json> <story-dir> <out.vtt>
    python scripts/story-captions.py check <film.mp4> <film.en.vtt>

`write` is run by scripts/render-story-film.cjs. The timeline says when each
line's recording starts in the film. Whisper transcribes each recording with
word timestamps, the script's own words are matched against Whisper's, and
each caption starts on the word it opens with. Caption text is always the
script's wording, never Whisper's. A caption is one sentence, or part of a
long one, and at most two lines.

`check` transcribes the finished film around captions spread through it
and reports how far each caption's start is from the moment its first word
is heard. It fails when any is more than 0.3 s out.

Needs faster-whisper, already in the environment render-story-voice.py uses.
"""
import difflib
import json
import re
import sys

from faster_whisper import WhisperModel, decode_audio

LINE_CHARS = 42          # one caption line
CUE_CHARS = 2 * LINE_CHARS
LEAD = 0.05              # show a caption a touch before its first word
_model = None


def model():
    global _model
    if _model is None:
        _model = WhisperModel("small.en", device="cpu", compute_type="int8")
    return _model


def words_of(audio):
    segs, _ = model().transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if w.word.strip()]


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def sentences(text):
    parts = re.findall(r"[^.?!…]+(?:[.?!…]+[\"'’”)]*|$)", text)
    return [p.strip() for p in parts if p.strip()]


def split_long(s):
    """Split a sentence longer than two caption lines at the clause break
    nearest its middle, or failing that at the middle word."""
    if len(s) <= CUE_CHARS:
        return [s]
    mid = len(s) / 2
    breaks = [m.end() for m in re.finditer(r"[,;:—–] ", s)]
    if breaks:
        at = min(breaks, key=lambda b: abs(b - mid))
    else:
        spaces = [m.start() for m in re.finditer(" ", s)]
        at = min(spaces, key=lambda b: abs(b - mid)) + 1
    return split_long(s[:at].strip()) + split_long(s[at:].strip())


def wrap(s):
    if len(s) <= LINE_CHARS:
        return s
    spaces = [m.start() for m in re.finditer(" ", s)]
    at = min(spaces, key=lambda b: abs(b - len(s) / 2))
    return s[:at] + "\n" + s[at + 1:]


def align(script_words, heard):
    """For each script word, the index of the heard word it matches; words
    Whisper missed or misheard are placed between their matched neighbours."""
    a = [norm(w) for w in script_words]
    b = [norm(w[0]) for w in heard]
    found = {}
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            found[blk.a + k] = blk.b + k
    out = []
    for i in range(len(a)):
        if i in found:
            out.append(found[i])
            continue
        lo = max((k for k in found if k < i), default=None)
        hi = min((k for k in found if k > i), default=None)
        if lo is None and hi is None:
            out.append(round(i * len(b) / max(1, len(a))))
        elif lo is None:
            out.append(max(0, found[hi] - (hi - i)))
        elif hi is None:
            out.append(min(len(b) - 1, found[lo] + (i - lo)))
        else:
            out.append(round(found[lo] + (found[hi] - found[lo]) * (i - lo) / (hi - lo)))
    return [min(max(0, x), len(b) - 1) for x in out]


def stamp(t):
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return "%02d:%02d:%06.3f" % (h, m, s)


def write(timeline_path, story_dir, out):
    timeline = json.load(open(timeline_path))
    cues = []
    for line in timeline["lines"]:
        heard = words_of(f"{story_dir}/{line['id']}.mp3")
        if not heard:
            raise SystemExit(f"Whisper heard nothing in {line['id']}.mp3")
        chunks = [c for s in sentences(line["text"]) for c in split_long(s)]
        script_words = [w for c in chunks for w in c.split()]
        where = align(script_words, heard)
        at, base = 0, line["ms"] / 1000
        for c in chunks:
            n = len(c.split())
            first, last = where[at], where[at + n - 1]
            cues.append({"start": base + heard[first][1] - LEAD, "end": base + heard[last][2] + 0.35, "text": c})
            at += n
    for i, c in enumerate(cues):
        nxt = cues[i + 1]["start"] if i + 1 < len(cues) else None
        # hold a caption through a short breath rather than flashing empty
        if nxt is not None:
            c["end"] = nxt if nxt - c["end"] < 0.6 else min(c["end"], nxt)
        c["end"] = max(c["end"], c["start"] + 0.8)
        if nxt is not None:
            c["end"] = min(c["end"], nxt)
    with open(out, "w") as f:
        f.write("WEBVTT\n\n")
        for i, c in enumerate(cues, 1):
            f.write(f"{i}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{wrap(c['text'])}\n\n")
    print(f"wrote {out}: {len(cues)} captions")


def read_vtt(path):
    cues = []
    for block in open(path).read().split("\n\n")[1:]:
        rows = block.strip().split("\n")
        if len(rows) < 3:
            continue
        a, b = rows[1].split(" --> ")
        sec = lambda x: sum(float(p) * 60 ** i for i, p in enumerate(reversed(x.split(":"))))
        cues.append({"start": sec(a), "end": sec(b), "text": " ".join(rows[2:])})
    return cues


def check(film, vtt, samples=16):
    cues = read_vtt(vtt)
    # Each sampled caption is checked against a short window of the film
    # around it: Whisper's word times drift over a long recording, so one
    # pass over the whole film misplaces words by up to half a second.
    audio = decode_audio(film, sampling_rate=16000)
    picks = sorted({round(i * (len(cues) - 1) / (samples - 1)) for i in range(samples)})
    worst, measured = 0.0, 0
    for c in (cues[i] for i in picks):
        t0 = max(0.0, c["start"] - 4)
        segs, _ = model().transcribe(audio[int(t0 * 16000):int((c["start"] + 6) * 16000)],
                                     word_timestamps=True, beam_size=5, vad_filter=False)
        heard = [(w.word.strip(), t0 + w.start) for s in segs for w in s.words if w.word.strip()]
        said = [norm(w[0]) for w in heard]
        # match the caption's first two words, so a common word like "it"
        # is not found in the sentence before
        lead = [norm(w) for w in c["text"].split()[:2]]
        near = [i for i in range(len(heard))
                if said[i:i + len(lead)] == lead and abs(heard[i][1] - c["start"]) < 3]
        if not near:
            print(f"  {stamp(c['start'])}  '{c['text'][:40]}': not heard as written, skipped")
            continue
        w = heard[min(near, key=lambda i: abs(heard[i][1] - c["start"]))]
        delta = c["start"] + LEAD - w[1]
        worst, measured = max(worst, abs(delta)), measured + 1
        print(f"  {stamp(c['start'])}  {delta:+.2f} s  '{c['text'][:48]}'")
    print(f"worst offset {worst:.2f} s over {measured} measured captions")
    if measured < 5:
        raise SystemExit("too few captions could be measured")
    if worst > 0.3:
        raise SystemExit("captions are out of sync")


if __name__ == "__main__":
    if len(sys.argv) == 5 and sys.argv[1] == "write":
        write(*sys.argv[2:])
    elif len(sys.argv) == 4 and sys.argv[1] == "check":
        check(*sys.argv[2:])
    else:
        raise SystemExit(__doc__)
