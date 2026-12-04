// DRAFT, not site copy: the Vector Search Engine page (/qdrant-vector-database/) for the relaunch, for review only
// (PMM, 2026-12-04). From the Homepage Brief review (Dec 3: "redo the vector database page with the visuals we talked
// about, easy to understand") and Meina and Daniel's 1:1 (Dec 3): the page serves two readers, so it makes the general
// case for vector search first (for the buyer who needs the value), then shows what is unique to Qdrant (filters,
// multivectors) in tabs that advance on their own and on click, each flipping between concept and results in action.
// All copy here is UNREVIEWED; the feature rows reuse the home draft's (content/home-relaunch.ts), checked against the
// docs Dec 1. The API tools moved here from the home page (Dec 3).

import type { Feature } from "./sections"
import { relaunchWhy } from "./home-relaunch"

export const vectorHero = {
  title: "Search by Meaning With the Qdrant Vector Search Engine",
  description:
    "Qdrant turns your data into vectors and returns the closest matches by meaning, with the filters, hybrid search, and reranking your app needs.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
  note: { text: "Building now?", link: { label: "Read the Quickstart", href: "/documentation/quickstart/" } },
}

// The general case, for the reader who is new to vector search. Facts: docs concepts/vectors, concepts/indexing.
export const howItWorks = {
  title: "Find What Users Mean in Text, Images, and Audio",
  description: "Vector search compares meaning, so users find the right result in their own words.",
  items: [
    { icon: "Shapes", title: "Turn Data Into Vectors", text: "An embedding model maps text, images, or audio to vectors, and similar meanings land close together." },
    { icon: "Network", title: "Index Vectors for Fast Search", text: "Qdrant builds an HNSW graph, so a query reaches its nearest neighbors after comparing a small share of the vectors." },
    { icon: "ListOrdered", title: "Return the Closest Matches", text: "Qdrant returns each result with its score and its JSON payload, ready for your app, your RAG pipeline, or your agent." },
  ] as Feature[],
}

// What Qdrant adds: the home draft's five rows as tabs, each linking to its docs page (the home rows link here).
const docs = [
  "/documentation/search/filtering/",
  "/documentation/search/hybrid-queries/",
  "/documentation/manage-data/vectors/#multivectors",
  "/documentation/search/search-relevance/",
  "/documentation/manage-data/quantization/",
]
export const engineTabs = {
  title: "Tune Each Stage of Retrieval Inside the Engine",
  description: "Pick a stage, or let the tabs walk you through them. Flip any visual between the concept and results in action.",
  items: relaunchWhy.rows.map((row, i): Feature => ({ title: row.title, text: row.text, link: { label: "Read the Docs", href: docs[i] ?? "/documentation/" } })),
}

// From the home draft's Builders section (Dec 3: the API tools move to a more fitting page).
export const vectorBuilders = {
  title: "Build With the API and Tools You Know",
  description: "Use REST, gRPC, or the official clients, explore data in the Web UI, and create embeddings in Qdrant Cloud.",
  items: [
    { title: "Use the API in Your Language", text: "Call Qdrant over REST or gRPC, or with an official client such as Python or TypeScript.", link: { label: "Explore the API Docs", href: "https://api.qdrant.tech/api-reference" } },
    { title: "Explore Your Data in the Web UI", text: "Browse collections, run vector and filter queries, and inspect results in a visual interface.", link: { label: "Read the Web UI Docs", href: "/documentation/web-ui/" } },
    { title: "Create Embeddings in Qdrant Cloud", text: "Generate text and image embeddings inside your Qdrant Cloud cluster.", link: { label: "Read About Cloud Inference", href: "/cloud-inference/" } },
  ] as Feature[],
}

export const vectorCta = {
  title: "Run Your First Vector Search",
  description: "Create a free cluster on Qdrant Cloud, or run the open-source engine with Docker.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Read the Quickstart", href: "/documentation/quickstart/" },
}
