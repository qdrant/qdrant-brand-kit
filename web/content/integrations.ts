// qdrant.tech's /integrations/ (read 2026-12-02), word for word: the header and the directory are the library's
// (content/listings.ts: integrationsHeader, integrationDirectory, all 81 integrations); this file adds the request
// form (the site's HubSpot form, its fields read from the form). Integrations are their names until their makers'
// SVG logos are in the repo.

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
        required: true,
      },
      {
        name: "lastname",
        label: "Last Name",
        type: "text",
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
        required: true,
      },
      {
        name: "jobtitle",
        label: "Job Title",
        type: "text",
      },
      {
        name: "category",
        label: "Category",
        type: "select",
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
      },
    ],
    submit: "Submit",
  } as FormSpec,
}
