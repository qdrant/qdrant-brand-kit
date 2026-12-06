// qdrant.tech's /services/ (read 2026-12-02), word for word: the hero, the certified partners (their logos, from
// content/brand-logos.ts; Antz AI has no vector logo, so its name stands in), what they help build, how it works and the project form (the site's
// HubSpot form, its fields read from the form).

import { countries, type FormSpec } from "./conversion"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const servicesHero = {
  kicker: "Services",
  title: "Implementation Services for Vector Search and AI",
  description:
    "Need help building with Qdrant? Tell us about your project and we'll match you with a certified implementation partner, selected by use case, industry, and region.",
  primary: { label: "Tell Us About Your Project", href: "#form" } as Link,
}

export const servicesPartners = {
  intro: "Our Certified Implementation Partners",
  logos: [
    { name: "Airnauts", brand: "partners/airnauts" },
    { name: "Antz AI" },
    { name: "Bloomteq", brand: "partners/bloomteq" },
    { name: "dida", brand: "partners/dida" },
    { name: "LAB3", brand: "partners/lab3" },
    { name: "Pento", brand: "partners/pento" },
  ],
}

export const servicesBuild = {
  title: "What We Help You Build",
  description:
    "Our certified partners deliver end-to-end projects on Qdrant, from architecture and prototyping to production rollout and ongoing maintenance.",
  items: [
    {
      icon: "Search",
      title: "Search",
      text: "Semantic, hybrid, and multimodal search over your own data, tuned for relevance at production scale.",
    },
    {
      icon: "FileText",
      title: "Retrieval-Augmented Generation",
      text: "RAG pipelines grounded in your documents, with chunking, embedding, and evaluation built in.",
    },
    {
      icon: "Bot",
      title: "Agentic AI",
      text: "Agents with long-term memory and tool use, backed by fast retrieval over structured and unstructured data.",
    },
    {
      icon: "ThumbsUp",
      title: "Recommendation Systems",
      text: "Personalized recommendations from behavioral and content signals, with real-time updates and cold-start handling.",
    },
    {
      icon: "Activity",
      title: "Anomaly Detection",
      text: "Outlier and pattern detection over high-dimensional data, for fraud and security monitoring.",
    },
    {
      icon: "Container",
      title: "Deployment and Migration",
      text: "Kubernetes and Hybrid Cloud rollouts, performance tuning, and migrations from other vector search systems.",
    },
  ] as Feature[],
}

export const servicesSteps = {
  title: "How It Works",
  description:
    "Qdrant routes your request to the best-fit partner from our ecosystem. Every partner in the program is certified on Qdrant.",
  steps: [
    {
      title: "Tell Us About Your Project",
      text: "Share your use case, the kind of help you need, and your region in the short form on this page.",
    },
    {
      title: "We Match You With a Partner",
      text: "Our Partnerships team reviews your brief and introduces you to a certified partner with relevant experience.",
    },
    {
      title: "You Build With Confidence",
      text: "Your partner scopes and delivers the project, and your Qdrant contact stays involved along the way.",
    },
  ],
}

export const servicesForm = {
  title: "Tell Us About Your Project",
  description:
    "Fill out the form and our Partnerships team will follow up within a few business days. Are you an implementation partner? Apply on our [Partners page](/partners/).",
  form: {
    fields: [
      {
        name: "email",
        label: "Business email",
        type: "email",
        required: true,
      },
      {
        name: "firstname",
        label: "First name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "lastname",
        label: "Last name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "company",
        label: "Company name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "jobtitle",
        label: "Job title",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "country",
        label: "Country/Region",
        type: "select",
        required: true,
        options: countries,
      },
      {
        name: "use_case",
        label: "Use case",
        type: "choices",
        required: true,
        options: [
          "AI Agents",
          "Anomaly Detection",
          "RAG",
          "Recommendation Systems",
          "Search",
          "Other",
        ],
      },
      {
        name: "service_need",
        label: "Service need",
        type: "choices",
        required: true,
        options: [
          "Consultation / Strategy",
          "Implementation",
          "Maintenance",
          "Other",
        ],
      },
      {
        name: "industry_qdrant_services_form",
        label: "Industry",
        type: "select",
        required: true,
        options: [
          "E-commerce & Retail",
          "Media & Entertainment",
          "Travel & Hospitality",
          "Banking/Financial Services & Insurance",
          "Healthcare",
          "Manufacturing",
          "Public Sector",
          "Other",
        ],
      },
      {
        name: "timeline",
        label: "Timeline",
        type: "select",
        options: ["ASAP", "1–3 months", "3–6 months", "Exploring"],
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
      },
    ],
    submit: "Submit",
    note: "Qdrant needs the contact information you provide to us to contact you about our products and services. You may unsubscribe from these communications at any time. For information on how to unsubscribe, as well as our privacy practices and commitment to protecting your privacy, please review our Privacy Policy.",
  } as FormSpec,
}
