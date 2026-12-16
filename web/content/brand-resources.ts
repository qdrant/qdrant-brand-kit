// /brand-resources/, rewritten from the brand kit (design lead, 2026-12-02: the page shows the kit's logos, colors and
// Mona Sans, and its copy is written from the qdrant-messaging and writing-style skills). The structure is the site's:
// Logo, Colors, Typography and Trademarks, with the same anchors. The facts come from brand-assets/logo/README.md,
// primitives/colors and primitives/typography; the trademark text and the contact address are the site's, word for
// word. Logo files are the kit's own SVGs (brand-assets/logo), served at /repo/brand-assets/logo in the studio; the kit
// keeps SVG only, so the site's PNG downloads are gone.

import type { Link } from "./site"

export type BrandLogo = { name: string; file: string; text: string; background: "dark" | "light" | "pattern" }
export type BrandColor = { name: string; hex: string; text: string; token: string }

export const brandResourcesHeader = {
  title: "Qdrant Brand Resources",
  description: "The Qdrant logo, colors, and typeface, with the rules for using them.",
  nav: [
    { label: "Logo", href: "#logo" },
    { label: "Colors", href: "#colors" },
    { label: "Typography", href: "#typography" },
    { label: "Trademarks", href: "#trademarks" },
  ] as Link[],
}

export const brandLogos = {
  id: "logo",
  title: "Our Logo",
  description:
    "Use the logo exactly as it comes: don't redraw, recolor, stretch, or rotate it, and don't add outlines, shadows, or effects. Keep clear space around it equal to the brandmark's inner cube, and keep it at least 24 px tall on screen.",
  download: "Download SVG",
  downloadPng: "Download PNG",
  logos: [
    { name: "Logo for Dark Backgrounds", file: "qdrant-logo-dark.svg", text: "Red brandmark, white wordmark.", background: "dark" },
    { name: "Logo for Light Backgrounds", file: "qdrant-logo-light.svg", text: "Red brandmark, dark wordmark.", background: "light" },
    { name: "Logo White", file: "qdrant-logo-white.svg", text: "For patterns and images.", background: "pattern" },
    { name: "Logo Black", file: "qdrant-logo-black.svg", text: "All dark, in one color.", background: "light" },
  ] as BrandLogo[],
  markTitle: "Brandmark",
  markDescription: "The brandmark is part of the logo. Wherever the full logo fits, use the full logo.",
  marks: [
    { name: "Brandmark Full Color", file: "qdrant-brandmark-primary.svg", text: "Red, in three tones.", background: "dark" },
    { name: "Brandmark Black", file: "qdrant-brandmark-black.svg", text: "One color, dark.", background: "light" },
    { name: "Brandmark White", file: "qdrant-brandmark-white.svg", text: "One color, white.", background: "dark" },
  ] as BrandLogo[],
}

export const brandColors = {
  id: "colors",
  title: "Colors",
  description:
    "Qdrant is a neutral brand with two accents. Neutrals carry the page, amaranth marks the brand and the main action, and indigo carries patterns, links, and highlights.",
  colors: [
    { name: "Amaranth", hex: "#DC244C", text: "The brandmark and the primary call to action.", token: "amaranth-600" },
    { name: "Indigo", hex: "#544DFF", text: "Patterns, links, nodes, and focus.", token: "indigo-600" },
    { name: "Neutral 950", hex: "#070B11", text: "Dark backgrounds, the default.", token: "neutral-950" },
    { name: "White", hex: "#FFFFFF", text: "Text on dark, and light backgrounds.", token: "neutral-0" },
  ] as BrandColor[],
  supporting:
    "Teal, blue, purple, green, orange, and pink support illustrations, icons, diagrams, and charts. They never fill text blocks or backgrounds.",
}

export const brandTypography = {
  id: "typography",
  title: "Typography",
  description:
    "Our typeface is Mona Sans, in three cuts from one family: Mona Sans Display for headings, Mona Sans for text and interfaces, and Mona Sans Mono for code and data. Headings are set in SemiBold (600) and text in Regular (400), with stylistic sets 5 and 6 on for the double-story a and g.",
  families: [
    { name: "Mona Sans Display", use: "Headings", font: "display" },
    { name: "Mona Sans", use: "Text and interfaces", font: "sans" },
    { name: "Mona Sans Mono", use: "Code and data", font: "mono" },
  ] as { name: string; use: string; font: "display" | "sans" | "mono" }[],
  specimen: ["AaBb", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz", "0123456789 !@#$%^&*()"],
  download: { label: "Download Mona Sans", href: "https://github.com/github/mona-sans/releases" } as Link,
}

// The site's trademark text and contact line, word for word.
export const brandTrademarks = {
  id: "trademarks",
  title: "Trademarks",
  text: [
    "All features associated with the Qdrant brand are safeguarded by relevant trademark, copyright, and intellectual property regulations. Utilization of the Qdrant trademark must adhere to the specified Qdrant Trademark Standards for Use.",
    "Should you require clarification or seek permission to utilize these resources, feel free to reach out to us at [info@qdrant.com](mailto:info@qdrant.com).",
  ],
}
