// /demo/ (read 2026-12-02), word for word: the title and line, the six demos with the site's one filter (category),
// and "Get started for free". Each card's screenshot is a photo of the demo app, kept and loaded from qdrant.tech
// (design lead, 2026-12-02: customer cards and demo screenshots keep their photos).

import type { DirectoryItem } from "./listings"
import type { Link } from "./site"

export type Demo = { id: string; name: string; category: string; text: string; image: string; href: string; github?: string }

export const demoHeader = {
  title: "Qdrant Demos",
  description:
    "Experience firsthand how Qdrant powers intelligent search, anomaly detection, and personalized recommendations, showcasing the full capabilities of vector search to revolutionize data exploration and insights.",
}

export const demos = {
  filterTitle: "Filter and Sort",
  categoryLabel: "Categories",
  // The search field's placeholder, as on the site (read again 2026-12-05).
  searchPlaceholder: "Search demos...",
  allLabel: "All",
  categories: ["Anomaly Detection", "Classification", "Code Search", "Hybrid Search", "Recommendations"],
  clearLabel: "Clear Filters",
  items: [
    { id: "ecommerce-search", name: "E-Commerce Search", category: "Hybrid Search", text: "Hybrid search, personalization, recommendations, and merchandising across a catalog of 5.7M+ products.", image: "https://qdrant.tech/img/demos/demo-4.png", href: "https://ecommerce-search.demos.qdrant.tech/", github: "https://github.com/qdrant-labs/demo-ecommerce-search" },
    { id: "fraud-detection", name: "Fraud Detection", category: "Anomaly Detection", text: "Score every charge against that customer's own history, with evidence behind every fraud alert.", image: "https://qdrant.tech/img/demos/demo-5.png", href: "https://fraud-detection.demos.qdrant.tech", github: "https://github.com/qdrant-labs/demo-fraud-detection" },
    { id: "startup-discovery", name: "Startup Discovery", category: "Hybrid Search", text: "Compare semantic, keyword, and hybrid search over startup profiles, with metadata filters on every query.", image: "https://qdrant.tech/img/demos/demo-0.png", href: "https://demo.qdrant.tech/", github: "https://github.com/qdrant/qdrant_demo" },
    { id: "product-categorization", name: "Product Categorization", category: "Classification", text: "Categorize products automatically as semantic search groups similar descriptions, even when wording differs.", image: "https://qdrant.tech/img/demos/demo-2.png", href: "https://categories.qdrant.tech/", github: "https://github.com/qdrant/goods_categorization_demo" },
    { id: "food-discovery", name: "Food Discovery", category: "Recommendations", text: "Find foods by taste and meaning, with recommendations that adapt to your likes and skips.", image: "https://qdrant.tech/img/demos/demo-1.png", href: "https://food-discovery.qdrant.tech/", github: "https://github.com/qdrant/demo-food-discovery" },
    { id: "semantic-code-search", name: "Semantic Code Search", category: "Code Search", text: "Search the Qdrant codebase by describing what the code does, using MiniLM and UniXcoder embeddings.", image: "https://qdrant.tech/img/demos/demo-3.png", href: "https://code-search.qdrant.tech/", github: "https://github.com/qdrant/demo-code-search" },
  ] as Demo[],
}

// The demos as the filterable index's cards: each with its screenshot, line, category and GitHub link.
export const demoItems: DirectoryItem[] = demos.items.map((d) => ({
  name: d.name,
  title: d.name,
  href: d.href,
  image: d.image,
  text: d.text,
  tag: d.category,
  github: d.github,
  facets: { category: [d.category] },
}))

export const demoGetStarted = {
  title: "Get started for free",
  description: "Turn embeddings or neural network encoders into full-fledged applications for matching, searching, recommending, and more.",
  primary: { label: "Get Started", href: "https://cloud.qdrant.io/signup" } as Link,
}
