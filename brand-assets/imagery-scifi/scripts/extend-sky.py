#!/usr/bin/env python3
"""DRAFT (visual designer, 2026-12-10). Adds plain sky to one side of a Sci-Fi image, with no AI.

Used by crop-set.py when a size needs more sky on its text side. The original pixels never change:
the new strip continues the sky along that edge (its color per column or row, its grain and its
stars), blending from the edge's own pixels into the calmer sky over the first rows. Only plain sky:
if the subject, a planet or a flare touches that edge, the result shows it cut, so crop-set.py fails
the size instead.

  python3 scripts/extend-sky.py image.png --side top --px 400 --out extended.png
"""
import argparse

import numpy as np
from PIL import Image
from scipy import ndimage


def _top(a, side):
    if side == "right":
        a = a[:, ::-1]
    if side == "bottom":
        a = a[::-1]
    if side in ("left", "right"):
        a = a.transpose(1, 0, 2)
    return a


def edge_is_sky(img, side, share=0.9):
    """True when the edge on that side is plain dark sky: at least 90% of the edge band is dark, so a
    few stars or a faint glow pass but a flare, planet or the subject reaching the edge doesn't."""
    a = _top(np.asarray(img.convert("RGB")).astype(np.float32), side)
    band = a[: max(48, int(0.06 * a.shape[0]))]
    return float((band.mean(2) < 60).mean()) >= share


def extend(img, side, px, seed=0):
    """Return a new image with px of sky added on side ("top", "left" or "right")."""
    if px <= 0:
        return img.convert("RGB")
    a = _top(np.asarray(img.convert("RGB")).astype(np.float32), side)  # work as if it were the top
    H, W, _ = a.shape
    band = a[: max(48, int(0.06 * H))]
    # Sky color along the edge without stars: median down the band, smoothed across.
    sky = np.median(band, axis=0)
    sky = ndimage.uniform_filter1d(sky, size=max(31, W // 20), axis=0, mode="nearest")
    edge = a[0]
    # Far from the edge the sky settles to the band's calm dark color, so nothing streaks across.
    base = np.percentile(band.reshape(-1, 3), 20, axis=0)
    rng = np.random.default_rng(seed)
    # Grain: the band's own noise level.
    resid = band - np.median(band, axis=0)
    calm = np.abs(resid).max(2) < 40
    grain = 0.8 * float(np.std(resid[calm])) if calm.any() else 2.0
    new = np.empty((px, W, 3), np.float32)
    blend = min(px, 64)
    for i in range(px):
        d = px - i  # distance from the original edge, in rows
        t = min(1.0, d / blend)  # 0 at the edge, 1 after the blend rows
        k = min(1.0, d / max(px, 1)) ** 0.7  # 0 at the edge, 1 at the far side
        new[i] = (edge * (1 - t) + sky * t) * (1 - k) + base * k
    new += rng.normal(0, grain, new.shape).astype(np.float32)
    # Stars: the band's density of small bright points, same brightness range.
    lum = band.mean(2)
    stars = (lum - np.median(lum, axis=0)) > 60
    lab, nst = ndimage.label(stars)
    dens = nst / stars.size
    n = int(dens * px * W)
    if n:
        bright = band[stars]
        ys = rng.integers(0, px, n)
        xs = rng.integers(0, W, n)
        pick = bright[rng.integers(0, len(bright), n)]
        new[ys, xs] = np.maximum(new[ys, xs], pick)
    out = np.concatenate([np.clip(new, 0, 255), a], axis=0)
    if side in ("left", "right"):
        out = out.transpose(1, 0, 2)
    if side == "right":
        out = out[:, ::-1]
    if side == "bottom":
        out = out[::-1]
    return Image.fromarray(out.astype(np.uint8))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("--side", choices=["top", "left", "right", "bottom"], required=True)
    ap.add_argument("--px", type=int, required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    extend(Image.open(a.image), a.side, a.px).save(a.out)
