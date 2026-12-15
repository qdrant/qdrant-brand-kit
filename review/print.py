#!/usr/bin/env python3
"""Export a print creative: a print-ready PDF, a proof image and the print checks.

Usage:
  python3 review/print.py page.html --format flyer-a4 --out OUT_DIR [--name flyer]
         [--trim 210x297] [--bleed 3] [--safe 5] [--panels 100,100,97] [--hidden-bottom 100] [--min-dpi 150]
         [--icc printer-profile.icc | --profile europe|us] [--pdfx 4] [--print-scale small] [--root FOLDER]

The format preset comes from guidelines/print/print.tokens.json. Everything the printer's spec gives
(--trim, --bleed, --safe, --panels, --hidden-bottom, --min-dpi, --icc) overrides the preset: the spec always wins.

It writes, in OUT_DIR:
  <name>.pdf          the print file: trim + bleed + crop marks, all text outlined, converted to the printer's
                      CMYK profile (PDF/X as the vendor asks, --pdfx). Only with --icc (booths: or --profile)
                      and Ghostscript. Booths: the background is the look's gradient (950, 800, 600), one image
                      with grain, converted by the profile (booths.tokens.json background.base); the rich black
                      (background.richBlack) only for a dark neutral base
  <name>-rgb.pdf      the same before CMYK conversion (screen colors), for review. Not for the printer
  <name>-proof.png    what the printed piece looks like after cutting, folds dashed, for review
  <name>-full.png     the full render with bleed, and <name>-full.json, its measurements for review/check.py
  <name>-print.md     the print checks: spec, margin, text size, reversed text, folds, logo size, patterns, images,
                      QR codes, image resolution, fonts, color

Margins are the format's margin (8% of the short side, never under 1.5 × the safe area), from the
trim; the shape and scale come from the finished size, not trim + bleed. Text sizes come from the
format's title / supporting values in pt (--print-scale small: titleMin / supportingMin, for space
imagery). All from guidelines/print/ (visual designer, 2026-11-20).

The page is built like any creative (one .qd-canvas, canvas.js, repo CSS). It's laid out at 300 dpi
(about 11.8 px per mm), so patterns and images come out at print resolution.
Mechanics only: every size comes from the preset or the spec, never from this script.
Needs Google Chrome and Pillow; the CMYK conversion needs Ghostscript (gs);
pikepdf adds the PDF/X-4 output intent and is required for booths (rich black).
"""
import argparse, html, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import render  # noqa: E402  (the same Chrome, server and measurements as social creatives)
try:  # grain and the banding check on painted backgrounds (guidelines/print/ section 3); needs numpy
    import banding  # noqa: E402
except ImportError:
    banding = None

try:  # Booths need pikepdf (rich black, PDF/X-4); other prints work without it, as before 2026-12-09.
    import pikepdf  # noqa: F401
    HAVE_PIKEPDF = True
except ImportError:
    HAVE_PIKEPDF = False

DPI = 300
PX_PER_MM = DPI / 25.4
PT_PER_PX = 72 / DPI
BUSY = 0.06      # share of detailed pixels behind a text box that counts as busy (tuned 2026-11-20)
BUSY_STD = 25    # or a spread of brightness (0-255) that means a subject or ground behind the text
TOPAZ = ("No upscaler is approved for now (visual designer, 2026-11-26). Offer the plain, solid version instead.")
GS_INSTALL = ("Ghostscript isn't installed, so the PDF is still in screen colors (RGB) and isn't print-ready.\n"
              "Install it once: on a Mac with Homebrew, `brew install ghostscript` (no Homebrew: install it from\n"
              "https://brew.sh first, or use Ghostscript's own installer); on Linux, `apt install ghostscript`.\n"
              "Then run this again.")


def load_format(name):
    data = json.load(open(os.path.join(REPO, "guidelines/print/print.tokens.json")))
    if name not in data["formats"]:
        sys.exit(f"Unknown format {name!r}. Formats: {', '.join(data['formats'])}")
    d = {k: v["$value"] for k, v in data["defaults"].items()}
    f = dict(data["formats"][name])
    return d, f


def layout_shapes():
    lay = json.load(open(os.path.join(REPO, "guidelines/layout/layout.tokens.json")))["canvas"]["shape"]
    px = lambda v: float(str(v["$value"]).replace("px", ""))
    return {n: (px(s["reference"]["width"]), px(s["reference"]["height"])) for n, s in lay.items() if not n.startswith("$")}


def download_profile(region, booth):
    """Booths whose spec names no profile (guidelines/print/booths.md section 7, visual designer, 2026-12-09): the
    region's profile from color.org (booths.tokens.json color.profiles), downloaded at run time into a temp folder,
    never into the repo. Returns (path, profile name, note): path is None when the download failed."""
    import urllib.request
    p = booth["color"]["profiles"][region]
    folder = tempfile.mkdtemp(prefix="qd-icc-")
    path = os.path.join(folder, os.path.basename(p["url"]))
    try:
        # color.org refuses Python's default User-Agent (HTTP 403, seen 2026-12-11): send a plain client name.
        req = urllib.request.Request(p["url"], headers={"User-Agent": "qdrant-brand-kit-print"})
        with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
            f.write(r.read())
        if open(path, "rb").read(40)[36:40] != b"acsp":  # every ICC profile has this signature at byte 36
            raise ValueError("the file isn't an ICC profile")
    except Exception as e:  # noqa: BLE001  (any failure means no profile: the Color check fails and says why)
        shutil.rmtree(folder, ignore_errors=True)
        return None, p["profile"], (f"Not for the printer: couldn't download {p['profile']} from {p['url']} ({e}). "
                                    "Check the network, or ask the vendor for the profile and run this again with --icc.")
    return path, p["profile"], ""


