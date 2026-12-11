import { countries, type FormSpec } from "./conversion"
import type { Feature } from "./sections"

// The RAG evaluation guide's landing page (/rag/rag-evaluation-guide/), a gated download with an ad still running
// (Dec 10 review: PMM reskins it as a paid page). Copy word for word from landing_page master
// (content/retrieval-augmented-generation/rag-evaluation-guide-*.md, read 2026-12-10); the form's fields from its
// HubSpot form (portal 139603372, read 2026-12-10), the visible ones. One ask: the download. The hero's second
// button (Learn More, /rag/) and the repeated in-section download buttons are left out.

export const ragGuideAsk = { label: "Download the Guide", href: "#form" }

export const ragGuideHero = {
  kicker: "A Comprehensive Guide",
  title: "Best Practices in RAG Evaluation",
  description: "Learn how to assess, calibrate, and optimize your RAG applications for long-term success.",
}

export const ragGuideForm = {
  title: "What you will learn",
  benefitsTitle: "The guide covers:",
  benefits: [
    { title: "Recommended frameworks for comprehensive RAG assessment" },
    { title: "How to identify and solve common RAG performance issues" },
    { title: "Techniques for working with custom datasets" },
    { title: "Essential metrics to monitor during testing, and more." },
  ],
  form: {
    title: "Download the guide",
    fields: [
      { name: "email", label: "Email", type: "email", required: true },
      { name: "firstname", label: "First name", type: "text", required: true, half: true },
      { name: "lastname", label: "Last name", type: "text", required: true, half: true },
      { name: "company", label: "Company name", type: "text", required: true, half: true },
      { name: "jobtitle", label: "Job title", type: "text", required: true, half: true },
      { name: "country", label: "Country/Region", type: "select", options: countries },
    ],
    submit: "Download Now",
  } satisfies FormSpec,
}

export const ragGuideAbout = {
  title: "How to evaluate a RAG system",
  text: "This guide will teach you how to evaluate a RAG system for both accuracy and quality.",
  listTitle: "You will learn to maintain RAG performance by testing for:",
  list: ["Search precision", "Recall", "Contextual relevance", "Response accuracy."],
  subtitle: "Stages prone to errors",
  stages: [
    { title: "Information retrieval", text: "This stage involves searching and fetching relevant information from a knowledge base or external sources.", icon: "TextSearch" },
    { title: "Information augmentation", text: "In this stage, the retrieved information is processed and combined with the original query", icon: "Combine" },
    { title: "Generating responses", text: "Using the augmented information, the language model generates a response to the original query.", icon: "MessageSquareText" },
  ] satisfies Feature[],
}

export const ragGuideWhy = {
  title: "Why evaluate your RAG application?",
  description: "The guide will outline both common issues, as well as recommendations to avoid these pitfalls.",
  items: [
    { title: "Lack of Precision", icon: "Crosshair" },
    { title: "Poor recall", icon: "SearchX" },
    { title: "“Lost in the middle”", icon: "ListOrdered" },
  ] satisfies Feature[],
  frameworksTitle: "Recommended evaluation frameworks",
  frameworksDescription: "In the guide, we explore two popular frameworks that can help simplify your evaluation process.",
  frameworks: [
    { title: "Ragas", text: "Ragas is an open-source framework for evaluating retrieval augmented generation systems." },
    { title: "Arize Phoenix", text: "Arize Phoenix is a tool designed for monitoring and observability in AI systems, including RAG pipelines." },
  ] satisfies Feature[],
}

export const ragGuideDeepDive = {
  title: "Read Qdrant’s Best Practices in RAG Evaluation guide for a deep dive into:",
  items: [
    { title: "Why RAG evaluation is crucial for your AI's success", icon: "BookOpen" },
    { title: "Recommended frameworks for comprehensive assessment", icon: "Layers" },
    { title: "How to identify and solve common RAG performance issues", icon: "Bug" },
    { title: "Techniques for working with custom datasets", icon: "Database" },
    { title: "Essential metrics to monitor during testing", icon: "ChartBar" },
  ] satisfies Feature[],
}

export const ragGuideCta = {
  title: "Learn More",
  description:
    "Learn how to test RAG with questions and answers, evaluate RAG pipelines with custom datasets, and visually deconstruct response generation by reading the guide.",
}
