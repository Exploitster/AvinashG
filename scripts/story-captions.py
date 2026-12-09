"""Checks story mode's captions against the finished film.

    python scripts/story-captions.py check <film.mp4> <film.en.vtt>

The captions themselves are written by film/scripts/timeline.py, from the
same word timeline the film's animation is cued from.

`check` transcribes the finished film around captions spread through it
and reports how far each caption's start is from the moment its first word
is heard. It fails when any is more than 0.3 s out.

Needs faster-whisper, already in the environment render-story-voice.py uses.
"""
import re
import sys

from faster_whisper import WhisperModel, decode_audio

LEAD = 0.05              # show a caption a touch before its first word
_model = None


def model():
    global _model
    if _model is None:
        _model = WhisperModel("small.en", device="cpu", compute_type="int8")
    return _model


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def stamp(t):
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return "%02d:%02d:%06.3f" % (h, m, s)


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
    if len(sys.argv) == 4 and sys.argv[1] == "check":
        check(*sys.argv[2:])
    else:
        raise SystemExit(__doc__)
