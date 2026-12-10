#!/usr/bin/env python3
"""DRAFT (visual designer, 2026-12-10). One image for a set of creatives with text: crop every size from it.

Only for creatives that carry text (title, button, copy). Images used on their own, with no text,
keep the normal flow and are never cropped by this script.

The master is one square image built with `build-prompt.mjs --for-text` (the subject small, in the
right half and low, open sky on the left and at the top). For each size this script:
  1. takes the subject's box (--subject x,y,w,h, the astronaut whole, measured on the master by eye:
     the agent looks at the master and marks it; ground and planets at the bottom aren't the subject);
  2. crops the biggest window of the size's ratio that keeps the subject whole and leaves the text
     area free: the left half on wide shapes, the top on square, portrait and story;
  3. if the text area is short of sky, extends the sky on that side first (extend-sky.py, no AI):
     the original pixels never change, only plain sky is added;
  4. fails the size if the subject would still sit in the text area or touch the crop edge: then the
     image is wrong for the set. Pick another option or generate again; never cover it with a mask.

  python3 scripts/crop-set.py master.png --subject x,y,w,h --out <folder> [--name slug] [--layout <renders>]

--layout: build the creatives first on plain sky (the same copy), render them with review/render.py,
and pass that folder: the text area of each size is then where its text really ends, plus a gap.

Writes <name>_<WxH>.png per size and crop-set.json (crop boxes, sky added, pass/fail and why).
Exit code 1 when a size fails.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module

_es = import_module("extend-sky")
extend_sky, edge_is_sky = _es.extend, _es.edge_is_sky

# Sizes and where the text goes. Text area: the share of the crop that must stay free of the subject,
# measured from the text side (left on wide shapes, top on tall ones).
SIZES = [
    ("1200x627", 1200, 627, "left", 0.50),   # LinkedIn post
    ("1600x900", 1600, 900, "left", 0.50),   # X / wide
    ("1080x1080", 1080, 1080, "top", 0.40),  # square
    ("1080x1350", 1080, 1350, "top", 0.36),  # portrait
    ("1080x1920", 1080, 1920, "top", 0.32),  # story
]
EDGE = 0.02  # the subject keeps at least 2% of the crop away from every edge


def window(W, H, r, s, side, frac):
    """Biggest crop of ratio r inside W x H, placed for the text side. Returns (x, y, w, h)."""
    w = min(W, H * r)
    h = w / r
    x0, y0, x1, y1 = s
    if side == "left":
        # Subject as far right as the image allows, vertically centered on the subject.
        x = min(max(0, x1 + EDGE * w - w), W - w)
        x = max(0, W - w) if x1 + EDGE * w <= W else x
        y = min(max(0, (y0 + y1) / 2 - h / 2), H - h)
    else:
        # Subject centered across, as low as the image allows, so the sky above is as tall as possible.
        x = min(max(0, (x0 + x1) / 2 - w / 2), W - w)
        y = min(max(0, y1 + EDGE * h - h), H - h)
    return x, y, w, h


def check(s, box, side, frac):
    x0, y0, x1, y1 = s
    x, y, w, h = box
    if x0 < x + EDGE * w or x1 > x + w - EDGE * w or y0 < y + EDGE * h or y1 > y + h - EDGE * h:
        return "the subject touches the crop edge"
    if side == "left" and x0 - x < frac * w:
        return f"the subject starts at {100 * (x0 - x) / w:.0f}% of the width; the text needs the left {100 * frac:.0f}%"
    if side == "top" and y0 - y < frac * h:
        return f"the subject starts at {100 * (y0 - y) / h:.0f}% of the height; the text needs the top {100 * frac:.0f}%"
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("master")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", default="set")
    ap.add_argument("--subject", required=True, help="x,y,w,h of the subject (the astronaut, whole) in the master, in pixels")
    ap.add_argument("--layout", help="folder of review/render.py JSONs of the creatives, built first on plain sky: the text area per size is then measured from where the text really ends, plus a gap")
    ap.add_argument("--max-extend", type=float, default=0.5, help="most sky to add, as a share of the master's side")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    master = Image.open(a.master).convert("RGB")
    W, H = master.size
    x, y, w, h = map(int, a.subject.split(","))
    subj = (x, y, x + w, y + h)
    measured = {}
    if a.layout:
        import glob
        for f in glob.glob(os.path.join(a.layout, "**", "*.json"), recursive=True):
            try:
                d = json.load(open(f))
                c = d["canvas"]
            except Exception:
                continue
            boxes = [e["rect"] for k in ("texts", "buttons", "logos", "icons") for e in d.get(k, [])]
            if not boxes:
                continue
            gap = 0.04  # about one section gap between the text and the subject
            if c["w"] > c["h"] * 1.3:  # wide: text on the left
                measured[f'{c["w"]}x{c["h"]}'] = min(0.9, max(b["x"] + b["w"] for b in boxes) / c["w"] + gap)
            else:
                measured[f'{c["w"]}x{c["h"]}'] = min(0.9, max(b["y"] + b["h"] for b in boxes) / c["h"] + gap)
    report = {"master": os.path.basename(a.master), "size": [W, H], "subject": subj, "sizes": []}
    failed = False
    for label, tw, th, side, frac in SIZES:
        frac = measured.get(label, frac)
        r = tw / th
        img, s, added = master, subj, 0
        box = window(W, H, r, s, side, frac)
        why = check(s, box, side, frac)
        if why:
            # Short of room: add plain sky on the text side (and on both sides across for tall shapes,
            # so the window can grow), never touching the original pixels.
            need = ["left"] if side == "left" else ["top", "left", "right"]
            if not all(edge_is_sky(master, e) for e in need):
                why += "; the edge to extend isn't plain sky (a flare, planet or the subject reaches it), so sky can't be added there"
            limit = 0 if "plain sky" in why else int(a.max_extend * max(W, H))
            step = max(16, limit // 16)
            for px in range(step, limit + 1, step):
                if side == "left":
                    img2, s2 = extend_sky(master, "left", px), (s[0] + px, s[1], s[2] + px, s[3])
                else:
                    side_px = max(0, round(((H + px) * r - W) / 2))
                    img2 = extend_sky(extend_sky(extend_sky(master, "top", px), "left", side_px), "right", side_px)
                    s2 = (s[0] + side_px, s[1] + px, s[2] + side_px, s[3] + px)
                b2 = window(*img2.size, r, s2, side, frac)
                if not check(s2, b2, side, frac):
                    img, s, box, added, why = img2, s2, b2, px, None
                    break
        if not why and box[2] < 0.9 * tw:
            why = f"the crop is {round(box[2])} px wide for a {tw} px size: the master is too small, so it would be upscaled"
        entry = {"size": label, "text_side": side, "text_area": round(frac, 3), "crop": [round(v) for v in box], "sky_added_px": added, "pass": why is None}
        if why:
            entry["why"] = why
            failed = True
        else:
            x, y, w, h = box
            out = img.crop((round(x), round(y), round(x + w), round(y + h))).resize((tw, th), Image.LANCZOS)
            out.save(os.path.join(a.out, f"{a.name}_{label}.png"))
        report["sizes"].append(entry)
        print(f"{label:>10}  {'pass' if not why else 'FAIL'}  crop {[round(v) for v in box]}" + (f"  sky +{added}px {side}" if added else "") + (f"  ({why})" if why else ""))
    json.dump(report, open(os.path.join(a.out, "crop-set.json"), "w"), indent=2)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
