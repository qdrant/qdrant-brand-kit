#!/usr/bin/env python3
"""The automatic half of the Qbot review: what can be measured on a generated pose.

    python3 scripts/check-image.py <image.png> [--json]

Checks: a real transparent PNG (alpha channel, clear corners), no glow, drop shadow or floor
(a soft half-transparent fringe around the figure), and the whole character inside the frame.
Claude then checks the rest by eye with prompts/review.txt (logo, trim, helmet, eyes, proportions,
anatomy, no extras, pose). Exit code 1 when an automatic check fails: regenerate.
Needs Pillow and numpy.
"""
import argparse, json, sys
import numpy as np
from PIL import Image, ImageFilter

SOLID, CLEAR = 200, 8          # alpha: solid figure above SOLID, clear background below CLEAR
FRINGE_PX = 6                  # an anti-aliased edge stays within this many px of the figure
HALO_FAIL = 0.004              # share of the image that is soft and away from the figure: glow, shadow or floor


def check(path):
    im = Image.open(path)
    out = []
    if "A" not in im.getbands():
        return [{"check": "transparent", "result": "fail", "detail": f"no alpha channel ({im.mode}): the background isn't transparent"}]
    a = np.asarray(im.convert("RGBA"))[:, :, 3].astype(int)
    h, w = a.shape
    k = max(4, min(h, w) // 40)
    corners = [a[:k, :k], a[:k, -k:], a[-k:, :k], a[-k:, -k:]]
    clear_share = (a < CLEAR).mean()
    ok = all(c.max() < CLEAR for c in corners) and clear_share > 0.3
    out.append({"check": "transparent", "result": "pass" if ok else "fail",
                "detail": f"{clear_share:.0%} of the image is clear, corners {'clear' if all(c.max() < CLEAR for c in corners) else 'not clear'}"})

    solid = Image.fromarray(((a >= SOLID) * 255).astype("uint8"))
    near = np.asarray(solid.filter(ImageFilter.MaxFilter(2 * FRINGE_PX + 1))) > 0
    soft_far = (a >= CLEAR) & (a < SOLID) & ~near
    halo = soft_far.mean()
    out.append({"check": "no glow or shadow", "result": "pass" if halo <= HALO_FAIL else "fail",
                "detail": f"{halo:.2%} of the image is soft and away from the figure (max {HALO_FAIL:.1%}): " +
                          ("clean edge" if halo <= HALO_FAIL else "a glow, drop shadow or floor")})

    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    out.append({"check": "not cropped", "result": "pass" if edge.max() < SOLID else "fail",
                "detail": "the figure stays inside the frame" if edge.max() < SOLID else "the figure touches the frame edge: part of it may be cut"})
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("image"); ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    res = check(args.image)
    failed = any(r["result"] == "fail" for r in res)
    if args.json:
        print(json.dumps({"image": args.image, "pass": not failed, "checks": res}, indent=2))
    else:
        print(f"{args.image}: {'FAIL (regenerate)' if failed else 'automatic checks pass'}")
        for r in res:
            print(f"  {r['check']:<18} {r['result']:<5} {r['detail']}")
        print("  Claude still checks by eye with prompts/review.txt: logo, suit trim, helmet, eyes, proportions, anatomy, no extras, pose.")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
