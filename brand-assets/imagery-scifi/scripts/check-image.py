#!/usr/bin/env python3
"""Automatic half of the Sci-Fi review (review.md): what can be measured.

    python3 scripts/check-image.py <image.png> --color indigo|amaranth|teal [--json]

Checks
  color   Only the chosen color's flare, plus the small red lights. Off-band saturated
          pixels above `review.auto.off_band_fail` fail, above `off_band_warn` warn.
  dark    Dark navy base: median brightness at most `review.auto.max_median_luma`.
  text    Readable words or numbers found by Tesseract OCR fail the image. OCR misses small
          screen text, so a clean OCR result is never a pass: Claude checks text by eye.

Exit code 0 when everything passes, 1 when anything fails. The visual half (same
character, pose and anatomy, on topic, not jester, clean with at most three layers,
no restyling) is Claude's: see review.md.
Needs Pillow and numpy; Tesseract for the text check (brew install tesseract on a Mac,
apt install tesseract-ocr on Linux).
"""
import argparse, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CONFIG = json.loads((ROOT / "scifi.config.json").read_text())
AUTO = CONFIG["review"]["auto"]


def in_bands(h, bands):
    m = np.zeros(h.shape, bool)
    for a, b in bands:
        m |= (h >= a) & (h < b) if a < b else (h >= a) | (h < b)
    return m


def check_color(img, color):
    small = img.copy(); small.thumbnail((800, 800))
    hsv = np.asarray(small.convert("HSV")).astype(float) / 255
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    sat = (s > AUTO["saturation_min"]) & (v > AUTO["value_min"])
    hs = h[sat]
    if hs.size == 0:
        return {"check": "color", "result": "pass", "detail": "no saturated color at all"}
    allowed = in_bands(hs, AUTO["hue_bands"][color] + AUTO["hue_bands"]["red_lights"])
    off = 1 - allowed.mean()
    # Name the stray colors, for the note.
    names = {"red/orange": [(20, 50)], "yellow": [(50, 75)], "green": [(75, 150)], "teal": [(150, 200)],
             "blue/indigo": [(200, 285)], "magenta/amaranth": [(285, 345)]}
    rest = hs[~allowed]
    stray = {n: round(float(in_bands(rest, b).mean() * off * 100), 1) for n, b in names.items()} if rest.size else {}
    stray = {n: p for n, p in stray.items() if p >= 0.5}
    result = "fail" if off > AUTO["off_band_fail"] else "warn" if off > AUTO["off_band_warn"] else "pass"
    return {"check": "color", "result": result,
            "detail": f"{off*100:.1f}% of the colored pixels are outside {color} and the red lights" + (f" ({', '.join(f'{k} {v}%' for k, v in stray.items())})" if stray else "")}


def check_dark(img):
    luma = np.asarray(img.convert("L"), float) / 255
    med = float(np.median(luma))
    ok = med <= AUTO["max_median_luma"]
    return {"check": "dark", "result": "pass" if ok else "fail", "detail": f"median brightness {med:.2f} (max {AUTO['max_median_luma']})"}


def check_text(path):
    if not shutil.which("tesseract"):
        return {"check": "text", "result": "not checked", "detail": "Tesseract is not installed: Claude checks for text by eye"}
    words = []
    with tempfile.TemporaryDirectory() as d:
        # Grayscale and its inverse: screen text is often light on dark.
        g = Image.open(path).convert("L")
        for i, im in enumerate([g, Image.eval(g, lambda x: 255 - x)]):
            p = Path(d) / f"{i}.png"; im.save(p)
            out = subprocess.run(["tesseract", str(p), "-", "--psm", "11", "tsv"], capture_output=True, text=True).stdout
            for line in out.splitlines()[1:]:
                cols = line.split("\t")
                if len(cols) < 12: continue
                conf, word = float(cols[10]), cols[11].strip()
                if conf >= AUTO["ocr_min_confidence"] and re.fullmatch(r"[A-Za-z0-9.:/-]{%d,}" % AUTO["ocr_min_length"], word) and re.search(r"[A-Za-z]{2}|\d{2}", word):
                    words.append(word)
    words = sorted(set(words))
    # OCR misses the small, angled text Sunburst puts on screens (tested 2026-12-08), so
    # it can only fail an image, never clear it: Claude always checks for text by eye.
    return {"check": "text", "result": "fail" if words else "by eye",
            "detail": f"readable text: {', '.join(words)}" if words else "OCR found nothing, but it misses small screen text: Claude checks by eye"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image"); ap.add_argument("--color", required=True, choices=CONFIG["color"]["options"]); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    img = Image.open(a.image).convert("RGB")
    checks = [check_color(img, a.color), check_dark(img), check_text(a.image)]
    passed = all(c["result"] != "fail" for c in checks)
    report = {"image": a.image, "color": a.color, "passed": passed, "checks": checks,
              "claude_checks": CONFIG["review"]["visual"]}
    if a.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"{Path(a.image).name} ({a.color}): {'automatic checks pass' if passed else 'FAIL (hard stop: regenerate)'}")
        for c in checks: print(f"  {c['check']:6s} {c['result']:12s} {c['detail']}")
        print("  Claude still checks by eye: " + "; ".join(CONFIG["review"]["visual"]))
    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
