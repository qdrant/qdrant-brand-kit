// The diagram kit's sizes (proposal, 2026-11-30, the diagram system v1): one value for each part, so every diagram
// is drawn the same way. Nothing here is decided until the design lead keeps it and its rule is in web/guidelines.ts.

export const SIZE = {
  // Mono labels: 12px, and 10px for a label on a mark inside a dense field.
  label: 12,
  small: 10,
  // The readout chip: 24px tall, 8px side padding, a 5px square mark.
  chip: 24,
  chipPad: 8,
  chipMark: 5,
  // Points: quiet and matched, and the ring around a result.
  point: 1.6,
  match: 2.2,
  ring: 6,
  // A shard is an 18px square.
  shard: 18,
  // Strokes: a hairline, and the one path that matters.
  hair: 1,
  emphasis: 1.5,
  // The open arrowhead.
  head: 6,
}

// Corner radii: chips and cards, containers (collections, nodes), zones.
export const RADIUS = { chip: 4, container: 8, zone: 10 }

// Two dash patterns: a check, a sync or a replica; and a boundary.
export const DASH = { link: [2, 3], boundary: [4, 4] }

// The four frames a diagram is drawn in, each with one phone shape.
export const FRAMES = {
  row: { width: 552, aspect: "552 / 400", phone: "552 / 400" },
  square: { width: 552, aspect: "1 / 1", phone: "1 / 1" },
  wide: { width: 720, aspect: "16 / 9", phone: "4 / 3" },
  band: { width: 1200, aspect: "4 / 1", phone: "3 / 2" },
} as const

export type FrameName = keyof typeof FRAMES
