// /subscribe/ and its confirmation (read 2026-12-02), word for word. The sign-up's title, line and HubSpot form
// (139603372 / 049d96c6-ef65-4e41-ba69-a3335b9334cf: one email field, "Enter your email", Submit). The form sends people
// to try.qdrant.tech/subscribed-typ, whose copy and five reading picks are the confirmation page's (design lead,
// 2026-12-02: qdrant.tech/subscribe-confirmation/ repeats the sign-up, so it takes the thank-you page's copy). The
// astronaut image on the sign-up is left out: the page's pattern takes its place.

import type { Link } from "./site"

export const subscribe = {
  title: "Sign up for Qdrant Updates",
  description: "Stay up to date on product news, technical articles, and upcoming educational webinars.",
  placeholder: "Enter your email",
  submit: "Submit",
  form: { portalId: "139603372", formId: "049d96c6-ef65-4e41-ba69-a3335b9334cf" },
}

export const subscribeConfirmation = {
  title: "Thanks for subscribing.",
  description:
    "You'll now stay updated on product news, technical articles, and upcoming educational webinars. We typically send 1 roundup per month, with the goal of never clogging your inbox. You can unsubscribe at any time. We've curated a few reading materials for you below...get started!",
  reading: [
    { title: "How HubSpot Uses Qdrant", text: "To optimize Breeze AI, its flagship intelligent assistant", href: "/blog/case-study-hubspot/" },
    { title: "Vibe Coding RAG with our MCP server", text: "Putting popular AI coding agents to the test", href: "/blog/webinar-vibe-coding-rag/" },
    { title: "Static Embeddings: should you pay attention?", href: "/blog/static-embeddings/" },
    { title: "Automating Business Processes with Qdrant and n8n", href: "/blog/qdrant-n8n-beyond-simple-similarity-search/" },
    { title: "Best Practices in RAG Evaluation: A Comprehensive Guide", href: "/blog/rag-evaluation-guide/" },
  ] as { title: string; text?: string; href: string }[],
  readMore: "Read more",
  // "Try Qdrant", the band under the picks.
  cta: {
    title: "Try Qdrant",
    description:
      "Qdrant Cloud is the fastest way to get started with Qdrant. Quickly prototype and scale effortlessly for production use cases. 1 GB RAM free cluster with no credit card required.",
    primary: { label: "Get started", href: "https://cloud.qdrant.io/signup" } as Link,
  },
}
