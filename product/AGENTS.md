# Product (for agents)

`@qdrant/product` is Qdrant's product UI library (design lead, 2026-11-30): the Qdrant Cloud Console and the Qdrant Web UI rebuilt from the [design system](../design-system/) as interactive apps, so the team and agents always get consistent, high-quality product screens for the website, the studio and anything else that shows the product. Labels come from the real product; values are illustrative.

Read these first. Their rules apply here too:

1. The [root `AGENTS.md`](../AGENTS.md).
2. [`design-system/AGENTS.md`](../design-system/AGENTS.md), including which "Never" rules apply to UI.

## What's here

- **`app.tsx`**: `ProductApp`, one product as an app started on a route (`start`), filling its parent, in `data-context="product"` (indigo) and as a container (`@container`), so screens reflow by the app's width. `scroll` lets the screen scroll inside it (the studio); a web page leaves it off so the page's scroll is never caught. `ProductPart` holds one part of the UI on its own (a dialog, a chart, a list) for a card.
- **`screens.tsx`**: every screen and part, with where its labels come from and how to start it. The studio's App tab reads it. **Add a screen or part here when you build one.**
- **`console/`**: the Qdrant Cloud Console. `shell.tsx` (the side menu, with the account switcher and the user), `app.tsx` (the shell around the route's screen), then one file per screen: `clusters.tsx` (the list, its filters and views, and the picked-up card), `cluster.tsx` (header, tabs, Overview), `metrics.tsx`, `api-keys.tsx` (with Create API Key and API Key Created), `backups.tsx` (a cluster's Backups tab and Set up Backup Schedule), `configuration.tsx`, `create-cluster.tsx` (Free Cluster, Dedicated Cluster or Serverless Space), `scale-cluster.tsx`, `hybrid.tsx` and `serverless.tsx` (Serverless Spaces and a space's Overview).
- **`web-ui/app.tsx`**: the Qdrant Web UI (a cluster's Cluster UI): collections, and a collection as a graph with a point open in the Data Panel.
- **`content/`**: the example content, one file per product. Labels verbatim from the product, values illustrative and consistent across screens (the same clusters everywhere).
- **`lib/`**: `route.tsx` (the route state; no URL, no backend), `parts.tsx` (status badges, tags, tabs, the selected tint, icons by name), `select.tsx` (popups that stay inside the product; screens import `SelectContent` from here), `cloud-logo.tsx` (`CloudLogo` for AWS, Google Cloud and Azure; `K3sLogo` for a Hybrid Cloud environment), `logo.tsx`, `json.tsx` and `assets.tsx`.
- **`assets/`**: the product's images (the cloud providers' logos and K3s's, each the maker's own file, never redrawn and never a stand-in icon; design lead, 2026-12-03), SVG only. The studio serves them at `/repo/product/assets/`.

## Rules

- **Labels from the product, never invented.** Take labels, menus, tabs and fields from the live Qdrant Cloud app first (cloud.qdrant.io, signed in; read 2026-11-30), then qdrant.tech's screenshots, the docs' Console screenshots or the product's Figma, and say which in the file's comment and in `screens.tsx`. Values (names, IDs, sizes, dates, curves) are illustrative and live in `content/`. Never add a menu item, tab, field or feature the product doesn't have.
- **Never the product's own look.** The real Console is built on MUI; take its structure and copy, never its components, colors or icons. Use the design system's components, our tokens and Lucide (the nearest icon when the product's isn't Lucide), in `data-context="product"`.
- **Interactive with local state.** The side menu, tabs, rows, selects, sliders, switches and buttons that move between screens work, with example data and no backend. A menu item or tab without a rebuilt screen is there, as in the product, and stays still (`aria-disabled`, no hover). Dialogs open inside the app (`ProductDialog`), never on `<body>`, so they stay in a browser window.
- **Popups stay in the product:** import `SelectContent` from `lib/select.tsx`, never from the design system directly. A container that scales the app wraps it in `PortalHost`.
- **One scale for every screen** (design lead, 2026-12-01): the Console and the Web UI share their sizes, so their screens side by side read at one size: a 13.5rem side menu, the logo 24px tall, menu items and buttons at the design system's small sizes (32px tall, `size="sm"`), a 56px top bar, page titles at `text-2xl`. A new app or shell takes these, never larger ones.
- **One consistent story:** a screen reads its data from `content/` (`clusterById`), so a cluster's name, version and size match on every screen.
- **Containers live in `web/`:** the browser window, card, inset and callout that put a screen on a page are in `web/visuals/` (`browser-window.tsx`, `product-frame.tsx`); the rule is in `web/guidelines.ts`, "Product screens are the whole app in a browser window". A container draws the app at a desktop width (1100px or more) and lets its frame cut it: a phone sees the desktop app, never its narrow layouts (design lead, 2026-11-30). A container keeps its size when the app inside moves to another screen or tab, so the page never jumps; its height is set once, to fit the screen it opens on (design lead, 2026-12-01). A frame that cuts the app (an inset) cuts cleanly: never through a control, the cut edge fading into the frame (`web/visuals/clean-cut.ts`, `useCleanCut`; design lead, 2026-12-01).
- **Check it in the studio's App tab** (`/app`): every screen in dark and light, at desktop and phone width, then where a page uses it (Pages).
