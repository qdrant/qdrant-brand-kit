#!/usr/bin/env python3
"""(visual designer, 2026-12-10) Proposes the subject box for crop-set.py.

The box covers the whole composition: everything clearly brighter than the dark sky (the astronaut,
vectors, rockets, planets), leaving out stars and the soft flare light. It's a proposal: the agent
opens the preview, checks the box covers the whole composition and nothing else, adjusts it if needed,
and passes it to crop-set.py --subject.

  python3 scripts/suggest-subject.py image.png --preview preview.png
Prints x,y,w,h.
"""
import argparse

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage


def suggest(img):
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    luma = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = a.max(2), a.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    # Solid things: bright and not strongly colored (flares are saturated indigo, amaranth or teal light).
    mask = (luma > 48) & (sat < 0.55)
    # The ground is setting, not subject (visual designer, 2026-12-11). The article-hero prompt asks for calm
    # ground below, and its lit horizon line runs the full width: closing joined it to the astronaut, so
    # the box was as wide as the image and every 3:1 trim failed. From the first row (below the top
    # third) that is lit across 40% of the width, everything lower is ground; the box keeps a little
    # of it so the feet stay in.
    cov = mask.mean(1)
    H = mask.shape[0]
    rows = [y for y in range(H // 3, H) if cov[y] > 0.4]
    horizon = rows[0] if rows else None
    if horizon is not None:
        mask[horizon:] = False
    mask = ndimage.binary_opening(mask, iterations=1)
    mask = ndimage.binary_closing(mask, iterations=12)
    lab, n = ndimage.label(mask)
    if not n:
        return None
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    peak = ndimage.maximum(luma, lab, range(1, n + 1))
    # Drops stars and specks, and soft flare light: solid things (the suit, nodes, rockets) have bright,
    # hard highlights; flare streaks are soft. Big shapes always count.
    keep = [i + 1 for i, (s, pk) in enumerate(zip(sizes, peak)) if (s >= 0.00006 * mask.size and pk > 200) or s >= 0.02 * mask.size]
    if not keep:
        return None
    ys, xs = np.where(np.isin(lab, keep))
    y1 = int(ys.max())
    if horizon is not None and y1 >= horizon - 0.02 * H:
        y1 = min(H - 1, horizon + int(0.03 * H))  # standing on the ground: keep the feet
    return int(xs.min()), int(ys.min()), int(xs.max() - xs.min()), y1 - int(ys.min())


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("--preview")
    a = ap.parse_args()
    img = Image.open(a.image).convert("RGB")
    box = suggest(img)
    if not box:
        raise SystemExit("Nothing found: mark the box by eye.")
    x, y, w, h = box
    print(f"{x},{y},{w},{h}")
    if a.preview:
        d = ImageDraw.Draw(img)
        d.rectangle((x, y, x + w, y + h), outline=(255, 64, 64), width=max(4, img.width // 300))
        img.save(a.preview)
