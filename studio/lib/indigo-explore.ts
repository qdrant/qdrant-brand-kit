// A bluer indigo, to explore (design lead, 2026-12-03): indigo-600 at HSB hue 242° (Figma) instead of 248° (241° was
// tried first). Each step keeps its OKLCH lightness and chroma and turns 4° toward blue (OKLCH hue 280 to 276 at 600), with the
// chroma lowered only where the color would leave the screen's gamut. Not decided: it's a prototype the studio can
// switch on (lib/prototypes.ts). If it's kept, the values go into primitives/colors/colors.tokens.json (and Figma),
// with the visual designer's yes, and this file goes.

export type IndigoStep = { step: number; today: string; bluer: string }

// Today's hex from primitives/colors (2026-12-03), beside the bluer one.
export const indigoSteps: IndigoStep[] = [
  { step: 50, today: "#EFF2FF", bluer: "#EEF2FF" },
  { step: 100, today: "#E1E7FF", bluer: "#E0E8FF" },
  { step: 200, today: "#C9D1FF", bluer: "#C6D2FF" },
  { step: 300, today: "#A8B2FF", bluer: "#A3B4FF" },
  { step: 400, today: "#8385FF", bluer: "#7B88FF" },
  { step: 500, today: "#695DFD", bluer: "#5E61FF" },
  { step: 600, today: "#6047FF", bluer: "#544DFF" },
  { step: 700, today: "#4A2CD3", bluer: "#4031D5" },
  { step: 800, today: "#3D29A9", bluer: "#352CAA" },
  { step: 900, today: "#352B83", bluer: "#2F2D84" },
  { step: 950, today: "#201A4B", bluer: "#1D1B4C" },
  { step: 975, today: "#100D26", bluer: "#0E0E26" },
]

// HSB hue in degrees, as Figma's color picker shows it.
export function hsbHue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  if (d === 0) return 0
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return Math.round((h * 60 + 360) % 360)
}

// The override: the indigo primitives get the bluer values, and every role colors.css writes as an indigo hex points
// at the step it names, so the design system, the website and the product follow. Brand patterns draw from the token
// JSON on a canvas, so they keep today's indigo.
export const bluerIndigoCss = `
:root {
${indigoSteps.map((s) => `  --qd-color-indigo-${s.step}: ${s.bluer};`).join("\n")}
  --qd-color-brand-indigo: var(--qd-color-indigo-600);
  --qd-gradient-brand: linear-gradient(135deg, var(--qd-color-amaranth-600), var(--qd-color-indigo-600));
  --qd-gradient-headshot: linear-gradient(204deg, color-mix(in srgb, var(--qd-color-indigo-900) 70%, transparent) 7.6%, color-mix(in srgb, var(--qd-color-indigo-400) 70%, transparent) 80.1%);
}
:root,
[data-theme="dark"] {
  --qd-color-secondary: var(--qd-color-indigo-600);
  --qd-color-secondary-subtle: var(--qd-color-indigo-950);
  --qd-color-secondary-text: var(--qd-color-indigo-400);
  --qd-color-dataviz-2: var(--qd-color-indigo-600);
}
[data-theme="light"] {
  --qd-color-secondary-subtle: var(--qd-color-indigo-100);
  --qd-color-secondary-text: var(--qd-color-indigo-700);
}
`
