// qdrant.tech's /security/incidents/ (read 2026-12-15), word for word: the title, the intro, and every advisory in
// "All Advisories". Links are marked [text](href).

import type { Resource } from "./listings"

export const securityIncidentsHeader = {
  title: "Security Incidents",
  description:
    "We publish an advisory here for every security incident that affects Qdrant Cloud or other Qdrant products. Each advisory says who is affected, what we've done, and what you should do, and we update it as our investigation goes on. When a change requires action from you, we also email you directly.\n\nTo report a vulnerability, see our [Bug Bounty Program](/security/bug-bounty-program/). For questions about an advisory, contact [Qdrant Support](/documentation/support/).",
}

// Each advisory's status leads its card in the blue chip with its dot, as the live page's badge; its dates are the
// facts under it.
export const securityAdvisories = {
  title: "All Advisories",
  items: [
    {
      type: "Investigation ongoing",
      chip: "blue",
      icon: "ShieldExclamationPoint",
      title: "Security Incident Affecting Qdrant Cloud",
      meta: [
        { label: "Detected", value: "December 3, 2026" },
        { label: "Last updated", value: "December 14, 2026" },
      ],
      href: "/security/incidents/qdrant-cloud-december-2026/",
    },
  ] satisfies Resource[],
}
