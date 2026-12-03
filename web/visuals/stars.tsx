"use client"

import { useId } from "react"

import { starsPortraits } from "../content/stars"

// The Qdrant Stars hero (proposal, 2026-12-02): the hero's three portraits from qdrant.tech's /stars/ (photos of
// people, loaded from qdrant.tech), each in an upright hexagon, like the website's nodes, joined by a constellation
// line that draws itself in once, with a few stars at its ends. One SVG, so it scales with its box; the line and the
// stars take the scene colors (--web-scene-glow, --web-scene-bright), the frames the strong line. Holds still,
// already drawn, for reduced motion (web.css, .web-constellation). A portrait that fails to load draws nothing in
// SVG, so its hexagon shows the muted fill beneath it: there's no broken image to fall back from. The clip ids are
// the instance's own (useId), so two on a page don't clash.

const FRAMES = [
  { cx: 248, cy: 178, r: 96 },
  { cx: 104, cy: 252, r: 62 },
  { cx: 392, cy: 100, r: 62 },
]
const STARS: [number, number][] = [
  [34, 150],
  [452, 34],
  [446, 262],
  [170, 40],
]

const hex = ({ cx, cy, r }: { cx: number; cy: number; r: number }) =>
  [
    [cx, cy - r],
    [cx + 0.866 * r, cy - 0.5 * r],
    [cx + 0.866 * r, cy + 0.5 * r],
    [cx, cy + r],
    [cx - 0.866 * r, cy + 0.5 * r],
    [cx - 0.866 * r, cy - 0.5 * r],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(" ")

export function StarsHero() {
  // useId may hold characters a url(#…) reference can't take, so only letters, digits, - and _ are kept.
  const uid = `stars${useId().replace(/[^\w-]/g, "")}`
  const [center, left, right] = FRAMES as [(typeof FRAMES)[number], (typeof FRAMES)[number], (typeof FRAMES)[number]]
  const path = [STARS[0]!, [left.cx, left.cy], [center.cx, center.cy], [right.cx, right.cy], STARS[1]!]
    .map(([x, y]) => `${x},${y}`)
    .join(" ")
  const branch = `${center.cx},${center.cy} ${STARS[2]![0]},${STARS[2]![1]}`
  return (
    <svg
      viewBox="0 0 480 360"
      role="img"
      aria-label="Three of the Qdrant Stars in hexagon frames, joined by a constellation line."
      className="aspect-[4/3] w-[560px] max-w-full"
    >
      <defs>
        {FRAMES.map((f, i) => (
          <clipPath key={i} id={`${uid}-hex-${i}`}>
            <polygon points={hex(f)} />
          </clipPath>
        ))}
      </defs>
      <g fill="none" stroke="var(--web-scene-glow)" strokeWidth={1.25} strokeLinejoin="round">
        <polyline points={path} pathLength={1} className="web-constellation" />
        <polyline points={branch} pathLength={1} className="web-constellation [animation-delay:0.9s]" />
      </g>
      {STARS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 2.5} y={y - 2.5} width={5} height={5} fill="var(--web-scene-bright)" />
      ))}
      {FRAMES.map((f, i) => (
        <g key={i}>
          <polygon points={hex(f)} fill="var(--muted)" />
          <image
            href={starsPortraits[i]}
            x={f.cx - 0.866 * f.r}
            y={f.cy - f.r}
            width={1.732 * f.r}
            height={2 * f.r}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${uid}-hex-${i})`}
          />
          <polygon points={hex(f)} fill="none" stroke="var(--web-line-strong)" strokeWidth={1.5} />
        </g>
      ))}
    </svg>
  )
}
