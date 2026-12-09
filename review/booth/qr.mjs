#!/usr/bin/env node
// QR code for a booth (guidelines/print/booths.md section 4, visual designer, 2026-12-09): only when the requester
// asks for one, for the link they give (never invented).
//
//   node review/booth/qr.mjs "https://github.com/qdrant/qdrant" qr.svg
//
// Writes a vector SVG: black modules on white, with the 4-module quiet zone scanners need, error correction Q
// (about 25% of the code can be damaged or dirty and it still scans). It scales to any size: place it in a
// .qd-qr element and say the link in the page's #qd-booth ("qr": "<link>"), so print.py can scan it back.
//
// The QR library (npm "qrcode", pinned) is installed at run time into a temp folder, never into the repo, like
// the color profiles. If it's already installed (NODE_PATH or a node_modules above), that copy is used.

import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const VERSION = "1.5.4";
const [url, out] = process.argv.slice(2);
if (!url || !out) {
  console.error('Usage: node review/booth/qr.mjs "<link from the requester>" out.svg');
  process.exit(2);
}
if (!/^https?:\/\/\S+$/.test(url)) {
  console.error(`Not a web link: ${url}. Use the full link the requester gave, starting with https://`);
  process.exit(2);
}

function loadQrcode() {
  const here = createRequire(import.meta.url);
  try { return here("qrcode"); } catch {}
  for (const p of (process.env.NODE_PATH || "").split(":").filter(Boolean)) {
    try { return createRequire(join(p, "x.js"))("qrcode"); } catch {}
  }
  const dir = mkdtempSync(join(tmpdir(), "qd-qr-"));
  execFileSync("npm", ["install", "--no-save", "--silent", "--prefix", dir, `qrcode@${VERSION}`], { stdio: "inherit" });
  return createRequire(join(dir, "x.js"))("qrcode");
}

const QR = loadQrcode();
let svg = await QR.toString(url, {
  type: "svg", errorCorrectionLevel: "Q", margin: 4, color: { dark: "#000000", light: "#ffffff" },
});
// Size comes from the page (the .qd-qr box), not the file.
svg = svg.replace(/<svg ([^>]*?)>/, (m, attrs) => {
  attrs = attrs.replace(/\s(width|height)="[^"]*"/g, "");
  return `<svg ${attrs}${/shape-rendering=/.test(attrs) ? "" : ' shape-rendering="crispEdges"'}>`;
});
writeFileSync(out, svg);
console.log(`QR code for ${url} -> ${out}`);
