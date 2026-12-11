// The Qdrant Serverless page of qdrant.tech (/serverless/), for web/pages/serverless.tsx: the relaunch copy (PMM,
// 2026-12-10), from the Dec 1 copy pass in the relaunch brief, before the public beta (early access only). "When to Use It", "When Not to Use It" and the waitlist form are already in the library
// (content/platform.ts's serverlessFit, content/conversion.ts's serverless); this file holds the rest.

import type { Faq } from "./conversion"
import type { Link } from "./site"

export const serverlessHero = {
  kicker: "Early Access",
  title: "Qdrant Serverless: Vector Search for Multitenant Apps With No Capacity Planning",
  description:
    "Give every tenant its own collection, and Qdrant manages the capacity. Create collections, load vectors, and search with the same Query API you use on Qdrant Cloud. Tell us about your workload to join early access.",
  primary: { label: "Join the Waitlist", href: "#form" } as Link,
}

// "What Is Qdrant Serverless?": one passage above the two columns.
export const serverlessWhat = {
  title: "What Is Qdrant Serverless?",
  description:
    "Qdrant Serverless is built for multitenant applications, with no node sizes, shard counts, or capacity to plan. It runs the Qdrant engine, with filterable HNSW, hybrid search, and multivectors through the same Query API. When a tenant outgrows Serverless, you can move it to a dedicated cluster and keep your query code.",
}

export const serverlessFaq = {
  title: "FAQs",
  items: [
    {
      question: "What is serverless vector search?",
      answer:
        "A deployment model where Qdrant provisions and scales capacity for you. You send vectors and queries, and pricing follows your usage. Stored data is an ongoing cost.",
    },
    {
      question: "Which Qdrant features does Serverless include?",
      answer:
        "Search, upserts, and hybrid queries use the same Query API as Qdrant Cloud, with filterable HNSW and multivectors. During early access, Serverless doesn't support collection aliases, snapshots, lookups, schema changes after a collection is created, or updates and deletes by filter.",
    },
    {
      question: "When will it be available?",
      answer:
        "We're opening access in stages, starting with teams from the waitlist, and a public beta follows in early 2027. Join the waitlist and tell us about your workload to be considered for early access.",
    },
    {
      question: "How will pricing work?",
      answer:
        "You'll pay for what you store, write, and read, so stored data is a cost even when tenants are idle. We'll publish prices with the public beta.",
    },
  ] as Faq[],
}
