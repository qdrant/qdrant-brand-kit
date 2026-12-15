#!/usr/bin/env python3
"""Banding check, and the fix, for print backgrounds (guidelines/print/ section 3, visual designer, 2026-12-15).

  python3 review/banding.py background.png --dpi 300 [--view 400] [--icc printer.icc]   check an image
  python3 review/banding.py file.pdf [--icc printer.icc]          check a print PDF's background image
  python3 review/banding.py background.png --dpi 300 --fix out.png [--grain 2]      smooth, grain and re-check

Why gradients band: a gradient in 8 bits is a staircase, one value per step. When the steps are wide enough
to see, they print as bands, and the printer's CMYK conversion can make them wider. Grain added on top of the
staircase only hides it: averaged by the eye, the steps are still there. So the fix (smooth_and_grain) works
like a video deband filter: in smooth areas only (gradients, glows, fades, flat color; never pattern dots,
edges or photos), it rebuilds the smooth ramp under the steps, then adds the grain (Gaussian, the same on R,
G and B) before rounding back to 8 bits. That dithers the steps away instead of hiding them.

How the check looks: tiles are sampled across the image. In each tile it skips what isn't smooth, finds the
gradient's direction and averages the pixels along each line across it, which cancels the grain and keeps any
step. That profile is blurred by what the eye merges at the viewing distance (--view). A band is a staircase
in it: flat plateaus sitting on whole 8-bit values, at least one eye window long, a jump of 1 to 3 values apart.
A dithered ramp, a soft streak or a glow never sits on whole values; one flat color is one plateau. It looks in the colors the press prints: the printer's CMYK, one channel at a time, with --icc
(otherwise R, G and B).

Pass: at most BAND_LIMIT of the gradient tiles band. print.py runs choose_grain() before every export that
paints a background: from the format's grain up by GRAIN_STEP until the check passes, at most the format's
grainMax. Still banded at grainMax: the export stops.

Needs Pillow and numpy (pip install pillow numpy).
"""
import argparse, json, sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None

BAND_LIMIT = 0.05      # at most 5% of the gradient tiles (per channel) may band (calibrated: review/README.md, Banding)
PLATEAU_TOL = 0.12     # the eye's profile counts as sitting on a whole 8-bit value within 0.12 of it
PLATEAU_SHARE = 0.45   # a staircase: plateaus fill at least 45% of the profile (a smooth ramp: about 24% at most)
GRAIN_STEP = 0.5       # % added per try by choose_grain()
TILES = 40             # tiles sampled across the image
DEBAND_MM = 12         # the smoothing reach in mm at arm's length (deband_px scales it with the viewing distance)
SMOOTH_SD = 3          # a pixel is smooth when its 5 × 5 neighbourhood varies by less than this (8-bit values)


def _box(a, r):
    """Mean over a (2r+1)² window, edges clamped. a: 2D array."""
    p = np.pad(a.astype(np.float64), r + 1, mode="edge")
    c = p.cumsum(0).cumsum(1)
    k = 2 * r + 1
    s = c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]
    return (s[:a.shape[0], :a.shape[1]] / (k * k)).astype(np.float32)


def window_px(px_per_mm, view_mm):
    """The eye's averaging window at the print: about 1 mm at 40 cm, scaled with the viewing distance."""
    return max(3, min(20, round(px_per_mm * (view_mm / 400) * 0.5)))


