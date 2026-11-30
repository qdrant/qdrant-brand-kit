# Animations, Illustrations and Graphics

The specifications and recommendations for the website's animated patterns, heroes, illustrations and graphics, as the marketing designer has set them so far (2026-11-23 to 2026-11-30). It gathers in one place what's spread across the code comments, the patterns' rule notes and the hero lab's README.

**Status: exploring.** None of this is a website rule yet. A rule becomes one only when the design lead keeps it, and then it goes into [`web/guidelines.ts`](../../guidelines.ts) with its date, in the same commit. Until then, everything here lives in `web/patterns/explorations/` and shows in the studio as "Exploring".

## Where Things Live

| What | Where |
| --- | --- |
| The three.js runner every scene goes through | [`three/stage.tsx`](three/stage.tsx) |
| Loading a scene as a pattern or a visual | [`three/index.tsx`](three/index.tsx) (`threePattern`, `threeVisual`) |
| What the Graphics share (camera, labels, bars, arcs, planes) | [`three/graphic-kit.ts`](three/graphic-kit.ts) |
| The Graphics, one scene each | [`three/`](three/) (`hybrid-fusion`, `late-interaction-field`, `filtered-route`, `rerank-funnel`, `cluster-config` and its three scenes) |
| The Graphics as patterns, with their rule notes | [`graphics.tsx`](graphics.tsx) |
| The hero space backgrounds (EX-01 to EX-03) | [`hero-space.tsx`](hero-space.tsx), with the lab's code in [`hero-lab/`](hero-lab/) and its own [README](hero-lab/README.md) |
| The colors scenes read | `--web-scene-*` in [`web/styles/web.css`](../../styles/web.css) |

## 1. The Look

### Direction

