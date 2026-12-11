#!/usr/bin/env python3
"""(visual designer, 2026-12-10) One image for a set of creatives with text: crop every size from it.

Only for creatives that carry text (title, button, copy). Images used on their own, with no text,
keep the normal flow and are never cropped by this script.

The master is one square image built with `build-prompt.mjs --for-text` (the subject small, in the
right half and low, open sky on the left and at the top). For each size this script:
  1. takes the box of the whole composition (--subject x,y,w,h: the astronaut and every element with
     him, measured on the master by eye and confirmed on a preview);
  2. crops the biggest window of the size's ratio that keeps the subject whole and leaves the text
     area free: the left half on wide shapes, the top on square, portrait and story;
  3. if the text area is short of sky, extends the sky on that side first (extend-sky.py, no AI):
     the original pixels never change, only plain sky is added;
  4. fails the size if the subject would still sit in the text area or touch the crop edge: then the
     image is wrong for the set. Pick another option or generate again; never cover it with a mask.
  5. --single-square, for one square on its own (a Luma cover, one square post) built with the logo
     top-left and the heading at the bottom-left in 5 of the 6 columns (visual designer, 2026-12-11): it
     zooms into the image around the subject (its center across, its top), so the astronaut grows and may run off the
     bottom and right edges (at most CUT_MAX of the subject cut on each side), as far as the text allows. The check is on the real shapes, not boxes: every letter and the logo keep at
     least the section gap (48 px at 1080) from the subject's pixels. Look at the render: the helmet and
     the reaching hand must stay whole. Only for one square size; in a set the heading stays on top.
  6. a size wider than 5:1 (728x90, 320x50) can't show the figure, so it gets a full-width band of the
     same image, clear of the figure: calm sky on its left 75% for the row of logo, title and button, and
     the image's light, planet or ground on the right (visual designer, 2026-12-11). Same image, no pattern.

  python3 scripts/crop-set.py master.png --subject x,y,w,h --out <folder> [--name slug] [--layout <renders>] [--sizes WxH,...]
  python3 scripts/crop-set.py image.png --subject x,y,w,h --sizes 1280x720 --no-text --out <folder>   (one image-only size: trim)

--layout: build the creatives first on plain sky (the same copy), render them with review/render.py,
and pass that folder: the text area of each size is then where its text really ends, plus a gap.

Writes <name>_<WxH>.png per size and <name>.set.json: the Design Lab job and asset, the request, the
subject box, the text areas, and each crop with the sky added, pass/fail and why.

Reuse (a 6th size, new copy, a refresh): get the master back from Design Lab (get_images with the set
file's job_id), then run with --from <name>.set.json (no new generation). --lock keeps the earlier
crops exactly, for a series where only the city or date changes.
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

# Default sizes and the share of the crop the text needs on its side (left on wide shapes, top on tall
# ones) when there's no --layout. Other sizes come from --sizes.
DEFAULT_SIZES = ["1200x627", "1600x900", "1080x1080", "1080x1350", "1080x1920"]
DEFAULT_AREA = {"left": 0.50, "top": 0.38}
EDGE = 0.02        # the subject keeps at least 2% of the crop away from every edge
MAX_RATIO = 5.0    # wider than 5:1: a figure would be too small to read, so the size gets a band of the image without it (visual designer, 2026-12-11)
BANNER = 2.5       # from 2.5:1 the size needs an image made for it (build-prompt.mjs --size WxH)
STORY_SAFE = (192 / 1920, 256 / 1920)  # story top and bottom safe zones (layout.tokens.json)
MAX_SKY = 0.35     # added sky is at most 35% of a crop (tested 2026-12-10: heavy copy on square and X needs it)
GAP = 0.04         # about one section gap between the text and the subject
SIDE_GAP = 48 / 1080  # single square: the square's section gap between any letter and the subject (visual designer, 2026-12-11)
CUT_MAX = 0.15     # single square: the most of the subject's box the bottom or right edge may cut
ZOOMS = [1.0 + 0.1 * i for i in range(11)]  # single square: zooms tried, 1.0 to 2.0


def side_for(w, h, text):
    if not text:
        return "none"
    return "left" if w > h * 1.3 else "top"


def window(W, H, r, s, side):
    """Biggest crop of ratio r inside W x H, placed for the text side. Returns (x, y, w, h)."""
    w = min(W, H * r)
    h = w / r
    x0, y0, x1, y1 = s
    if side == "left":
        # Subject as far right as the image allows, vertically centered on the subject.
        x = max(0, W - w) if x1 + EDGE * w <= W else min(max(0, x1 + EDGE * w - w), W - w)
        y = min(max(0, (y0 + y1) / 2 - h / 2), H - h)
    elif side == "top":
        # Subject centered across, as low as the image allows, so the sky above is as tall as possible
        # (on story, above the bottom safe zone).
        low = STORY_SAFE[1] + EDGE if abs(r - 9 / 16) < 0.01 else EDGE
        x = min(max(0, (x0 + x1) / 2 - w / 2), W - w)
        y = min(max(0, y1 + low * h - h), H - h)
    else:
        # No text: the subject centered.
        x = min(max(0, (x0 + x1) / 2 - w / 2), W - w)
        y = min(max(0, (y0 + y1) / 2 - h / 2), H - h)
    return x, y, w, h


def band(img, r, s):
    """Wider than 5:1 in a set with text (visual designer, 2026-12-11): a full-width band of the same image, clear of
    the figure. The left 75% (logo, title, button in one row) must be plain sky: 90% of it dark, like
    extend-sky.py's edge test. Among those, the band with the most of the image's light on its right wins
    (a planet's rim, a flare), so it still reads as the set's image. Returns ((x, y, w, h), None) or (None, why)."""
    a = np.asarray(img.convert("L")).astype(np.float32)
    H, W = a.shape
    h = W / r
    y0, y1 = s[1], s[3]
    best = None
    for y in range(0, int(H - h) + 1, 8):
        if y < y1 and y + h > y0:
            continue  # the band would cut through the figure
        strip = a[y:int(y + h)]
        calm = float((strip[:, : int(0.75 * W)] < 60).mean())
        if calm < 0.9:
            continue
        light = float(strip[:, int(0.75 * W):].mean())
        if not best or light > best[0]:
            best = (light, y)
    if not best:
        return None, "no full-width band clear of the figure has plain sky on its left 75%"
    return (0, best[1], W, h), None


def check(s, box, side, frac, corners):
    x0, y0, x1, y1 = s
    x, y, w, h = box
    if x0 < x + EDGE * w or x1 > x + w - EDGE * w or y0 < y + EDGE * h or y1 > y + h - EDGE * h:
        return "the subject touches the crop edge"
    if side == "left" and x0 - x < frac * w:
        return f"the subject starts at {100 * (x0 - x) / w:.0f}% of the width; the text needs the left {100 * frac:.0f}%"
    if side == "top" and y0 - y < frac * h:
        return f"the subject starts at {100 * (y0 - y) / h:.0f}% of the height; the text needs the top {100 * frac:.0f}%"
    # Story: the subject stays out of the bottom safe zone (the reply box covers it).
    if abs(w / h - 9 / 16) < 0.01 and y1 > y + (1 - STORY_SAFE[1]) * h:
        return "the subject reaches into the story's bottom safe zone (under the reply box)"
    # A button in a corner (section 11, rule 10) is checked on its own: it must not touch the subject.
    for bx0, by0, bx1, by1 in corners:
        cx0, cy0, cx1, cy1 = x + (bx0 - GAP) * w, y + (by0 - GAP) * h, x + (bx1 + GAP) * w, y + (by1 + GAP) * h
        if cx0 < x1 and cx1 > x0 and cy0 < y1 and cy1 > y0:
            return "the corner button would sit on the subject"
    return None


def measure(layout, sizes, side_mode=False):
    """Text area and corner buttons per size, from the renders. With several renders of one size (copy
    variants, A/B), the largest text area wins, so every variant stays clear of the subject."""
    import glob
    area, corners, side_heading = {}, {}, {}
    for f in glob.glob(os.path.join(layout, "**", "*.json"), recursive=True):
        try:
            d = json.load(open(f))
            c = d["canvas"]
        except Exception:
            continue
        label = f'{c["w"]}x{c["h"]}'
        if label not in sizes:
            print(f"  note: {os.path.basename(f)} is {label}, not one of the sizes; ignored")
            continue
        side = side_for(c["w"], c["h"], True)
        col = [e["rect"] for k in ("texts", "logos", "icons") for e in d.get(k, [])]
        # The text column: the title, body, details and logo. A button stacked under it counts as
        # part of it; a button off on its own (a corner) is checked separately.
        if not col:
            continue
        right = max(b["x"] + b["w"] for b in col)
        bottom = max(b["y"] + b["h"] for b in col)
        for b in d.get("buttons", []):
            r = b["rect"]
            stacked = r["x"] < right and r["y"] >= bottom - 2 and r["y"] - bottom < 0.15 * c["h"]
            if side == "left":
                stacked = r["x"] + r["w"] <= right + 0.1 * c["w"]
            if stacked:
                col.append(r)
            else:
                corners.setdefault(label, []).append((r["x"] / c["w"], r["y"] / c["h"], (r["x"] + r["w"]) / c["w"], (r["y"] + r["h"]) / c["h"]))
        if side == "left":
            v = max(b["x"] + b["w"] for b in col) / c["w"] + GAP
        elif side_mode and 0.85 <= c["w"] / c["h"] < 1.4:
            # A single square (--single-square): keep the render, checked letter by letter against the subject (visual designer, 2026-12-11).
            png = os.path.splitext(f)[0] + ".png"
            if os.path.exists(png):
                side_heading.setdefault(label, []).append(png)
            continue
        else:
            v = max(b["y"] + b["h"] for b in col) / c["h"] + GAP
        area[label] = max(area.get(label, 0), min(0.9, v))
    for label in sizes:
        if label not in area and label not in side_heading:
            print(f"  note: no render for {label}; using the default text area")
    return area, corners, side_heading


def side_check(master, s, renders, size):
    """Side heading on a single square (visual designer, 2026-12-11): the image whole, and every letter and
    the logo at least SIDE_GAP from the subject's own pixels (not its box: a station or a raised hand can
    sit beside a short line). The renders are on plain sky, so their bright pixels are the text."""
    from scipy import ndimage
    tw, th = size
    m = np.asarray(master.convert("L").resize((tw, th), Image.LANCZOS)).astype(np.float32)
    sx, sy = tw / master.size[0], th / master.size[1]
    box = np.zeros(m.shape, bool)
    box[int(s[1] * sy):int(s[3] * sy) + 1, int(s[0] * sx):int(s[2] * sx) + 1] = True
    subj = ndimage.binary_opening((m > 40) & box, iterations=2)  # drops stars and specks
    if not subj.any():
        return None, None
    dist = ndimage.distance_transform_edt(~subj)
    closest = None
    for png in renders:
        ink = np.asarray(Image.open(png).convert("L").resize((tw, th))) > 110
        if ink.any():
            d = float(dist[ink].min())
            closest = d if closest is None else min(closest, d)
    if closest is None:
        return None, None
    need = SIDE_GAP * tw
    if closest < need:
        return f"the heading comes {closest:.0f} px from the subject; it needs {need:.0f} px (the section gap)", closest
    return None, closest


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("master")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", default="set")
    ap.add_argument("--subject", help="x,y,w,h of the whole composition (the astronaut and every element with him) in the master, in pixels")
    ap.add_argument("--sizes", default=",".join(DEFAULT_SIZES), help="comma-separated WxH sizes; default: the five set sizes")
    ap.add_argument("--no-text", action="store_true", help="the images carry no text: only trim to each size around the subject")
    ap.add_argument("--request", help="the Design Lab request JSON (from build-prompt.mjs) the master was made from: saved in the set file")
    ap.add_argument("--job", help="the Design Lab job_id of the master (get_images gives it back later)")
    ap.add_argument("--asset", help="the Design Lab asset_id of the option used as the master")
    ap.add_argument("--from", dest="from_set", help="an earlier set file (<name>.set.json): reuses its subject box, text areas and request, to add a size or new copy without generating again")
    ap.add_argument("--lock", action="store_true", help="with --from: keep the earlier crops exactly for the sizes it already has (an event series where only the city or date changes)")
    ap.add_argument("--single-square", dest="side_heading", action="store_true", help="one square size only, its --layout renders built with the logo top-left and the heading at the bottom-left in 5 of 6 columns: zooms in so the astronaut is as big as the text allows, and every letter must keep the section gap from the subject (visual designer, 2026-12-11)")
    ap.add_argument("--max-sky", type=float, default=MAX_SKY, help="most added sky as a share of a crop (default 0.35)")
    ap.add_argument("--layout", help="folder of review/render.py JSONs of the creatives, built first on plain sky (every copy variant): each size keeps clear where its text really ends, plus a gap")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    master = Image.open(a.master).convert("RGB")
    W, H = master.size
    prev = json.load(open(a.from_set)) if a.from_set else None
    if a.subject:
        x, y, w, h = map(int, a.subject.split(","))
        subj = (x, y, x + w, y + h)
    elif prev:
        subj = tuple(prev["subject"])
    else:
        raise SystemExit("--subject is required (or --from an earlier set file)")
    if prev and list(prev.get("master_size", [W, H])) != [W, H]:
        raise SystemExit(f"This isn't the master of {a.from_set}: it was {prev['master_size']}, this is {[W, H]}. Get the master back from Design Lab (get_images with the set's job_id).")
    sizes = [s.strip() for s in a.sizes.split(",") if s.strip()]
    if a.side_heading and (len(sizes) != 1 or not a.layout):
        # A set crops every size from one image: the heading stays on top there.
        raise SystemExit("--single-square is only for one square size, with --layout renders of it: in a set the heading goes on top")
    area, corners, side_heading = measure(a.layout, sizes, a.side_heading) if a.layout and not a.no_text else ({}, {}, {})
    if a.side_heading and not side_heading:
        raise SystemExit("--single-square needs a square size and its render (.png next to the .json) in --layout")
    if prev:
        # New copy measured now wins; otherwise the earlier text areas and corner buttons are reused.
        for k, v in prev.get("text_areas", {}).items():
            area.setdefault(k, v)
        for k, v in prev.get("corner_buttons", {}).items():
            corners.setdefault(k, [tuple(b) for b in v])
    locked = {e["size"]: e for e in prev.get("sizes", []) if e.get("pass")} if prev and a.lock else {}
    report = {"master": os.path.basename(a.master), "master_size": [W, H], "subject": list(subj), "no_text": a.no_text,
              "design_lab": {"job_id": a.job or (prev or {}).get("design_lab", {}).get("job_id"), "asset_id": a.asset or (prev or {}).get("design_lab", {}).get("asset_id")},
              "request": json.load(open(a.request)) if a.request else (prev or {}).get("request"),
              "text_areas": {}, "corner_buttons": {}, "sizes": []}
    failed = False
    for label in sizes:
        tw, th = map(int, label.split("x"))
        r = tw / th
        side = side_for(tw, th, not a.no_text)
        frac = area.get(label, DEFAULT_AREA.get(side, 0))
        cor = corners.get(label, [])
        report["text_areas"][label] = round(frac, 4)
        report["corner_buttons"][label] = [list(b) for b in cor]
        if label in locked:
            # Locked: the same crop as before, with the same sky added.
            e = locked[label]
            img, sky = master, e.get("sky", {})
            for side_, v in sky.items():
                img = extend_sky(img, side_, v)
            x, y, w, h = e["crop"]
            img.crop((x, y, x + w, y + h)).resize((tw, th), Image.LANCZOS).save(os.path.join(a.out, f"{a.name}_{label}.png"))
            report["sizes"].append(dict(e, locked=True))
            print(f"{label:>10}  pass  locked crop {e['crop']}")
            continue
        img, s, added = master, subj, 0
        sky_sides = {}
        if label in side_heading:
            # One square on its own (visual designer, 2026-12-11): zoom in around the subject's top-left so
            # the astronaut grows, letting the bottom and right edges cut at most CUT_MAX of it, as far as
            # the text allows (checked on the real shapes), then one step back for room.
            full = window(W, H, r, s, "none")
            # Anchored on the subject's top; across, the frame slides from the subject centered toward the
            # left until the heading is clear (the framing picked on the test, 2026-12-11).
            ax, ay = ((s[0] + s[2]) / 2 - full[0]) / full[2], (s[1] - full[1]) / full[3]
            sw, sh = s[2] - s[0], s[3] - s[1]
            tries = []
            for k in ZOOMS:
                w = full[2] / k
                h = w / r
                if w < tw:
                    break  # would be upscaled
                # Two heights: the legs whole (the subject low, 3% above the bottom edge; heavy copy needs
                # it, test 2026-12-11), then anchored on the subject's top (the bottom edge cuts).
                ys = []
                for y in (s[3] + 0.03 * h - h, s[1] - ay * h):
                    y = min(max(0, y), H - h)
                    if s[1] >= y + EDGE * h and all(abs(y - v) > 1 for v in ys):
                        ys.append(y)
                if not ys:
                    tries.append((k, (0, 0, w, h), "the subject touches the top edge, where nothing may be cut", None, 0))
                    break
                # Slide the frame from the subject centered toward the left (the right edge cutting more),
                # and keep the first position that clears the heading: the least cut that works.
                x0 = min(max(0, (s[0] + s[2]) / 2 - ax * w), W - w)
                best = None
                for x, y in [(x, y) for y in ys for x in sorted({min(max(0, x0 - d * w), W - w) for d in (0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.18)}, reverse=True)]:
                    cut = max((s[2] - (x + w)) / sw, (s[3] - (y + h)) / sh, 0)
                    if cut > CUT_MAX or s[0] < x + EDGE * w:
                        continue
                    c = master.crop((round(x), round(y), round(x + w), round(y + h)))
                    cs = (s[0] - x, s[1] - y, min(s[2], x + w) - x, min(s[3], y + h) - y)
                    why_k, closest_k = side_check(c, cs, side_heading[label], (tw, th))
                    if not why_k:
                        best = (k, (x, y, w, h), why_k, closest_k, cut)
                        break
                    best = best or (k, (x, y, w, h), why_k, closest_k, cut)
                if best is None:
                    break  # every position cuts too much: bigger zooms will too
                tries.append(best)
            # Zooming in moves the astronaut out from under the heading, so the gap grows: keep every
            # zoom that passes and take the biggest (chosen on the test, 2026-12-11).
            ok = [t for t in tries if not t[2]]
            pick = ok[-1] if ok else ( (tries[-1] if tries else (1.0, full, "no zoom keeps the subject within the cut limit", None, 0)))
            k, box, why, closest, cut = pick
            entry = {"size": label, "text_side": "single-square", "zoom": round(k, 2), "subject_cut": round(cut, 3),
                     "closest_px": round(closest) if closest is not None else None,
                     "crop": [round(v) for v in box], "sky_added_px": 0, "sky": {}, "pass": why is None}
            if why:
                entry["why"] = why
                failed = True
            else:
                x, y, w, h = box
                master.crop((round(x), round(y), round(x + w), round(y + h))).resize((tw, th), Image.LANCZOS).save(os.path.join(a.out, f"{a.name}_{label}.png"))
            report["sizes"].append(entry)
            print(f"{label:>10}  {'pass' if not why else 'FAIL'}  single square, zoom {k:.1f}, subject cut {100 * cut:.0f}%, crop {entry['crop']}" + (f", {closest:.0f} px from the subject" if closest is not None else "") + (f"  ({why})" if why else ""))
            continue
        if r > MAX_RATIO and side != "none":
            # Too wide for the figure: a band of the same image without it (visual designer, 2026-12-11).
            box, why = band(master, r, s)
            entry = {"size": label, "text_side": "row", "band": True, "crop": [round(v) for v in box] if box else None, "sky_added_px": 0, "sky": {}, "pass": why is None}
            if why:
                entry["why"] = why
                failed = True
            else:
                x, y, w, h = box
                master.crop((round(x), round(y), round(x + w), round(y + h))).resize((tw, th), Image.LANCZOS).save(os.path.join(a.out, f"{a.name}_{label}.png"))
            report["sizes"].append(entry)
            print(f"{label:>10}  {'pass' if not why else 'FAIL'}  band {entry['crop']} (no figure: wider than {MAX_RATIO:.0f}:1)" + (f"  ({why})" if why else ""))
            continue
        box = window(W, H, r, s, side)
        why = None if max(r, 1 / r) <= MAX_RATIO else f"{label} is wider or taller than {MAX_RATIO:.0f}:1: a figure would be too small to read"
        why = why or check(s, box, side, frac, cor)
        if why and "than 5" not in why and side != "none":
            # Short of room: add plain sky on the text side (and across for tall shapes when the window
            # needs to grow), never touching the original pixels, and never more than MAX_SKY of a crop.
            for px in range(16, int(max(W, H) * 0.6) + 1, 16):
                if side == "left":
                    sides = {"left": px}
                else:
                    # Story: room under the subject for the bottom safe zone, as plain sky if needed.
                    bot = 0
                    if abs(r - 9 / 16) < 0.01:
                        bot = max(0, round((s[3] + px) / (1 - STORY_SAFE[1] - EDGE) - H - px))
                    sp = max(0, round(((H + px + bot) * r - W) / 2))
                    sides = {"top": px, "left": sp, "right": sp, "bottom": bot}
                    # A flare on one side (the prompt keeps them on the right): add all the width on the
                    # plain side instead.
                    if sp and not edge_is_sky(master, "right") and edge_is_sky(master, "left"):
                        sides = {"top": px, "left": 2 * sp, "bottom": bot}
                    elif sp and not edge_is_sky(master, "left") and edge_is_sky(master, "right"):
                        sides = {"top": px, "right": 2 * sp, "bottom": bot}
                if not all(edge_is_sky(master, e) for e, v in sides.items() if v > 0):
                    why += "; the edge that would get sky isn't plain sky (a flare, planet or the subject reaches it)"
                    break
                img2 = master
                for e, v in sides.items():
                    img2 = extend_sky(img2, e, v)
                s2 = (s[0] + sides.get("left", 0), s[1] + sides.get("top", 0), s[2] + sides.get("left", 0), s[3] + sides.get("top", 0))
                b2 = window(*img2.size, r, s2, side)
                share = (px + sides.get("bottom", 0)) / (b2[2] if side == "left" else b2[3])
                if share > a.max_sky:
                    why += f"; it would need more than {100 * a.max_sky:.0f}% added sky, which shrinks the astronaut against the other sizes"
                    break
                if not check(s2, b2, side, frac, cor):
                    img, s, box, added, why, sky_sides = img2, s2, b2, px, None, {k: v for k, v in sides.items() if v > 0}
                    break
        if not why and box[2] < 0.9 * tw:
            why = f"the crop is {round(box[2])} px wide for a {tw} px size: the master is too small, so it would be upscaled"
        entry = {"size": label, "text_side": side, "text_area": round(frac, 3), "corner_buttons": len(cor), "crop": [round(v) for v in box], "sky_added_px": added, "sky": sky_sides, "pass": why is None}
        if why:
            entry["why"] = why
            failed = True
        else:
            x, y, w, h = box
            out = img.crop((round(x), round(y), round(x + w), round(y + h))).resize((tw, th), Image.LANCZOS)
            out.save(os.path.join(a.out, f"{a.name}_{label}.png"))
        report["sizes"].append(entry)
        print(f"{label:>10}  {'pass' if not why else 'FAIL'}  crop {[round(v) for v in box]}" + (f"  sky +{added}px {side}" if added else "") + (f"  ({why})" if why else ""))
    # The set file: everything needed to add a size or new copy later from the same image, without
    # generating again. Keep it with the creatives; the master itself stays in Design Lab (job_id).
    json.dump(report, open(os.path.join(a.out, f"{a.name}.set.json"), "w"), indent=2)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