def css_hex(var, css_file):
    """The first value of a color role in a generated CSS file (the dark theme comes first in colors.css)."""
    m = re.search(re.escape(var) + r"\s*:\s*#([0-9a-fA-F]{6})", open(css_file).read())
    return tuple(int(m.group(1)[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rich_black_of(booth, region, vendor=None):
    """The booth background's CMYK in the print file, from booths.tokens.json background.richBlack (never hard-coded
    here): one value ("C40 M0 Y0 K100") or one per region ({"europe": ..., "us": ...}), picked with --profile.
    Returns ((c, m, y, k) 0..1, its text) or (None, why not)."""
    v = vendor or booth["background"]["richBlack"]["$value"]   # the vendor's value always wins
    if isinstance(v, dict):
        if region not in v:
            return None, ("the rich black depends on where it's printed (booths.tokens.json background.richBlack): "
                          "add --profile europe or --profile us, also with --icc")
        v = v[region]
    m = re.fullmatch(r"\s*C(\d+(?:\.\d+)?)\s+M(\d+(?:\.\d+)?)\s+Y(\d+(?:\.\d+)?)\s+K(\d+(?:\.\d+)?)\s*", str(v))
    if not m:
        return None, f"background.richBlack {v!r} isn't like 'C40 M0 Y0 K100'"
    return tuple(float(x) / 100 for x in m.groups()), str(v).strip()


def _page_ops(pdf):
    import pikepdf
    return pikepdf.parse_content_stream(pdf.pages[0])


def _set_page_ops(pdf, ops):
    import pikepdf
    pdf.pages[0].obj.Contents = pdf.make_stream(pikepdf.unparse_content_stream(ops))


def mark_rich_black(rgb_pdf, out_pdf, bg_rgb, rich):
    """Booths (booths.md section 6, visual designer, 2026-12-09): before the CMYK conversion, set the canvas's solid
    background fill to the rich black (rich, CMYK 0..1, from booths.tokens.json) as DeviceCMYK. Chrome writes only RGB, so this is the page's one CMYK
    color, and Ghostscript keeps DeviceCMYK as it is instead of converting it with the profile.
    The background is the fill in the screen background color (colors.css, dark) whose path is one rectangle covering
    at least 80% of the page. Returns how many fills were changed (1 when it worked)."""
    import pikepdf
    pdf = pikepdf.open(rgb_pdf)
    mb = [float(x) for x in pdf.pages[0].MediaBox]
    page_area = (mb[2] - mb[0]) * (mb[3] - mb[1])
    ops = _page_ops(pdf)
    ctm, stack, color_at, rects, changed = [1, 0, 0, 1, 0, 0], [], None, [], []
    for i, (args, op) in enumerate(ops):
        o = str(op)
        if o == "q":
            stack.append(ctm)
        elif o == "Q":
            ctm = stack.pop() if stack else ctm
        elif o == "cm":
            a, b, c, d, e, f = (float(x) for x in args)
            A, B, C, D, E, F = ctm
            ctm = [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F]
        elif o == "rg":
            rgb = [float(x) for x in args]
            color_at = i if all(abs(x - y) < 1.5 / 255 for x, y in zip(rgb, bg_rgb)) else None
        elif o in ("k", "g", "sc", "scn", "cs"):
            color_at = None
        elif o == "re":
            rects.append(abs(float(args[2]) * float(args[3]) * (ctm[0] * ctm[3] - ctm[1] * ctm[2])))
        elif o in ("m", "l", "c", "v", "y", "h"):
            rects.append(None)  # not a plain rectangle
        elif o in ("f", "F", "f*", "B", "B*", "b", "b*", "n", "S", "s"):
            if o not in ("n", "S", "s") and color_at is not None and len(rects) == 1 and rects[0] and rects[0] >= 0.8 * page_area:
                if color_at not in changed:
                    changed.append(color_at)
            rects = []
    for i in changed:
        ops[i] = pikepdf.ContentStreamInstruction(list(rich), pikepdf.Operator("k"))
    _set_page_ops(pdf, ops)
    pdf.save(out_pdf)
    return len(changed)


def finish_print_pdf(final_pdf, icc, pdfx, title, trim_mm, bleed_mm, rich_black):
    """After Ghostscript.
    - Rich black (booths; rich_black is its CMYK, or None): Ghostscript writes DeviceCMYK at its own precision
      (0.399902 for 0.4), so the background goes back to exactly the token's value.
    - PDF/X-4: Ghostscript's pdfwrite doesn't write the output intent, the PDF/X version or the page boxes without a
      PostScript prologue, so they're added here, as review/sticker/pdfx.py does: the profile as the output intent,
      GTS_PDFXVersion in the info and XMP, Trapped False, TrimBox and BleedBox.
    Returns the page's fill colors (k), for the rich black check."""
    import datetime
    import pikepdf
    from pikepdf import Array, Dictionary, Name, String
    from PIL import ImageCms
    pdf = pikepdf.open(final_pdf, allow_overwriting_input=True)
    fills = []
    if rich_black:
        ops = _page_ops(pdf)
        for i, (args, op) in enumerate(ops):
            if str(op) == "k":
                v = tuple(float(x) for x in args)
                if all(abs(x - y) < 0.002 for x, y in zip(v, rich_black)):
                    ops[i] = pikepdf.ContentStreamInstruction(list(rich_black), pikepdf.Operator("k"))
                    v = tuple(rich_black)
                fills.append(v)
        _set_page_ops(pdf, ops)
    if pdfx == "4":
        pt = 72 / 25.4
        for pg in pdf.pages:
            x0, y0, x1, y1 = (float(v) for v in pg.MediaBox)
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2   # the trim is centered on the page (print.js)
            box = lambda w, h: Array([round(cx - w * pt / 2, 3), round(cy - h * pt / 2, 3), round(cx + w * pt / 2, 3), round(cy + h * pt / 2, 3)])
            pg.obj.TrimBox = box(trim_mm[0], trim_mm[1])
            pg.obj.BleedBox = box(trim_mm[0] + 2 * bleed_mm, trim_mm[1] + 2 * bleed_mm)
        try:
            condition = ImageCms.getProfileDescription(ImageCms.getOpenProfile(icc)).strip() or os.path.basename(icc)
        except Exception:  # noqa: BLE001
            condition = os.path.basename(icc)
        icc_st = pikepdf.Stream(pdf, open(icc, "rb").read())
        icc_st.N = 4
        pdf.Root.OutputIntents = [Dictionary(Type=Name.OutputIntent, S=Name.GTS_PDFX,
                                             OutputConditionIdentifier=String(condition), Info=String(condition),
                                             RegistryName=String("http://www.color.org"),
                                             DestOutputProfile=pdf.make_indirect(icc_st))]
        now = datetime.datetime.now(datetime.timezone.utc)
        with pdf.open_metadata(set_pikepdf_as_editor=False) as meta:
            meta["dc:title"] = title
            meta["pdfxid:GTS_PDFXVersion"] = "PDF/X-4"
            meta["pdf:Trapped"] = "False"
            meta["xmp:ModifyDate"] = now.isoformat()
            meta["xmp:MetadataDate"] = now.isoformat()
            meta["xmpMM:RenditionClass"] = "default"
            meta["xmpMM:VersionID"] = "1"
            if "xmpMM:InstanceID" not in meta:
                meta["xmpMM:InstanceID"] = meta.get("xmpMM:DocumentID", "")
        pdf.docinfo["/Title"] = title
        pdf.docinfo["/GTS_PDFXVersion"] = "PDF/X-4"
        pdf.docinfo["/Trapped"] = Name("/False")
        pdf.docinfo["/ModDate"] = now.strftime("D:%Y%m%d%H%M%SZ")
    pdf.save(final_pdf, min_version="1.6" if pdfx == "4" else "", fix_metadata_version=False)
    return fills


def mm_pair(text):
    a, b = (float(x) for x in text.lower().replace(" ", "").split("x"))
    return [a, b]


def booth_geometry(booth, geo, trim):
    """Eye level, floor clearance and QR height in mm from the top of the trim: the vendor's values when the page
    gives them (from the spec), otherwise the brand's defaults in booths.tokens.json. Returns (values, defaults used)."""
    H = trim[1]
    used = []
    def pick(key, default):
        if geo.get(key) is not None:
            return geo[key]
        used.append(key)
        return default
    band_from_floor = pick("eyeLevel", [v * 25.4 for v in booth["eyeLevel"]["band"]["$value"]])
    floor_clear = pick("floorClear", booth["eyeLevel"]["floorClear"]["$value"] * 25.4)
    qr_from_floor = pick("qrFromFloor", booth["qr"]["fromFloor"]["$value"])
    floor_at = geo.get("floorAt", H)   # where the floor is, mm from the top of the trim (the bottom edge by default)
    return {"band": (floor_at - band_from_floor[1], floor_at - band_from_floor[0]),
            "floorLine": floor_at - floor_clear, "floorClear": floor_clear,
            "qrBand": (floor_at - qr_from_floor[1], floor_at - qr_from_floor[0]), "floorAt": floor_at}, used


def booth_checks(row, booth, geo, meas, pinfo, trim, bleed, px_per_mm, pt_per_px):
    """The booth checks from guidelines/print/booths.md section 8 (visual designer, 2026-12-09). Positions come from
    the vendor's spec through the page's #qd-booth; brand rules (sizes, the logo minimum) from booths.tokens.json."""
    if geo is None:
        row("Booth layout", False, "the page has no #qd-booth geometry (keep-clear zones from the vendor's spec, "
            "stands or hangs), so the booth checks can't run (guidelines/print/booths.md section 8)")
        return
    to_mm = lambda r: {"x": r["x"] / px_per_mm - bleed, "y": r["y"] / px_per_mm - bleed,
                       "w": r["w"] / px_per_mm, "h": r["h"] / px_per_mm}
    texts = [t for t in meas["texts"] if not t.get("nested")]
    items = [(f"\"{t['text'][:24]}\"", to_mm(t["box"])) for t in texts]
    items += [("the logo", to_mm(l["rect"])) for l in meas["logos"]]
    items += [("the QR code", to_mm(q)) for q in pinfo["qr"]]
    g, defaults = booth_geometry(booth, geo, trim)
    # The piece type (booths.tokens.json pieces): a counter or cabinet front is about 1 m tall, so the wall's floor
    # line, eye level and heading don't apply. Its logo is a share of its own height (visual designer, 2026-12-09).
    piece = geo.get("piece", "backwall")
    if piece not in booth["pieces"]:
        row("Booth layout", False, f"\"{piece}\" isn't a piece type in booths.tokens.json ({', '.join(booth['pieces'])})")
        return
    counter = piece == "counter"
    layers = booth["pieces"][piece]["layers"]
    note = lambda key: " (brand default: the vendor's spec wins when it gives one)" if key in defaults else " (from the spec)"

    # Keep-clear zones: nothing important where the spec puts a TV, cut-out, seam or furniture.
    hit = []
    for z in geo.get("zones", []):
        for label, r in items:
            if r["x"] < z["x"] + z["w"] and r["x"] + r["w"] > z["x"] and r["y"] < z["y"] + z["h"] and r["y"] + r["h"] > z["y"]:
                hit.append(f"{label} is in \"{z.get('name', 'a keep-clear zone')}\"")
    row("Keep-clear zones", not hit, f"nothing in the {len(geo.get('zones', []))} keep-clear zones from the spec"
        if not hit else "Blocked: " + "; ".join(hit[:4]))

    stands = geo.get("stands", booth["pieces"][piece]["stands"])
    if stands and (not counter or geo.get("floorClear") is not None):   # a counter: only the spec's own floor line
        low = [label for label, r in items if r["y"] + r["h"] > g["floorLine"] + 0.5]
        row("Floor line", not low, f"nothing important in the bottom {g['floorClear']:.0f} mm{note('floorClear')}" if not low else
            "Blocked: " + ", ".join(low[:4]) + f" below the floor line ({g['floorClear']:.0f} mm from the floor), "
            "where people and counters hide it")

    # Text sizes: the heading (.qd-title) is the largest text and at least titleMin; one supporting size.
    pts = lambda t: round(t["fontSize"] * pt_per_px)
    heads = [t for t in texts if "qd-title" in (t.get("cls") or "")]
    others = [t for t in texts if t not in heads]
    tmin, tmax, sup = booth["type"]["titleMin"]["$value"], booth["type"]["title"]["$value"], booth["type"]["supporting"]["$value"]
    bad = []
    if not heads and "heading" in layers:
        bad.append("no heading (.qd-title)")
    if heads and "heading" not in layers:
        bad.append(f"a heading on a {booth['pieces'][piece]['name'].lower()}: it takes the logo and supporting text only")
    for h in heads:
        if pts(h) < tmin - 1:
            bad.append(f"the heading is {pts(h)} pt (at least {tmin} pt)")
        elif pts(h) > tmax + 1:
            bad.append(f"the heading is {pts(h)} pt (at most {tmax} pt: use fitHeading in review/booth/booth.js)")
    top = max((pts(h) for h in heads), default=0)
    bad += [f"\"{t['text'][:20]}\" {pts(t)} pt is as large as the heading" for t in others if pts(t) >= top and heads]
    sizes = sorted({pts(t) for t in texts})
    if len(sizes) > 2:
        bad.append(f"{len(sizes)} text sizes ({', '.join(map(str, sizes))} pt): two at most")
    bad += [f"\"{t['text'][:20]}\" {pts(t)} pt (supporting text at least {sup} pt)" for t in others if pts(t) < sup - 1]
    row("Booth text", not bad, (f"heading {top} pt, the largest; supporting {sup} pt; two sizes" if heads else
        f"supporting {sup} pt") if not bad else "; ".join(bad[:4]))

    # Eye level: the heading's middle in the band on a standing wall. A 👀, not a stop: a long heading may be
    # moved to where it fits (booths.md section 2).
    if stands and heads and not counter:
        r = to_mm(heads[0]["box"])
        mid = r["y"] + r["h"] / 2
        ok = g["band"][0] <= mid <= g["band"][1]
        row("Eye level", True if ok else "look", f"the heading is at eye level{note('eyeLevel')}" if ok else
            f"the heading's middle is {g['floorAt'] - mid:.0f} mm from the floor, outside eye level "
            f"({g['floorAt'] - g['band'][1]:.0f} to {g['floorAt'] - g['band'][0]:.0f} mm){note('eyeLevel')}")

    # QR code: its center within the height from the spec, or the brand's 1.0 to 1.6 m.
    if pinfo["qr"]:
        off = []
        for q in pinfo["qr"]:
            r = to_mm(q)
            c = r["y"] + r["h"] / 2
            if not (g["qrBand"][0] - 0.5 <= c <= g["qrBand"][1] + 0.5):
                off.append(f"its center is {g['floorAt'] - c:.0f} mm from the floor")
        row("QR height", not off, (f"center {g['floorAt'] - g['qrBand'][1]:.0f} to {g['floorAt'] - g['qrBand'][0]:.0f} mm "
            f"from the floor{note('qrFromFloor')}") if not off else "; ".join(off) +
            f" (needs {g['floorAt'] - g['qrBand'][1]:.0f} to {g['floorAt'] - g['qrBand'][0]:.0f} mm)")

    # Logo: the wordmark's cap height at least logo.minCap (100 mm); when that doesn't fit outside the keep-clear
    # zones, the largest that fits, with a 👀 (visual designer, 2026-12-09).
    if not meas["logos"]:
        row("Logo size", False, "no logo")
        return
    lg = booth["logo"]
    if counter:
        lh, need = to_mm(meas["logos"][0]["rect"])["h"], lg["counterHeightShare"]["$value"] * trim[1]
        row("Logo size", lh >= need - 1, f"{lh:.0f} mm tall ({lg['counterHeightShare']['$value']:.0%} of the front: "
            f"{need:.0f} mm)" if lh >= need - 1 else f"{lh:.0f} mm tall, needs {need:.0f} mm "
            f"({lg['counterHeightShare']['$value']:.0%} of the front's height)")
        return
    cap = to_mm(meas["logos"][0]["rect"])["h"] * lg["capRatio"]["$value"]
    need = lg["minCap"]["$value"]
    row("Logo size", True if cap >= need - 1 else "look", f"wordmark cap height about {cap:.0f} mm (at least {need} mm)"
        if cap >= need - 1 else f"wordmark cap height about {cap:.0f} mm, under {need} mm: fine only if a bigger logo "
        "would reach a keep-clear zone. Check it")


QR_JXA = """ObjC.import('CoreImage');
function run(argv){
  var img=$.CIImage.imageWithContentsOfURL($.NSURL.fileURLWithPath(argv[0]));
  var det=$.CIDetector.detectorOfTypeContextOptions($.CIDetectorTypeQRCode,$(),
    $.NSDictionary.dictionaryWithObjectForKey($.CIDetectorAccuracyHigh,$.CIDetectorAccuracy));
  var f=det.featuresInImage(img), out=[];
  for (var i=0;i<f.count;i++) out.push(ObjC.unwrap(f.objectAtIndex(i).messageString));
  return out.join("\\n");
}"""


def read_qr(png):
    """The text of the QR code in an image, with the first reader available: zxing-cpp (pip install zxing-cpp,
    the one the cloud agent installs at run time), OpenCV, or macOS's own detector. None if none is available,
    "" if a reader ran and found no code."""
    try:
        import zxingcpp
        from PIL import Image
        r = zxingcpp.read_barcodes(Image.open(png))
        return r[0].text if r else ""
    except ImportError:
        pass
    try:
        import cv2
        text, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(png))
        return text or ""
    except ImportError:
        pass
    if sys.platform == "darwin" and shutil.which("osascript"):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
            f.write(QR_JXA)
        r = subprocess.run(["osascript", "-l", "JavaScript", f.name, png], capture_output=True, text=True)
        os.unlink(f.name)
        return r.stdout.strip().splitlines()[0] if r.returncode == 0 and r.stdout.strip() else ""
    return None


def qr_scan_check(row, geo, pinfo, full_png, dpi):
    """A QR code only when the requester asked for one, and it must open exactly their link (booths.md section 4,
    visual designer, 2026-12-09). The link is in the page's #qd-booth as "qr"; the code is read back from the
    render, so one that doesn't scan or opens anything else is blocked."""
    want, codes = geo.get("qr"), pinfo["qr"]
    if not want and not codes:
        return
    if codes and not want:
        row("QR link", False, "the page has a QR code but #qd-booth doesn't say its link (\"qr\": the requester's link)")
        return
    if want and not codes:
        row("QR link", False, f"#qd-booth asks for a QR code for {want}, but the page has none (.qd-qr)")
        return
    from PIL import Image
    im = Image.open(full_png).convert("L")
    bad, unread = [], 0
    for n, q in enumerate(codes):
        pad = q["w"] * 0.15
        box = (max(0, int(q["x"] - pad)), max(0, int(q["y"] - pad)),
               min(im.width, int(q["x"] + q["w"] + pad)), min(im.height, int(q["y"] + q["h"] + pad)))
        crop = im.crop(box)
        crop = crop.resize((crop.width * 4, crop.height * 4), Image.NEAREST)
        path = os.path.join(tempfile.mkdtemp(), f"qr{n}.png")
        crop.save(path)
        got = read_qr(path)
        if got is None:
            row("QR link", "look", "no QR reader here (pip install zxing-cpp): test-scan it from the proof, it must open " + want)
            return
        if got == "":
            unread += 1
        elif got != want:
            bad.append(f"it opens {got}, not {want}")
    if bad:
        row("QR link", False, "Blocked: " + "; ".join(bad))
    elif unread:
        # At draft resolution a module can be under 4 px; the final render decides.
        row("QR link", "look" if dpi < 20 else False, f"the QR code didn't scan at {dpi:g} dpi" +
            (": check it on the final render" if dpi < 20 else ". Blocked: make it again with review/booth/qr.mjs"))
    else:
        row("QR link", True, f"scans and opens {want}")


def draw_booth_guides(proof, booth, geo, trim, margin, safe, out):
    """The draft guides (booths.md section 8), on a copy of the proof only, never in the PDF: safe area, margin,
    each keep-clear zone by name, the eye-level band and the floor line."""
    from PIL import Image, ImageDraw, ImageFont
    W, H = proof.size
    k = W / trim[0]
    ov = Image.new("RGBA", proof.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    size = max(12, W // 70)
    font = None
    for f in ("Arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "DejaVuSans.ttf"):
        try:
            font = ImageFont.truetype(f, size)
            break
        except OSError:
            pass
    font = font or ImageFont.load_default()
    R = lambda x0, y0, x1, y1: [x0 * k, y0 * k, x1 * k, y1 * k]
    g, _ = booth_geometry(booth, geo, trim)
    piece = geo.get("piece", "backwall")
    counter = piece == "counter"
    stands = geo.get("stands", booth["pieces"].get(piece, {}).get("stands", True))
    if stands and not counter:
        d.rectangle(R(0, g["band"][0], trim[0], g["band"][1]), fill=(80, 200, 255, 40))
        d.text((6, g["band"][0] * k + 4), "eye level", font=font, fill=(120, 210, 255, 255))
    d.rectangle(R(safe, safe, trim[0] - safe, trim[1] - safe), outline=(255, 255, 255, 140), width=1)
    d.rectangle(R(margin, margin, trim[0] - margin, trim[1] - margin), outline=(0, 230, 120, 220), width=2)
    d.text((margin * k + 4, (trim[1] - margin) * k - size - 4), f"margin {margin:g} mm", font=font, fill=(0, 230, 120, 255))
    for z in geo.get("zones", []):
        c = (255, 60, 60)
        d.rectangle(R(z["x"], z["y"], z["x"] + z["w"], z["y"] + z["h"]), outline=c + (255,), fill=c + (45,), width=3)
        d.text((z["x"] * k + 6, z["y"] * k + 4), z.get("name", "keep clear"), font=font, fill=c + (255,))
    if stands and (not counter or geo.get("floorClear") is not None):
        y = g["floorLine"] * k
        d.line([(0, y), (W, y)], fill=(255, 230, 0, 255), width=3)
        d.text((6, y + 4), f"floor line: nothing important below ({g['floorClear']:.0f} mm)", font=font, fill=(255, 230, 0, 255))
    Image.alpha_composite(proof.convert("RGBA"), ov).convert("RGB").save(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page")
    ap.add_argument("--format", required=True, help="a preset from guidelines/print/print.tokens.json")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", default=None)
    ap.add_argument("--trim", help="finished size in mm, e.g. 210x297 (from the printer's spec)")
    ap.add_argument("--bleed", type=float, help="mm per side (from the spec)")
    ap.add_argument("--safe", type=float, help="mm inside the trim (from the spec)")
    ap.add_argument("--panels", help="panel widths in mm, left to right, laid out flat (brochures)")
    ap.add_argument("--min-dpi", type=float, help="lowest image resolution at the printed size, from the vendor's "
                    "spec: overrides the format's minDpi, the vendor wins (visual designer, 2026-11-26)")
    ap.add_argument("--hidden-bottom", type=float, help="mm at the bottom that won't be seen (roll-up base)")
    ap.add_argument("--icc", help="the printer's CMYK profile (.icc), from the spec. Always wins over --profile")
    ap.add_argument("--profile", choices=["europe", "us"], help="where it's printed (every print format since "
                    "guidelines/print/ section 1, 2026-12-11; was booths only). When the spec names no "
                    "profile, downloads PSO Coated v3 (europe) or GRACoL 2013 (us) from color.org at run time "
                    "(booths.tokens.json color.profiles), never stored in the repo (guidelines/print/booths.md section 7). "
                    "With --icc, the vendor's profile is used and this only picks the region's rich black, if "
                    "background.richBlack has one per region")
    ap.add_argument("--rich-black", default=None, help="booths only: the vendor's rich black, e.g. 'C60 M40 Y40 K100', "
                    "when their spec sets one. Always wins over background.richBlack (guidelines/print/booths.md section 6)")
    ap.add_argument("--pdfx", default=None, help="PDF/X version from the vendor's spec: 4 or 1a. No brand default (visual designer, 2026-11-26); falls back to 4 and the checks flag it")
    ap.add_argument("--print-scale", choices=["normal", "small"], default="normal",
                    help="small: the smaller text sizes (titleMin, supportingMin), to keep text in the calm sky")
    ap.add_argument("--root", default=None, help="folder served at / (default: the page's folder)")
    ap.add_argument("--dpi", type=float, default=None,
                    help="layout and check resolution in dpi (default 300). Booths: 10 for drafts, 20 for the final "
                         "(guidelines/print/booths.md); text and the logo stay vector in the PDF at any value")
    ap.add_argument("--pattern-dpi", type=float, default=None,
                    help="resolution of the background (pattern) layer in the PDF, while layout and checks run at --dpi. "
                         "Booths: the vendor's dpi, capped at 100 (guidelines/print/booths.tokens.json background.maxDpi)")
    ap.add_argument("--paint-dpi", type=float, default=None,
                    help="paint the background at this dpi, then enlarge it smoothly to --pattern-dpi. Booths: about 25 "
                         "(background.paintDpi); a booth's background is a smooth gradient, with no detail")
    a = ap.parse_args()
    global DPI, PX_PER_MM, PT_PER_PX
    if a.dpi:
        DPI = a.dpi
        PX_PER_MM = DPI / 25.4
        PT_PER_PX = 72 / DPI

    defaults, fmt = load_format(a.format)
    # Booths (guidelines/print/booths.md section 6, visual designer, 2026-11-27, 2026-12-09 and 2026-12-15): the
    # background is the look's gradient on a canvas (review/booth/booth.js), the PDF's one image, and the look is
    # vector. The gradient is capped at background.maxDpi (100), painted small at background.paintDpi (25),
    # enlarged, given its grain, and exempt from the vendor's dpi.
    booth = None
    if a.format == "booth":
        booth = json.load(open(os.path.join(REPO, "guidelines", "print", "booths.tokens.json")))
        bg = booth["background"]
        a.pattern_dpi = min(a.pattern_dpi or bg["maxDpi"]["$value"], bg["maxDpi"]["$value"])
        a.paint_dpi = a.paint_dpi or bg["paintDpi"]["$value"]
    # Every print format may use the region's standard profile when the printer's spec names none
    # (guidelines/print/ section 1, visual designer, 2026-12-11). The profiles live in booths.tokens.json.
    profiles = booth or json.load(open(os.path.join(REPO, "guidelines", "print", "booths.tokens.json")))
    from_spec = []
    trim = mm_pair(a.trim) if a.trim else fmt.get("trim")
    if a.trim: from_spec.append("finished size")
    bleed = a.bleed if a.bleed is not None else fmt.get("bleed", defaults["bleed"])
    if a.bleed is not None: from_spec.append("bleed")
    safe = a.safe if a.safe is not None else fmt.get("safe", defaults["safe"])
    if a.safe is not None: from_spec.append("safe area")
    panels = [float(x) for x in a.panels.split(",")] if a.panels else fmt.get("panels")
    if a.panels: from_spec.append("panels")
    hidden = a.hidden_bottom if a.hidden_bottom is not None else fmt.get("hiddenBottom", 0)
    # 300 dpi up close, 100 to 150 for large formats (the preset's minDpi), or the vendor's value (visual designer, 2026-11-26).
    min_dpi = a.min_dpi if a.min_dpi else fmt.get("minDpi", defaults["minDpi"])
    large = bool(fmt.get("large"))  # posters A2 and bigger, roll-ups, booths (print.tokens.json)
    if a.min_dpi: from_spec.append("resolution")
    qr_min = fmt.get("qrMin", defaults["qrMin"])
    if a.pdfx: from_spec.append("file format")
    a.pdfx = a.pdfx or "4"
    rgb_only = fmt.get("color") == "rgb"
    if booth and safe is None:
        # Many vendors give no safe area: not a blocker (booths.md section 1, visual designer, 2026-12-09). The
        # print margin keeps content well inside; the checks list the safe area as not from the spec (👀).
        safe = defaults["safe"]
    if not trim or bleed is None or safe is None:
        sys.exit(f"{fmt['name']} has no default size: take the finished size and bleed from the printer's spec "
                 "(--trim, --bleed)" + ("." if booth else ", and the safe area (--safe)."))

    name = a.name or os.path.splitext(os.path.basename(a.page))[0]
    os.makedirs(a.out, exist_ok=True)
    W = round((trim[0] + 2 * bleed) * PX_PER_MM)
    H = round((trim[1] + 2 * bleed) * PX_PER_MM)
    TW, TH = trim[0] * PX_PER_MM, trim[1] * PX_PER_MM
    shape = render.shape_for(TW, TH)  # from the finished size, not trim + bleed
    ref_w, ref_h = layout_shapes()[shape]
    u = min(TW / ref_w, TH / ref_h)
    # The content margin, from the trim: 8% of the short side (the folded panel for brochures),
    # never under 1.5 × the safe area (visual designer, 2026-11-20). The preset's value unless the spec changes the size.
    if a.trim or a.panels or fmt.get("margin") is None:
        short = min(min(panels) if panels else trim[0], trim[1])
        margin = round(0.08 * short, 1)
    else:
        margin = fmt["margin"]
    margin = max(margin, 1.5 * safe)
    # Text in print, pt -> px at 300 dpi (guidelines/print/ section 4).
    type_pt = None
    if fmt.get("title") and fmt.get("supporting"):
        small = a.print_scale == "small"
        type_pt = {"title": fmt["title"], "supporting": fmt["supporting"],
                   "titleMin": fmt.get("titleMin", fmt["title"]), "supportingMin": fmt.get("supportingMin", fmt["supporting"]),
                   "scale": a.print_scale,
                   "titleUsed": fmt.get("titleMin", fmt["title"]) if small else fmt["title"],
                   "supportingUsed": fmt.get("supportingMin", fmt["supporting"]) if small else fmt["supporting"],
                   "titleCover": fmt.get("titleCover", round(1.45 * fmt["title"])),
                   "cardBodyUsed": (fmt.get("cardBodyMin") if small else fmt.get("cardBody"))}
    m_px = {"x": (bleed + margin) * PX_PER_MM, "top": (bleed + margin) * PX_PER_MM,
            "bottom": (bleed + margin + hidden) * PX_PER_MM}
    folds_px = []
    if panels:
        x = bleed * PX_PER_MM
        for w in panels[:-1]:
            x += w * PX_PER_MM
            folds_px.append(x)
    slug = round(10 * PX_PER_MM)  # room outside the bleed for the crop marks
    params = {
        "format": a.format, "w": W, "h": H, "dpi": DPI, "pxPerMm": PX_PER_MM, "bleedPx": bleed * PX_PER_MM,
        "slugPx": slug, "markLenPx": 5 * PX_PER_MM, "markGapPx": 1 * PX_PER_MM, "markWeightPx": 0.25 / PT_PER_PX,
        "margin": {k: v / u for k, v in m_px.items()},  # in the layout's reference px, like the shape margins
        "shape": shape, "u": u,
    }
    if type_pt:
        params["type"] = {"titlePx": type_pt["titleUsed"] / PT_PER_PX, "supportingPx": type_pt["supportingUsed"] / PT_PER_PX,
                          "titleCoverPx": type_pt["titleCover"] / PT_PER_PX,
                          "cardBodyPx": (type_pt["cardBodyUsed"] or type_pt["supportingUsed"]) / PT_PER_PX}

    page = os.path.abspath(a.page)
    root = os.path.abspath(a.root) if a.root else os.path.dirname(page)
    srv = render.serve(root)
    rel = os.path.relpath(page, root).replace(os.sep, "/")
    from urllib.parse import quote
    url = f"http://127.0.0.1:{srv.server_address[1]}/{rel}?w={W}&h={H}&qd-print={quote(json.dumps(params))}"
    # The background layer: delivered at --pattern-dpi, painted at --paint-dpi (same layout in mm, every px
    # value scaled) and enlarged smoothly to the delivered size.
    s_bg = (a.pattern_dpi / DPI) if a.pattern_dpi else 1
    W_bg, H_bg = round(W * s_bg), round(H * s_bg)
    s_paint = (a.paint_dpi / DPI) if a.paint_dpi else s_bg
    W_paint, H_paint = round(W * s_paint), round(H * s_paint)
    params_bg = dict(params)
    for k in ("w", "h", "dpi", "pxPerMm", "bleedPx", "slugPx", "markLenPx", "markGapPx", "markWeightPx", "u"):
        params_bg[k] = params[k] * s_paint
    params_bg["w"], params_bg["h"] = W_paint, H_paint
    if "type" in params:
        params_bg["type"] = {k: v * s_paint for k, v in params["type"].items()}
    url_bg = f"http://127.0.0.1:{srv.server_address[1]}/{rel}?w={W_paint}&h={H_paint}&qd-print={quote(json.dumps(params_bg))}"
    from PIL import Image, ImageChops, ImageDraw
    Image.MAX_IMAGE_PIXELS = None

    # 1. Full render at 300 dpi, the text-free version for contrast, and the measurements.
    full_png = os.path.join(a.out, f"{name}-full.png")
    layer_dir = tempfile.mkdtemp()  # the backdrop: canvas color and images only, for the PDF and the busy check
    backdrop_png = os.path.join(layer_dir, "backdrop.png")
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, "raw.png")
        for target, extra, ww, hh, u0 in ((full_png, "", W, H, url), (full_png[:-4] + ".bg.png", "&qd-bg=1", W, H, url),
                              (backdrop_png, "&qd-layer=backdrop", W_paint, H_paint, url_bg)):
            render.chrome([f"--window-size={ww},{hh + render.EXTRA_H}", f"--screenshot={raw}", u0 + extra])
            if not os.path.exists(raw):
                sys.exit("Chrome made no screenshot")
            Image.open(raw).crop((0, 0, ww, hh)).save(target)
    if (W_paint, H_paint) != (W_bg, H_bg):  # painted small: enlarge smoothly to the delivered size
        Image.open(backdrop_png).convert("RGB").resize((W_bg, H_bg), Image.BICUBIC).save(backdrop_png)
    backdrop_check_png = backdrop_png[:-4] + "-check.png"   # the backdrop at the layout's dpi, for the checks
    Image.open(backdrop_png).resize((W, H)).save(backdrop_check_png)
    dom = render.chrome([f"--window-size={W},{H + render.EXTRA_H}", "--dump-dom", url]).stdout
    berr = re.search(r'data-qd-booth-error="([^"]*)"', dom)
    if berr:   # booths.md section 3: a wrong base color or colorway stops the build
        sys.exit("Blocked: " + html.unescape(berr.group(1)))
    mm = re.search(r'<script type="application/json" id="qd-measure">(.*?)</script>', dom, re.S)
    if not mm:
        sys.exit("No measurements: did the page load? (one .qd-canvas, canvas.js)")
    unesc = lambda t: t.replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
    meas = json.loads(unesc(mm.group(1)))
    pm = re.search(r'<script type="application/json" id="qd-print-measure">(.*?)</script>', dom, re.S)
    pinfo = json.loads(unesc(pm.group(1))) if pm else {"masks": 0, "canvases": 0, "patternFiles": [], "qr": []}
    meas.update(file=os.path.abspath(full_png), page=page, target={"w": W, "h": H, "shape": shape},
                print={"format": a.format, "trimMm": trim, "bleedMm": bleed, "safeMm": safe, "foldsPx": folds_px,
                       "hiddenBottomMm": hidden, "marginMm": margin, "marginPx": m_px, "uPx": u, "dpi": DPI, "type": type_pt})
    json.dump(meas, open(os.path.join(a.out, f"{name}-full.json"), "w"), indent=1)
    # Booth geometry (booths.md section 8): the vendor's keep-clear zones and, when the spec gives them, eye level,
    # floor clearance and QR height, in mm from the top left of the trim, written into the page by the agent:
    # <script type="application/json" id="qd-booth">{"stands": true, "zones": [{"name", "x", "y", "w", "h"}], ...}
    geo = None
    if booth:
        gm = re.search(r'<script type="application/json" id="qd-booth">(.*?)</script>', dom, re.S)
        if gm:
            geo = json.loads(unesc(gm.group(1)))

    # 2. The PDF: trim + bleed + crop marks, at real size, text sharp at any size. A plain backdrop stays a flat
    #    color. Only when there's a pattern, a mask or an image fade does the backdrop go in as one image, painted
    #    at 300 dpi at the printed size, because Chrome's PDF export loses CSS masks.
    color_note = ""
    gs = shutil.which("gs")
    # The profile: the vendor's (--icc) always wins; for a booth whose spec names none, the region's from color.org.
    icc, icc_name, icc_tmp = a.icc, os.path.basename(a.icc) if a.icc else "", None
    if not rgb_only and not a.icc and a.profile:
        icc, icc_name, dl_note = download_profile(a.profile, profiles)
        if icc:
            icc_tmp = os.path.dirname(icc)
            icc_name += f" ({'Europe' if a.profile == 'europe' else 'US'}, downloaded from color.org)"
        else:
            color_note = dl_note
    rgb_pdf = os.path.join(a.out, f"{name}-rgb.pdf")
    painted_backdrop = bool(pinfo["masks"] or pinfo["canvases"] or pinfo.get("fades") or pinfo.get("gradients"))
    backdrop = Image.open(backdrop_png).convert("RGB")
    # Grain and the banding check (guidelines/print/ section 3, visual designer, 2026-12-15): every painted
    # background (gradients, Motion Streaks and other patterns, image fades, a booth's base gradient) gets its 8-bit
    # steps smoothed in smooth areas and grain added before rounding (review/banding.py). The grain starts at the
    # format's (print.tokens.json grain, 2%; booths: background.base.grain) and goes up 0.5% at a time until the
    # banding check passes in the printer's CMYK (or RGB with no profile yet), at most grainMax (4%). Still banded
    # at grainMax: the Banding row fails and the file isn't for the printer.
    band = None
    draft = bool(booth) and DPI < 20   # booth drafts (drafts.dpi, 10): previews only, the final runs the check
    if painted_backdrop and not rgb_only and not draft:
        if banding is None:
            sys.exit("The banding check needs numpy: pip install numpy (guidelines/print/ section 3)")
        base = (booth or {}).get("background", {}).get("base", {})
        start = base["grain"]["$value"] if booth and base.get("grain") else defaults["grain"]
        view = (base.get("viewMm", {}).get("$value", 2000) if booth else
                defaults["viewMmLarge"] if large else defaults["viewMm"])
        ppm_bg = PX_PER_MM * s_bg
        g, _ = banding.choose_grain(backdrop, ppm_bg, view, start, max(start, defaults["grainMax"]), icc)
        backdrop = banding.smooth_and_grain(backdrop, ppm_bg, g, view)
        band = dict(banding.check(backdrop, ppm_bg, view, icc), grain=g, view=view)   # the delivered image itself
    backdrop.save(os.path.join(layer_dir, "backdrop-grain.png"))
    srv.extra = {"/qd-layer/": layer_dir}
    render.chrome(["--no-pdf-header-footer", f"--print-to-pdf={rgb_pdf}",
                   url + "&qd-pdf=1" + ("&qd-backdrop=/qd-layer/backdrop-grain.png" if painted_backdrop else "")])
    if not os.path.exists(rgb_pdf):
        sys.exit("Chrome made no PDF")
    final_pdf = os.path.join(a.out, f"{name}.pdf")
    rich_black = None   # booths: the background's fill colors in the CMYK file, for the check
    if rgb_only:
        shutil.copy(rgb_pdf, final_pdf)
        color_note = "Screen PDF: kept in RGB, as the preset says."
    elif color_note:
        pass  # the profile couldn't be downloaded (said above)
    elif not icc:
        color_note = ("Not for the printer: no printer's profile. This run made only the proof and an RGB PDF "
                      f"for review ({name}-rgb.pdf). Ask the printer for their profile (it's in their spec, e.g. "
                      "FOGRA39 in Europe, GRACoL in the US) and run this again with --icc. Never guess it.")
    elif not gs:
        color_note = GS_INSTALL
    else:
        gs_in = rgb_pdf
        # A colored base (the look's gradient, booths.md section 3, 2026-12-15) is converted by the profile like
        # every other color: no rich black (background.base.richBlack false).
        if booth and booth["background"].get("base", {}).get("richBlack", True) is not False:
            # Rich black (booths.md section 6, visual designer, 2026-12-09): the solid background goes in as the
            # rich black from booths.tokens.json, not the profile's conversion of the screen color (about 300% ink).
            rb, rb_text = rich_black_of(booth, a.profile, a.rich_black)
            rich_black = {"cmyk": rb, "text": rb_text, "marked": 0}
            if rb:
                gs_in = os.path.join(layer_dir, "rich-black.pdf")
                rich_black["marked"] = mark_rich_black(rgb_pdf, gs_in, css_hex(
                    "--qd-color-background-default", os.path.join(REPO, "primitives", "colors", "colors.css")), rb)
        # -dSAFER blocks reading files it isn't told about, the printer's profile included (Ghostscript 9.50 and later):
        # without the permit the conversion fails with "Permission denied".
        cmd = [gs, "-dSAFER", f"--permit-file-read={os.path.dirname(os.path.abspath(icc))}/", "-dBATCH", "-dNOPAUSE",
               "-sDEVICE=pdfwrite", "-dPDFSETTINGS=/prepress",
               "-sColorConversionStrategy=CMYK", "-sProcessColorModel=DeviceCMYK",
               f"-sOutputICCProfile={os.path.abspath(icc)}",
               "-dNoOutputFonts",  # outline all text: the design system's fonts, unchanged, as shapes (visual designer, 2026-11-26)
               f"-dPDFX={'4' if a.pdfx == '4' else 'true'}", f"-sOutputFile={final_pdf}", gs_in]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(final_pdf):
            color_note = "Ghostscript couldn't convert the PDF:\n" + (r.stderr or r.stdout)[-800:]
        else:
            color_note = f"Converted to CMYK with {icc_name} (PDF/X-{a.pdfx})."
            if HAVE_PIKEPDF:
                fills = finish_print_pdf(final_pdf, icc, a.pdfx, name, trim, bleed, rich_black and rich_black["cmyk"])
                if rich_black is not None:  # only when the rich black is on: a colored base has none (crash fix, 2026-12-10)
                    rich_black["fills"] = fills
            elif booth:
                color_note = "pikepdf is needed for a booth's rich black and PDF/X-4 (pip install pikepdf)."
            else:
                # Without pikepdf a flyer or poster still converts, as before 2026-12-09; only the PDF/X-4 output intent
                # and page boxes aren't added.
                color_note += " PDF/X-4 output intent not added: pip install pikepdf for it."

    if icc_tmp:
        shutil.rmtree(icc_tmp, ignore_errors=True)

    # 3. Proof: the piece after cutting, folds dashed, scaled for review.
    full = Image.open(full_png).convert("RGB")
    b_px = round(bleed * PX_PER_MM)
    proof = full.crop((b_px, b_px, W - b_px, H - b_px))
    d = ImageDraw.Draw(proof)
    for fx in folds_px:
        x = fx - b_px
        for y in range(0, proof.height, 40):
            d.line([(x, y), (x, y + 20)], fill=(120, 120, 120), width=3)
    scale = 1600 / max(proof.size)
    if scale < 1:
        proof = proof.resize((round(proof.width * scale), round(proof.height * scale)), Image.LANCZOS)
    proof.save(os.path.join(a.out, f"{name}-proof.png"))
    if booth and geo is not None:
        draw_booth_guides(proof, booth, geo, trim, margin, safe, os.path.join(a.out, f"{name}-guides.png"))

    # 4. Print checks (brand checks: review/check.py on <name>-full.json).
    rows = []
    def row(check, ok, detail):
        rows.append((check, "pass" if ok is True else ("fail" if ok is False else ok), detail))
    defaults_used = [x for x in ("finished size", "bleed", "safe area", "file format") if x not in from_spec]
    if booth:
        row("Design team check", "look", "required for every booth before it goes to the vendor (guidelines/print/booths.md section 1)")
    if fmt.get("status") == "in-progress":  # large format (guidelines/print/, visual designer, 2026-11-20)
        row("Format", "look", f"{fmt['name']} is in progress: large-format rules aren't settled. Treat this as a test and have a designer check it")
    row("Printer's spec", True if not defaults_used else "look",
        "all from the spec" if not defaults_used else
        "from the preset, not the printer: " + ", ".join(defaults_used) + ". Confirm with the printer")
    texts = meas["texts"]
    full_rgb = Image.open(full_png).convert("RGB")
    bg_img = Image.open(full_png[:-4] + ".bg.png").convert("RGB")
    lum = lambda c: (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255

    # Margin: nothing closer to the trim than the format's margin.
    L, T = m_px["x"], m_px["top"]
    R, B = W - m_px["x"], H - m_px["bottom"]
    near = []
    boxes = [(f"\"{t['text'][:24]}\"", t["box"]) for t in texts if not t.get("nested")]
    boxes += [("the logo", l["rect"]) for l in meas["logos"]] + [("the button", b["rect"]) for b in meas["buttons"]]
    boxes += [("a QR code", q) for q in pinfo["qr"]]
    boxes += [("a card", b) for b in pinfo.get("boxes", [])]  # a card's edge stays inside the margins too
    for label, r in boxes:
        if r["x"] < L - 1 or r["y"] < T - 1 or r["x"] + r["w"] > R + 1 or r["y"] + r["h"] > B + 1:
            gap = min(r["x"] - bleed * PX_PER_MM, r["y"] - bleed * PX_PER_MM,
                      W - bleed * PX_PER_MM - r["x"] - r["w"], H - bleed * PX_PER_MM - r["y"] - r["h"]) / PX_PER_MM
            near.append(f"{label} {gap:.1f} mm from the trim")
    row("Margin", not near, f"{margin:g} mm from the trim (at least 1.5 × the {safe:g} mm safe area)" if not near else
        "; ".join(near[:4]) + f" (needs {margin:g} mm)")

    small = [f"\"{t['text'][:20]}\" {t['fontSize'] * PT_PER_PX:.1f} pt" for t in texts if t["fontSize"] * PT_PER_PX < 8]
    row("Text size", not small, "every text 8 pt or more" if not small else "; ".join(small[:4]))

    # Reversed text: light text on a dark background is at least 9 pt and Regular (400) or heavier.
    def rgb_of(css):
        n = re.findall(r"[\d.]+", css or "")
        return tuple(float(x) for x in n[:3]) if len(n) >= 3 else (0, 0, 0)
    rev = []
    for t in texts:
        if t.get("nested") or lum(rgb_of(t.get("color"))) < 0.5:
            continue
        b = t["box"]
        box = (max(0, int(b["x"])), max(0, int(b["y"])), min(W, int(b["x"] + b["w"])), min(H, int(b["y"] + b["h"])))
        if box[2] <= box[0] or box[3] <= box[1]:
            continue
        crop = bg_img.crop(box).resize((16, 16))
        behind = sorted(lum(px) for px in crop.getdata())[len(crop.getdata()) // 2]
        if behind >= 0.5:
            continue
        pt = t["fontSize"] * PT_PER_PX
        if pt < 10 or (t.get("weight") or 400) < 400:  # 10 pt out of rich black (visual designer, 2026-11-26)
            rev.append(f"\"{t['text'][:20]}\" {pt:.1f} pt, weight {t.get('weight')}")
    # Text on a busy background: detail (edge density) behind each text box, in the backdrop (canvas color
    # and images only, so cards and buttons don't count).
    from PIL import ImageFilter
    back_img = Image.open(backdrop_check_png).convert("RGB")
    busy = []
    from PIL import ImageStat
    for t in texts:
        if t.get("nested") or t.get("inBox"):
            continue  # text in a card or box sits on the card, not on the image
        b = t["box"]
        box = (max(0, int(b["x"])), max(0, int(b["y"])), min(W, int(b["x"] + b["w"])), min(H, int(b["y"] + b["h"])))
        if box[2] - box[0] < 8 or box[3] - box[1] < 8:
            continue
        g = back_img.crop(box).convert("L")
        spread = ImageStat.Stat(g).stddev[0]
        g = g.resize((max(8, g.width // 4), max(8, g.height // 4)))
        edges = g.filter(ImageFilter.FIND_EDGES)
        edges = edges.crop((1, 1, edges.width - 1, edges.height - 1))  # the filter marks the crop's own border
        vals = list(edges.getdata())
        density = sum(1 for v in vals if v > 24) / len(vals)
        if density > BUSY or spread > BUSY_STD:
            busy.append(f"\"{t['text'][:24]}\"")
    row("Text on a busy background", not busy, "text sits on calm areas" if not busy else
        "; ".join(busy[:4]) + ". Move it to calm sky: tighten gaps, then --print-scale small, then cut copy")
    row("Reversed text", not rev, "light text on dark is 10 pt or more and Regular or heavier" if not rev else
        "; ".join(rev[:4]) + " (needs 10 pt, Regular or heavier)")
    cross = []
    for fx in folds_px:
        lo, hi = fx - margin * PX_PER_MM, fx + margin * PX_PER_MM
        at = f"the fold {(fx / PX_PER_MM - bleed):.0f} mm from the left edge"
        items = [(f"\"{t['text'][:24]}\"", t["box"]) for t in texts if not t.get("nested")]
        items += [("the logo", l["rect"]) for l in meas["logos"]] + [("the button", b["rect"]) for b in meas["buttons"]]
        for label, r in items:
            if r["x"] < hi and r["x"] + r["w"] > lo:
                cross.append(f"{label} crosses {at}")
    row("Folds", not cross if folds_px else True, "no folds" if not folds_px else
        ("nothing within the safe area of a fold" if not cross else "; ".join(cross[:4])))
    if booth:
        booth_checks(row, booth, geo, meas, pinfo, trim, bleed, PX_PER_MM, PT_PER_PX)
        if geo is not None:
            qr_scan_check(row, geo, pinfo, full_png, DPI)
    elif meas["logos"]:
        lh = meas["logos"][0]["rect"]["h"] / PX_PER_MM
        row("Logo size", lh >= 8.4, f"{lh:.1f} mm tall (at least 8.4 mm)")
    else:
        row("Logo size", False, "no logo")
    pat = []
    if pinfo["masks"]: pat.append(f"{pinfo['masks']} pattern mask")
    # A booth's base gradient (canvas.qd-booth-base, booths.md section 3) isn't a pattern: it's reported on its own.
    pat_canvases = pinfo["canvases"] - pinfo.get("boothBase", 0)
    if pat_canvases: pat.append(f"{pat_canvases} pattern canvas")
    if pinfo["patternFiles"] and not pat: pat.append("files from brand-assets/patterns/")
    if booth and pinfo.get("boothBase"):
        row("Background", True, f"the look's gradient, one image at {a.pattern_dpi:g} dpi (guidelines/print/booths.md section 3)")
    if draft and painted_backdrop:
        row("Banding", "look", "draft: grain and the banding check run on the final file only")
    if band:
        where = f"in the printer's CMYK ({icc_name})" if icc else "in RGB (no printer's profile yet: run again with it)"
        row("Banding", band["pass"],
            (f"smooth: grain {band['grain']:g}%, steps smoothed first; {band['gradientTiles']} gradient areas checked {where}, "
             f"seen from {band['view'] / 1000:g} m" if band["pass"] else
             f"Blocked: {band['bandedTiles']} of {band['gradientTiles']} gradient areas still band {where} at "
             f"{band['grain']:g}% grain, the most allowed (first: {band['worst'].get('channel')} channel, area "
             f"{band['worst'].get('box')} px of the background). Make the gradient span more colors or shorter, "
             "or ask a designer") + " (guidelines/print/ section 3, review/banding.py)")
    if pinfo.get("vectorGradients"):
        row("Vector gradients", "look", f"{pinfo['vectorGradients']} CSS gradient(s) on elements with text stay vector: "
            "the printer's RIP dithers them, not review/banding.py. Check the proof, or move the gradient to the background")
    row("Patterns", True if not pat else "look", "no pattern" if not pat else
        ", ".join(pat) + ": allowed in print (visual designer, 2026-11-26). Check the proof for fringing on fine lines and moiré on dithered patterns; ask before using the pattern mask (guidelines/print/ section 3)")
    row("No button", not meas["buttons"], "no button" if not meas["buttons"] else
        "a button on a print piece: a QR code replaces it (visual designer, 2026-11-26)")
    if pinfo["qr"]:
        bad = []
        for q in pinfo["qr"]:
            side = min(q["w"], q["h"]) / PX_PER_MM
            box = (int(q["x"]), int(q["y"]), int(q["x"] + q["w"]), int(q["y"] + q["h"]))
            px = sorted(lum(p) for p in full_rgb.crop(box).resize((64, 64)).getdata())
            edge = [lum(p) for p in full_rgb.crop((box[0], box[1], box[2], box[1] + 3)).resize((32, 1)).getdata()]
            dark_on_light = px[len(px) // 20] < 0.35 and min(edge) > 0.7
            if side < qr_min - 0.5: bad.append(f"{side:.1f} mm (needs {qr_min:g} mm)")
            if not dark_on_light: bad.append("not dark on light")
        row("QR codes", not bad, f"{qr_min:g} mm or more, dark on light. Test-scan it from the proof" if not bad else "; ".join(bad))
    # Images (visual designer, 2026-11-26): Qbot without a glow (never, since 2026-12-10); headshots when large and sharp; space imagery
    # (any other photo or generated image) only on small prints, and always at 300 dpi. Patterns are painted at
    # the printed size.
    is_qbot = lambda i: "qd-mascot" in (i.get("cls") or "") or "brand-assets/mascot/" in (i.get("src") or "")
    pics = [i for i in meas["images"] if i not in meas["logos"] and not (i.get("src") or "").lower().endswith(".svg")]
    # A QR code (.qd-qr) or a partner's logo (.qd-partner-lockup) can be a PNG, but it isn't imagery.
    not_imagery = lambda i: i.get("inQr") or i.get("inLockup") or "qd-qr" in (i.get("cls") or "")
    is_space = lambda i: not is_qbot(i) and i.get("cls") != "headshot" and not not_imagery(i)
    img_bad, img_look = [], []
    for i in pics:
        nm = os.path.basename(i.get("src") or "image")
        if is_qbot(i) and "qd-mascot--glow" in (i.get("cls") or ""):
            img_bad.append(f"Qbot has a glow ({nm}): Qbot never has a glow or drop shadow")
        if booth:
            # Booths (booths.md section 4, visual designer, 2026-12-09): no photos, screenshots or space imagery,
            # and no Qbot for now. Only a partner logo may be a raster image.
            if is_qbot(i):
                img_bad.append(f"Qbot on a booth ({nm}): not on booths for now")
            elif not not_imagery(i):
                img_bad.append(f"a photo or image on a booth ({nm}): booths have none")
        elif is_space(i) and large:
            img_bad.append(f"space imagery on a large format ({nm}): small prints only")
    pat_dpi = a.pattern_dpi or DPI
    # Booth backgrounds are exempt from the vendor's dpi (booths.md section 6): no warning for them.
    if not booth and a.min_dpi and a.min_dpi > pat_dpi and pinfo["canvases"]:
        img_look.append(f"the vendor asks {a.min_dpi:g} dpi; patterns are painted at {pat_dpi:g} dpi")
    row("Images", False if img_bad else ("look" if img_look else True),
        "; ".join(img_bad + img_look) if img_bad or img_look else
        ("images allowed for this piece" if pics else "no images") + " (guidelines/print/ sections 3 and 5)")
    low = []
    for img in pics:
        if not img.get("naturalWidth"):
            continue
        need = max(min_dpi, 300) if is_space(img) and not booth else min_dpi  # space imagery is always 300 dpi
        shown = img.get("shown") or img["rect"]
        src_w = img.get("sourceWidth") or img["naturalWidth"]  # the cropped part of the file, not the whole file
        dpi = src_w / (shown["w"] / PX_PER_MM / 25.4) if shown["w"] else 0
        if dpi < need:
            low.append(f"the image is {dpi:.0f} dpi, needs {need:g} ({os.path.basename(img['src'])})")
    exempt = f"; the background ({pat_dpi:g} dpi) is exempt (guidelines/print/booths.md section 6)" if booth and pinfo["canvases"] else ""
    row("Image resolution", not low, f"every image {min_dpi:g} dpi or more (space imagery 300){exempt}" if not low else
        "Not doable for now: " + "; ".join(low[:3]) + ". No plain resize")
    # Fonts: all text is outlined before print (visual designer, 2026-11-26), so the printer's file has no fonts left.
    def font_count(pdf):
        if shutil.which("pdffonts"):
            return len(subprocess.run(["pdffonts", pdf], capture_output=True, text=True).stdout.splitlines()[2:])
        return len(re.findall(rb"/Type\s*/Font\b", open(pdf, "rb").read()))
    if os.path.exists(final_pdf) and not rgb_only:
        n = font_count(final_pdf)
        row("Fonts", n == 0, "all text outlined" if n == 0 else f"{n} fonts left in the print file: outline all text")
    else:
        row("Fonts", "look", "text is outlined in the CMYK conversion, which didn't run (see Color)")
    no_profile = not rgb_only and not icc and not a.profile
    # Color is always checked (visual designer, 2026-11-20): without the printer's profile the piece isn't deliverable.
    color_ok = True if (rgb_only or "Converted" in color_note) else False
    color_detail = color_note.split(". ")[0] if no_profile else color_note.split("\n")[0]
    if color_ok and not rgb_only and a.pdfx == "4" and HAVE_PIKEPDF:
        import pikepdf
        with pikepdf.open(final_pdf) as f:
            if "/OutputIntents" not in f.Root or str(f.docinfo.get("/GTS_PDFXVersion", "")) != "PDF/X-4":
                color_ok = False
                color_detail += " Not PDF/X-4: no output intent or PDF/X version in the file."
    if color_ok and rich_black is not None:
        # Booths: exactly one background fill, at the token's rich black in the delivered file (booths.md section 6).
        rb, rb_text = rich_black["cmyk"], rich_black["text"]
        n_rb = sum(1 for f in rich_black.get("fills", []) if rb and f == tuple(rb))
        if not rb:
            color_ok = False
            color_detail += f" Background: no rich black: {rb_text}."
        elif rich_black["marked"] == 1 and n_rb == 1:
            color_detail += f" Background: rich black {rb_text} ({sum(rb) * 100:g}% ink)."
        else:
            color_ok = False
            color_detail += (f" Background: rich black not set ({rich_black['marked']} background fills found, "
                             f"{n_rb} at {rb_text} in the CMYK file; there must be one).")
    row("Color", color_ok, color_detail)
    md = [f"# Print checks: {name}", "", f"{fmt['name']}: {trim[0]} × {trim[1]} mm, bleed {bleed} mm, "
          f"safe area {safe} mm, margin {margin:g} mm"
          + (f", text {type_pt['titleUsed']:g} / {type_pt['supportingUsed']:g} pt" if type_pt else "") + (f", hidden bottom {hidden} mm" if hidden else "") +
          (f", panels {' / '.join(f'{p:g}' for p in panels)} mm" if panels else ""), "",
          "| Check | Result | Detail |", "| --- | --- | --- |"]
    md += [f"| {c} | {'✅' if r == 'pass' else ('❌' if r == 'fail' else '👀')} | {d} |" for c, r, d in rows]
    if low:
        md += ["", "**Not doable for now:** an image is under the format's resolution, so this piece can't be "
               "delivered (guidelines/print/ section 5). Never plain-resize it. " + TOPAZ]
    if color_note and "Converted" not in color_note and not rgb_only:
        md += ["", color_note]
    # Booths: the design team checks every one before the vendor (booths.md section 1, visual designer, 2026-12-15).
    design_check = booth.get("review", {}).get("designCheck", {}).get("$value") if booth else None
    md += ["", "Brand checks: `python3 review/check.py " + os.path.join(a.out, f"{name}-full.json") + "`.",
           f"**{design_check}**" if design_check else "Suggested: have a designer check the proof before it goes to the printer."]
    open(os.path.join(a.out, f"{name}-print.md"), "w").write("\n".join(md) + "\n")
    print("\n".join(md))
    srv.shutdown()
    shutil.rmtree(layer_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