def tile_boxes(w, h, r, n=TILES):
    t = min(int(max(128, min(512, 16 * (2 * r + 1)))), w, h)
    cols = max(1, round((n * w / h) ** 0.5))
    rows = max(1, -(-n // cols))
    return [(round((w - t) * (j + 0.5) / cols), round((h - t) * (i + 0.5) / rows),
             round((w - t) * (j + 0.5) / cols) + t, round((h - t) * (i + 0.5) / rows) + t)
            for i in range(rows) for j in range(cols)]


# ---------------------------------------------------------------------------------------------- the fix

def deband_px(px_per_mm, view_mm):
    """How far the smoothing reaches, in px: DEBAND_MM at arm's length, scaled with the viewing distance (about
    60 mm on a booth, wider than its widest step)."""
    return max(4, round(DEBAND_MM * (view_mm / 400) * px_per_mm))


def _smooth_px(A):
    """1 where a pixel's 5 × 5 neighbourhood varies by less than SMOOTH_SD in every channel."""
    m = np.ones(A.shape[:2], np.float32)
    for c in range(3):
        mu = _box(A[..., c], 2)
        m *= (np.sqrt(np.maximum(_box(A[..., c] ** 2, 2) - mu * mu, 0)) < SMOOTH_SD)
    return m


def smooth_and_grain(img, px_per_mm, pct, view_mm=400, rng=None, strip=512):
    """Rebuild the smooth ramp under 8-bit steps in smooth areas, add pct % Gaussian grain (the same on R, G and
    B) and round. Pattern dots, edges and photos keep their pixels and only get the grain. The ramp is the mean
    of the smooth pixels around, worked out at low resolution and drawn back up, so a 10 ft wall at 100 dpi
    stays fast and light on memory."""
    src = img if img.mode == "RGB" else img.convert("RGB")
    W, H = src.size
    R = deband_px(px_per_mm, view_mm)
    ds = max(1, R // 12)                                   # low resolution: the reach is about 12 cells
    hl, wl = -(-H // ds), -(-W // ds)
    sa = np.zeros((hl, wl, 3), np.float64)
    sm = np.zeros((hl, wl), np.float64)
    band = ds * max(1, 256 // ds)
    for y0 in range(0, H, band):                           # 1. smooth pixels' sums per low-res cell
        y1 = min(H, y0 + band)
        a0, a1 = max(0, y0 - 3), min(H, y1 + 3)
        A = np.asarray(src.crop((0, a0, W, a1)), dtype=np.float32)
        m = _smooth_px(A)[y0 - a0:y0 - a0 + (y1 - y0)]
        A = A[y0 - a0:y0 - a0 + (y1 - y0)]
        ph, pw = -(-(y1 - y0) // ds) * ds, wl * ds
        Ap = np.zeros((ph, pw, 3), np.float32); Ap[:y1 - y0, :W] = A * m[..., None]
        mp = np.zeros((ph, pw), np.float32); mp[:y1 - y0, :W] = m
        r0 = y0 // ds
        sa[r0:r0 + ph // ds] += Ap.reshape(ph // ds, ds, wl, ds, 3).sum((1, 3))
        sm[r0:r0 + ph // ds] += mp.reshape(ph // ds, ds, wl, ds).sum((1, 3))
    rl = max(1, round(R / ds))
    bm = _box(sm, rl)
    Bl = np.stack([_box(sa[..., c], rl) for c in range(3)], -1) / np.maximum(bm, 1e-6)[..., None]
    cover = bm / (ds * ds)                                 # share of smooth pixels within reach
    sigma = pct / 100 * 255
    rng = rng or np.random.default_rng()
    out = Image.new("RGB", (W, H))
    cx = np.clip((np.arange(W) + 0.5) / ds - 0.5, 0, wl - 1)
    ix = np.minimum(cx.astype(int), wl - 2) if wl > 1 else np.zeros(W, int)
    fx = (cx - ix)[None, :, None] if wl > 1 else np.zeros((1, W, 1))
    for y0 in range(0, H, strip):                          # 2. blend towards the ramp, add grain, round
        y1 = min(H, y0 + strip)
        a0, a1 = max(0, y0 - 3), min(H, y1 + 3)
        A = np.asarray(src.crop((0, a0, W, a1)), dtype=np.float32)
        m = _smooth_px(A)[y0 - a0:y0 - a0 + (y1 - y0)]
        A = A[y0 - a0:y0 - a0 + (y1 - y0)]
        cy = np.clip((np.arange(y0, y1) + 0.5) / ds - 0.5, 0, hl - 1)
        iy = np.minimum(cy.astype(int), hl - 2) if hl > 1 else np.zeros(y1 - y0, int)
        fy = (cy - iy)[:, None, None] if hl > 1 else np.zeros((y1 - y0, 1, 1))
        iy1, ix1 = np.minimum(iy + 1, hl - 1), np.minimum(ix + 1, wl - 1)
        up = lambda L: ((L[iy][:, ix] * (1 - fx) + L[iy][:, ix1] * fx) * (1 - fy) +
                        (L[iy1][:, ix] * (1 - fx) + L[iy1][:, ix1] * fx) * fy)
        B = up(Bl).astype(np.float32)
        cv = up(cover[..., None])[..., 0]
        d = np.abs(B - A).max(-1)
        w = (m * np.clip(2.0 - d, 0, 1) * (cv > 0.2))[..., None]   # only where the ramp is within ~1 value
        F = A + w * (B - A)
        if sigma:
            F += rng.normal(0, sigma, F.shape[:2]).astype(np.float32)[..., None]
        out.paste(Image.fromarray(np.clip(F + 0.5, 0, 255).astype(np.uint8)), (0, y0))
    return out


# ---------------------------------------------------------------------------------------------- the check

def _smooth_mask(a, r):
    """Pixels of a tile (h × w × channels) that are smooth in every channel: grain is fine; pattern dots, edges
    and photos aren't, even when they're faint in one channel (a dot can be 25 values apart in yellow only)."""
    m = np.ones(a.shape[:2], bool)
    grads = []
    for i in range(a.shape[-1]):
        f = a[..., i].astype(np.float32)
        mean = _box(f, r)
        sd = np.sqrt(np.maximum(_box(f * f, r) - mean * mean, 0))
        gy, gx = np.gradient(_box(mean, r))
        m &= (sd < 14) & (np.abs(gx) + np.abs(gy) < 0.5)
        grads.append((gx, gy))
    return m, grads


def _tile_band(ch, r, smooth, gx, gy):
    """One channel of one tile: (is a gradient, banded)."""
    f = ch.astype(np.float32)
    if smooth.mean() < 0.5:
        return False, False
    vx, vy = gx[smooth].mean(), gy[smooth].mean()
    if np.hypot(vx, vy) < 1e-4:
        return False, False
    ux, uy = np.array([vx, vy]) / np.hypot(vx, vy)
    h, w = ch.shape
    yy, xx = np.mgrid[0:h, 0:w]
    t = (xx * ux + yy * uy)[smooth]
    b = np.floor(t - t.min()).astype(np.int64)
    cnt = np.bincount(b)
    tot = np.bincount(b, weights=f[smooth])
    ok = cnt >= 16
    if ok.sum() < 4 * (2 * r + 1):
        return False, False
    prof = tot[ok] / cnt[ok]
    eye = np.convolve(prof, np.ones(2 * r + 1) / (2 * r + 1), mode="valid")
    if np.ptp(eye) < 1.5:                                     # changes less than ~1 value across the tile: flat
        return False, False
    return True, _stepped(eye, 2 * r + 1)


def _stepped(eye, w):
    """A band is a staircase: the eye's profile stays on one whole 8-bit value for at least one eye window, then
    jumps 1 to 3 values to the next such plateau, and those plateaus fill most of the profile (PLATEAU_SHARE). A
    dithered ramp, a soft streak or a glow passes whole values without stopping (even a very slow ramp spends only
    about a quarter of its length near them); one flat color is one plateau, not a band."""
    v = np.round(eye)
    on = np.abs(eye - v) < PLATEAU_TOL
    levels, start, flat = [], None, 0
    for i in range(len(eye) + 1):
        if i < len(eye) and on[i] and start is not None and v[i] == v[start]:
            continue
        if start is not None and i - start >= w:
            levels.append(v[start])
            flat += i - start
        start = i if i < len(eye) and on[i] else None
    return (flat >= PLATEAU_SHARE * len(eye)) and any(0 < abs(b - a) <= 3 for a, b in zip(levels, levels[1:]))


def _xform(icc):
    if not icc:
        return None
    from PIL import ImageCms
    return ImageCms.buildTransform(ImageCms.createProfile("sRGB"), ImageCms.getOpenProfile(icc), "RGB", "CMYK",
                                   renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC)


def check(img, px_per_mm, view_mm=400, icc=None, fix_grain=None, seed=0):
    """Banding of an RGB image, or of it after smooth_and_grain(fix_grain %) (on the sampled tiles only).
    Returns {"pass", "score", "gradientTiles", "bandedTiles", "worst", "space", "windowPx"}."""
    img = img.convert("RGB")
    xform = _xform(icc)
    names = "CMYK" if xform else "RGB"
    r = window_px(px_per_mm, view_mm)
    R = deband_px(px_per_mm, view_mm)
    rng = np.random.default_rng(seed)
    grad = band = 0
    worst = {}
    for box in tile_boxes(img.width, img.height, r):
        if fix_grain is not None:   # fix with context around the tile, then cut the tile back out
            ctx = (max(0, box[0] - R), max(0, box[1] - R), min(img.width, box[2] + R), min(img.height, box[3] + R))
            big = smooth_and_grain(img.crop(ctx), px_per_mm, fix_grain, view_mm, rng)
            tile = big.crop((box[0] - ctx[0], box[1] - ctx[1], box[2] - ctx[0], box[3] - ctx[1]))
        else:
            tile = img.crop(box)
        if xform:
            from PIL import ImageCms
            tile = ImageCms.applyTransform(tile, xform)
        a = np.asarray(tile)
        smooth, grads = _smooth_mask(a, r)
        for i, name in enumerate(names):
            g, b = _tile_band(a[..., i], r, smooth, *grads[i])
            grad += g
            band += b
            if b and not worst:
                worst = {"channel": name, "box": box}
    score = band / grad if grad else 0
    return {"pass": score <= BAND_LIMIT, "score": score, "gradientTiles": grad, "bandedTiles": band, "worst": worst,
            "space": names, "windowPx": 2 * r + 1}


def choose_grain(img, px_per_mm, view_mm, start, top, icc=None):
    """The least grain from `start` to `top` % (GRAIN_STEP apart) whose fix passes. Returns (grain, result);
    result["pass"] is False when even `top` bands."""
    g = start
    while True:
        res = check(img, px_per_mm, view_mm, icc, fix_grain=g)
        if res["pass"] or g >= top:
            return g, res
        g = min(top, round(g + GRAIN_STEP, 2))


def _from_pdf(path):
    import pikepdf
    pdf = pikepdf.open(path)
    page = pdf.pages[0]
    best = None
    for _, raw in page.images.items():
        pi = pikepdf.PdfImage(raw)
        if not best or pi.width * pi.height > best.width * best.height:
            best = pi
    if not best:
        sys.exit("No images in the PDF: nothing raster to band (vector gradients are dithered by the printer's RIP).")
    box = page.trimbox if "/TrimBox" in page else page.mediabox
    return best.as_pil_image().convert("RGB"), best.width / (float(box[2] - box[0]) / 72 * 25.4)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", help="a PNG/TIFF/JPEG of the background, or a print PDF")
    ap.add_argument("--dpi", type=float, help="the image's dpi at print size (not needed for a PDF)")
    ap.add_argument("--view", type=float, default=400,
                    help="viewing distance in mm: flyers 400, posters and roll-ups 1500, booths 2000 (print.tokens.json viewMm)")
    ap.add_argument("--icc", help="the printer's profile: checks the CMYK the press prints")
    ap.add_argument("--fix", metavar="OUT", help="smooth the steps, add grain, check, and write the result here")
    ap.add_argument("--grain", type=float, default=2, help="with --fix: the starting grain in %% (default 2, up to 4)")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    if a.file.lower().endswith(".pdf"):
        img, ppm = _from_pdf(a.file)
    else:
        if not a.dpi:
            sys.exit("--dpi: the image's resolution at print size")
        img, ppm = Image.open(a.file).convert("RGB"), a.dpi / 25.4
    if a.fix:
        g, res = choose_grain(img, ppm, a.view, a.grain, max(a.grain, 4), a.icc)
        smooth_and_grain(img, ppm, g, a.view).save(a.fix)
        res["grain"] = g
    else:
        res = check(img, ppm, a.view, a.icc)
    if a.json:
        print(json.dumps(res))
    else:
        verdict = "✅ no visible banding" if res["pass"] else "❌ bands"
        print(f"{verdict}: {res['bandedTiles']} of {res['gradientTiles']} gradient tiles band "
              f"(limit {BAND_LIMIT * 100:g}%), in {res['space']}, eye window {res['windowPx']} px"
              + (f", fixed with {res['grain']:g}% grain → {a.fix}" if a.fix else ""))
        if not res["pass"] and res["worst"]:
            print(f"   first: channel {res['worst']['channel']}, area {res['worst']['box']} px. "
                  + ("" if a.fix else "Fix: --fix OUT.png"))
    sys.exit(0 if res["pass"] else 1)


if __name__ == "__main__":
    main()
