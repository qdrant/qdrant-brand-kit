// qdrant.tech's /integrations/ (read 2026-12-02), word for word: the header and the directory are the library's
// (content/listings.ts: integrationsHeader, integrationDirectory, all 81 integrations); this file adds the request
// form (the site's HubSpot form, its fields read from the form). Integrations show their logos (content/brand-logos.ts)
// where the company has a vector file; the others show their names.

import type { FormSpec } from "./conversion"

export const integrationsRequest = {
  title: "Request an integration",
  description:
    "Missing a tool you rely on, or building one that should work with Qdrant? Tell us which one and we'll get back to you.",
  form: {
    fields: [
      {
        name: "what_type_of_integration",
        label: "What brings you here?",
        type: "radio",
        required: true,
        options: [
          "I want to use a tool with Qdrant",
          "I represent a technology provider",
        ],
      },
      {
        name: "firstname",
        label: "First Name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "lastname",
        label: "Last Name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "email",
        label: "Work Email",
        type: "email",
        required: true,
      },
      {
        name: "company",
        label: "Company Name",
        type: "text",
        half: true,
        required: true,
      },
      {
        name: "jobtitle",
        label: "Job Title",
        type: "text",
        half: true,
      },
      {
        name: "category",
        label: "Category",
        type: "select",
        half: true,
        required: true,
        options: [
          "Embeddings",
          "Framework",
          "Data management / pipelines",
          "Platform / low code",
          "Observability",
          "Other",
        ],
      },
      {
        name: "tool_or_product_name",
        label: "Tool or product name",
        type: "text",
        half: true,
      },
    ],
    submit: "Submit",
  } as FormSpec,
}
