# Product

`@qdrant/product`: Qdrant's product UI library. The Qdrant Cloud Console and the Qdrant Web UI rebuilt from the [design system](../design-system/) as interactive apps, for product screens on the website and in the studio's App tab. Labels from the real product, values illustrative.

Agents: read [`AGENTS.md`](AGENTS.md).

| Path | What it is |
| --- | --- |
| `app.tsx` | `ProductApp` (a product started on a screen), and `ProductPart` re-exported |
| `part.tsx` | `ProductPart` (one part on its own), without the apps, for a page that shows only a part |
| `screens.tsx` | Every screen and part, with its sources and how to start it |
| `console/` | The Cloud Console: shell, clusters, cluster (overview, metrics, API keys), create cluster, Hybrid Cloud environment, backup schedule, serverless space (preview) |
| `web-ui/` | The Web UI: collections, a collection's graph and a point |
| `content/` | Example content: labels from the product, illustrative values |
| `lib/` | Route state, shared parts, popups, logos, JSON colors |
| `assets/` | The cloud providers' logos (SVG) |
