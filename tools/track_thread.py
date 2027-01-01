#!/usr/bin/env python3
"""Measure the red thread in the header videos named under "threads" in mods_config.json.

Run this again when one of those headers or its tile "focus" changes:  python3 tools/track_thread.py
It writes tools/media/threads.json: the height of the thread at the left and right edge of the square picture,
20 times a second, so thread.js can carry the same thread from one card to the next. Needs ffmpeg and numpy."""
import hashlib, json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 20


def frames(path, extra=()):
    size = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", path],
                          capture_output=True, text=True, check=True).stdout.strip().split(",")
    w, h = int(size[0]), int(size[1])
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, *extra, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(float)


def height_at(v, x):
    """Height (0 to 1) of the reddest thin line in the picture column x, for every frame."""
    col = v[:, :, x - 1:x + 2].mean(2)
    red = np.clip(col[..., 0] - 1.3 * np.maximum(col[..., 1], col[..., 2]), 0, None)
    out = []
    for r in red:
        a = int(r.argmax()); lo, hi = max(0, a - 7), a + 8
        part = np.where(r[lo:hi] > r[a] * .35, r[lo:hi], 0)
        out.append((part * np.arange(lo, lo + len(part))).sum() / part.sum() + .5 if r[a] > 110 else np.nan)
    return np.array(out) / v.shape[1]


def measure(v, focus, skip=None):
    h, w = v.shape[1:3]
    x0, d = (w - h) * focus, .03
    res = {}
    for side, x, inward in (("L", x0 + 2, 1), ("R", x0 + h - 3, -1)):
        y, y2 = height_at(v, round(x)), height_at(v, round(x + inward * d * h))
        t = np.arange(len(y)) / FPS
        ok = ~np.isnan(y) & ~np.isnan(y2)
        if skip and len(y) > 1:
            ok &= (t > skip[0]) & (t < len(y) / FPS - .15)
        def fill(a):
            return np.interp(t, t[ok], a[ok], period=len(y) / FPS)
        y, slope = fill(y), fill((y2 - y) / (inward * d))
        if len(y) > 5:  # one wrong row in a busy frame must not make the thread twitch
            pad = np.pad(slope, 2, mode="wrap"); slope = np.median([pad[i:len(pad) - 4 + i] for i in range(5)], axis=0)
        res[side] = [[round(a * 1000) for a in y], [round(a * 100) for a in slope]]
    return res


def main():
    cfg = json.load(open(os.path.join(HERE, "mods_config.json"), encoding="utf-8"))
    mods, out = {m["id"]: m for m in cfg["mods"]}, {}
    for link in cfg.get("threads", []):
        for mid in (link["from"], link["to"]):
            sp, focus = mods[mid]["special"], mods[mid]["tile"]["focus"]
            video = os.path.join(HERE, "media", sp["headerVideo"])
            knot = link.get("knot") if (link.get("knot") or {}).get("mod") == mid else None
            share = float(focus.split("%")[0]) / 100
            data = measure(frames(video, ("-vf", f"fps={FPS}")), share, [knot["to"] + .2] if knot else None)
            data["poster"] = {k: [a[0][0], a[1][0]] for k, a in measure(frames(os.path.join(HERE, "media", sp["headerPoster"])), share).items()}
            out[mid] = {"video": hashlib.sha256(open(video, "rb").read()).hexdigest()[:16], "focus": focus, "fps": FPS, **data}
            print(mid, "left", min(data["L"][0]), "to", max(data["L"][0]), "| right", min(data["R"][0]), "to", max(data["R"][0]),
                  "| biggest step", max(int(np.abs(np.diff(data[s][0])).max()) for s in "LR"))
    with open(os.path.join(HERE, "media", "threads.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))


if __name__ == "__main__":
    sys.exit(main())