- **Elevate the brand with what makes Qdrant recognizable:** the astronaut, space, the mascot and the noise. The hexagon is the main element (marketing designer, 2026-11-26; design lead's feedback, 2026-11-27).
- **Bold, premium and authentic, never generic or "AI made"** (2026-11-27). Look for real references and study their interactions and details before building.
- **Space comes from light, type and motion, never glow** ([`design-system/DESIGN.md`](../../../design-system/DESIGN.md)). No bloom, halos or colored shadows, even though three.js makes them easy.
- **Diagrams are true to the docs** (`web/guidelines.ts`, "Graphics are diagrams, true to the docs"): every graphic shows how Qdrant really works, checked against the current documentation. Ids and scores can be illustrative; named numbers, versions and limits come from the docs.

### Readability

- **Text comes first.** A pattern never puts marks under letters: titles, descriptions, small text, stats and buttons stay clear. Discard any option that makes small text hard to read (2026-11-25).
- **Contrast in both themes.** Every scene works in dark and in light, and with both brand colors.

### Motion

- **Slow or still, and subtle** (`web/AGENTS.md`, "Adding a pattern").
- **Hovers are subtle,** in time and in look: a change from one state to another eases over time and softly, never a hard switch (2026-11-26).
- **Easter eggs** may appear on hover, as small rewards (2026-11-26). Qbot's, in a hero, rises once from behind the title, subtle and polished.
- **Scenes follow the pointer, eased:** about a second behind, never snapping. The Graphics lean slightly toward it (0.1 rad across, 0.05 rad up and down).
- **Reduced motion gets one finished frame,** the result, never a blank.

### Colors

- **Every scene reads its colors from the theme** (`--web-scene-*`) and rebuilds when the theme changes.
- **Primary and Secondary:** each pattern can be seen in amaranth (Primary) or indigo (Secondary) in the studio, with a colored dot beside each choice (2026-11-24).
- **Real** (hero space only, 2026-11-29): the colors of a real photograph instead of the brand's, as a third choice. See section 4.

## 2. The Library: three.js

Set up on 2026-11-27 for the animations and illustrations the marketing designer asks for, one by one. Nothing built before is redone in three.js unless asked.

- **Plain three.js** (`three@0.187.0`, the version fixed), not React Three Fiber: lighter, it works the way the existing canvas scenes do, and it leaves out the extras that invite heavy effects.
- **Named imports only,** never `import * as THREE`, so the bundle keeps only what a scene uses.
- **Loaded only where a scene is shown:** three.js (about 150 KB gzipped) and a scene's code never reach a page that doesn't show one.
- **One 3D scene per page, two at most,** where it matters: a hero or a key illustration. Browsers keep about 16 WebGL contexts at once.
- **No PNG or JPG textures:** textures are made in code or come from SVG.
- **It's a second engine.** `web/AGENTS.md` says canvas and WebGL visuals run on `visuals/scene.tsx`, so three.js stays in the explorations folder until the design lead says yes. The dev team builds qdrant.tech in another repo and would have to ship it too, so they should know.

### The Wider Stack (Pattern Motion Recommendations, 2026-11-26)

| Need | Use |
| --- | --- |
| Animated patterns and shaders | The website's own WebGL2 runner, `visuals/scene.tsx` (0 KB added) |
| Real 3D | three.js, on the stage (the recommendations put OGL first; three.js was chosen on 2026-11-27) |
| UI motion (reveals, hovers, sequences) | Motion (`motion/mini`, or `LazyMotion` with `m`), MIT |
| Scroll effects, page transitions, animated gradients | CSS scroll-driven animations, View Transitions, `@property` |
| In-page smooth scroll | `web/lib/smooth-scroll.ts` |

Avoid GSAP (its license isn't open source), Spline and Unicorn Studio (hosted, paid tiers), Rive and Lottie for now (their editors), and Paper Shaders (version 0.0.x, and a common startup look). Use them as references only.

For a better look, the same recommendations add: blue-noise dithering against banding in dark gradients, colors mixed in OKLab, grain that moves with each frame, depth through two or three layers at different speeds, slow seamless loops with stillness most of the time, and hard edges at the screen's full pixel density.

## 3. Performance

Performance is one of the main considerations for every scene (2026-11-27). The budget is 16.7 ms a frame at 60 Hz and 8.3 ms at 120 Hz (recent MacBook Pros and iPhones). Common laptop and phone GPUs are roughly 5 to 10 times slower than the Apple M4 the measurements below were taken on.

### What the Stage Does for Every Scene

- Creates its WebGL context only near the screen (200px ahead) and gives it back, with every geometry, material and texture, when the scene scrolls away. A lost context is rebuilt on a new canvas.
- Draws only while the tab is visible.
- Caps the pixel ratio at 1.5 and asks for the low-power GPU (never `"high-performance"`, which wakes a laptop's second GPU).
- Draws one still frame for reduced motion.
- Skips the render whenever the scene's `frame()` returns `false`, so a scene that waits costs the GPU nothing.
- Runs a still scene (`animate: false`) only while the pointer's lean eases, then stops: no frame loop at all at rest (2026-11-30).

### What Each Scene Must Do

- **Animate on the GPU.** A run (one search, one fusion, one request) is written once into attributes with the time each thing changes; a frame moves one uniform, the seconds into the run.
- **Draw nothing while nothing moves:** while a result holds and the pointer is still, `frame()` returns `false`.
- **Few draw calls:** bars are one `InstancedMesh` and arcs one `LineSegments`, whatever their number.
- **Labels are a few HTML elements** over the canvas, written only when their text or position changes; their widths are read once per text, never between two writes.
- **No full-screen effects stacked,** and slow fields cached: a field that barely moves (the Milky Way, a nebula) is drawn at half resolution into a texture every 0.5 s and blended, while stars and details stay live.
- **An `if`, not `?:`,** around costly shader branches: GPUs often work out both sides of a `?:`.
- **Fade in** once three.js and the fonts are in, never pop in.

### Measured

| Scene | Result |
| --- | --- |
| Hero, Vector galaxy (GPU per frame, 1440 × 620) | 10.9 ms at 2x → 1.8 ms after the changes |
| Hero, Deep field | 5.9 ms at 1.5x → 1.0 ms |
| Hero, Galaxy zoom | 1.2 ms at 2x, already fine |
| Graphic: One-stage filtering | About 9 draw calls a frame at about 76 fps while it plays, 0 while it holds |
| Graphic: Reranking | About 5 draw calls a frame, 0 while it holds |
| Graphics: Cluster Configuration | About 3 draw calls a frame, 0 while it holds |
| Graphics, simple versions | Drawn once, then only while the lean eases |

## 4. Hero Space (EX-01 to EX-03)

Three backgrounds from the marketing designer's hero lab, behind "Hero · Centered with prompt", built on their own runtime (`hero-lab/`). Each takes Primary, Secondary or Real.

### EX-01, Vector Galaxy

- **Space thinned by 30%** (`space: 0.7`): the same stars in the same places, fewer of them, and the Milky Way's glow at that strength (2026-11-27).
- **Reacts only around the planet:** inside an ellipse around the planet and its ring (2.6 × 1.5 radii) the cursor is the query; anywhere else the query rests. No kNN line reaches across the hero.
- **The query and its tag always move together:** when the cursor leaves, the red crosshair and the record tag glide back together over 1.1 s, easing in and out, to one rest spot right of the planet (2026-11-27).
- **Primary:** a subtle amaranth planet (900, 800 and 600 at 0.8), never high contrast, in dark and light (2026-11-27).
- **Gray space in every tone** (`neutralSpace`): only the planet carries the color (2026-11-29).
- **Real:** a rust and brown planet, never sun-yellow, over a warm Milky Way, with stars in real stars' colors, from blue to red-orange, varied and rich (2026-11-29).

### EX-02, Galaxy Zoom

- **Readable numbers:** at most 5 values under the glass, each placed to fit inside it and clear of the others, at about 12px, from a sharp atlas (2026-11-27).
- **White numbers:** neutral-50 on dark, neutral-900 on light (2026-11-27).
- **Primary:** the galaxy, its core, the loupe and its numbers in amaranth, the space in grays.
- **Real:** a spiral galaxy with blue arms and a warm bulge.

### EX-03, Deep Field, Data

- **Primary:** red clouds and constellations; the stars stay white and gray (2026-11-27).
- **Real:** an emission nebula in brown dust, dusty rose and teal, kept away from the brand's red (2026-11-29).

### Flags Still Open

They stretch these rules, and each carries a rule note in the studio: a second engine; text in a pattern (values, the record tag, readouts); glow (halos, the Einstein ring, star spikes); constant motion that closely follows the cursor; and no pause control, while moving content longer than 5 seconds needs one for accessibility.

## 5. Graphics

The website's diagrams rebuilt in three.js, in depth (2026-11-29). They show in the studio's Patterns tab under **Surfaces, Graphics**, so each is seen in a card and opened large.

### How They're Drawn

- **True to the diagram they rebuild:** the same data, computed the same way, and the same labels. Content comes from the page's own files (for example `web/content/resilience.ts`), never invented.
- **An orthographic view from above at an angle** (`isoCamera`), fitted to the card between margins, with room for the lean.
- **Bars, planes and arcs:** scores become bar heights; planes are a faint fill with a hairline; arcs carry a result from where it comes to where it lands.
- **Colors by role:** blocks and planes quiet, connectors in the glow color, the one key result lit in the bright color, something down in the accent.
- **Labels in Mona Sans Mono, uppercase:** result chips on the surface color with a hairline. Only the top result's numbers are written out; the rest is told by height.
- **Labels never cover the drawing.** Place them from the scene's own geometry, on screen: under a row's lowest corner, outward from a cluster's middle, below a plane's front corner, or fading out while a chip covers them. Check them at small card sizes (480px wide).
- **Timing:** a run builds, holds its result, then fades, and starts again with new data. Reduced motion shows the finished result.

### The Seven Graphics

| Graphic | Rebuilds | What it shows | A run |
| --- | --- | --- | --- |
| Hybrid search | Home page, 02 | The top 6 of a sparse (BM25) and a dense (cosine) search on two raised planes, fused by RRF (k = 2, Qdrant's default) into one list in front | About 5 s, holds 5 |
| Multivector | Home page, 03 | 8 query tokens against 20 document tokens as a field of similarity bars, each row's maximum lit and summed (MaxSim); three documents ranked | About 5 s, holds 3, per document |
| One-stage filtering | Home page, 04 | The filterable HNSW index as three layers; the search checks the filter on every neighbor as it goes, skips the points that fail and ends on a match | About 7 s, holds 3 |
| Reranking | Home page, 05 | 100 prefetched candidates as a field; a rerank (ColBERT, a formula or MMR) picks 5, which fall along arcs into the top 5 | About 5 s, holds 5 |
| Replication Factor | Resilience page | Three nodes holding shard replicas; each shard lit in turn with an arc between its two copies | Each shard about 1.4 s |
| Node Count | Resilience page | A client request to three nodes; N2 goes down and the copies of its shards take the request | About 4 s, holds 4 |
| Multi-AZ | Resilience page | The same across three availability zones; a whole zone goes down | About 4 s, holds 4 |

### Simple Versions (2026-11-30)

Each Graphic has a simple version right after it, named "…, simple": **no timeline, the result as one still**, simple but still interesting.

- The finished result of one run, with only the labels that matter: the planes' titles, the field's axes, the filter, or the page's own node and shard labels. No result chips.
- It leans toward the pointer and draws only while that lean eases. The rest of the time it costs nothing.
- It comes from the same scene file as the animated one (its `still` export), so the two never drift apart.
- Replication Factor's simple version lights every copy and all three arcs at once, since the point is that every shard has a copy.

## 6. Checking a Scene

1. In the studio's Patterns tab: dark and light, Primary and Secondary (and Real where offered), in the card and opened large, and at a small card width (480px).
2. Labels: none over the drawing, none under other text, at every size.
3. Count draw calls while it plays and while it holds; it should draw nothing while nothing moves.
4. Reduced motion: one finished frame.
5. `pnpm lint`, `pnpm typecheck` and `pnpm build` before committing.

## 7. Open Questions for the Design Lead

- **The engine:** three.js and the hero lab's runtime are second engines next to `visuals/scene.tsx`.
- **Text in a pattern:** the Graphics and heroes hold labels; `web/patterns/types.ts` says a pattern never holds text.
- **Surfaces or visuals:** the Graphics are surface patterns for now, not visuals a section's visual slot takes.
- **Label size:** the Graphics' labels are 10px; the diagrams' rule says 12px.
- **The key result's color:** the rule marks it in amaranth; the Graphics light it in the bright color (indigo in Secondary).
- **Real colors:** outside the brand's palette, by design.
- **Hero space:** glow, constant motion and a pause control (section 4).
