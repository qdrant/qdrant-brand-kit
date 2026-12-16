// qdrant.tech's /security/incidents/ (read 2026-12-15), word for word: the title, the intro, and every advisory in
// "All Advisories". Links are marked [text](href).

import type { ProseBlock, Resource } from "./listings"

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

// The advisory's own page, qdrant.tech/security/incidents/qdrant-cloud-december-2026/ (read 2026-12-15), word for word,
// with its bold and its one link; straight apostrophes for the site's curly ones. The update history is the callout
// under the title, as the live page's box; who is affected is a list led by each product in bold.
export const securityIncidentDec2026 = {
  title: "Security Incident Affecting Qdrant Cloud",
  status: { label: "Investigation ongoing", tone: "blue" as const },
  facts: [
    { label: "Detected", value: "December 3, 2026" },
    { label: "Last updated", value: "December 14, 2026" },
  ],
  back: { label: "All security advisories", href: "/security/incidents/" },
  blocks: [
    {
      type: "note",
      text: "**Update History**",
      items: [
        "**December 14, 2026:** Corrected our earlier statements on containment and credential rotation. Added what we know about affected deployments and customer data.",
        "**December 4, 2026:** Initial notice to customers.",
      ],
    },
    { type: "h2", id: "summary", text: "Summary" },
    { type: "p", text: "On December 3, 2026, we detected unauthorized access to parts of the infrastructure that runs Qdrant Cloud. We notified customers on December 4, 2026." },
    { type: "p", text: "**As of December 14, 2026, we have found no evidence that the attacker still has access to our systems or that the attacker accessed data stored in customer clusters.**" },
    { type: "p", text: "Our investigation continues. We'll update this page as we confirm findings and will email you about any material change." },
    { type: "h2", id: "what-you-should-do-now", text: "What You Should Do Now" },
    { type: "p", text: "As a precaution, we recommend that you:" },
    {
      type: "list",
      items: [
        "Rotate the database API keys of your Qdrant Cloud clusters",
        "Rotate your Qdrant Cloud management API keys",
        "Rotate any credentials you've shared with us in support tickets, such as API keys, tokens, or passwords",
        "Review the users who have access to your account",
        "Turn on multi-factor authentication if you haven't already",
        "Restrict access to your clusters to known IP ranges where possible",
        "Treat unexpected messages about this incident with caution, especially requests for payments or changes to bank details, and verify them through a channel you already know",
      ],
    },
    { type: "p", text: "**We'll never ask you for passwords, API keys, or other credentials in connection with this incident.** Treat any such request as suspicious, even if it appears to come from Qdrant." },
    { type: "h2", id: "who-is-affected", text: "Who Is Affected" },
    {
      type: "list",
      items: [
        "**Qdrant Cloud.** The attacker gained access to parts of the infrastructure that runs Qdrant Cloud and our directory of Qdrant Cloud users. The names and email addresses of registered users may have been copied. For some clusters, the attacker read configuration details such as cluster name and region. These details don't include any data stored in the clusters.",
        "**Hybrid Cloud.** Your clusters run in your own infrastructure. Our review has found no unauthorized uploads or deletions of images in our container registry.",
        "**Private Cloud.** Private Cloud deployments run entirely in your own infrastructure and aren't managed through the affected systems. Our review has found no unauthorized uploads or deletions of images in our container registry.",
      ],
    },
    { type: "h2", id: "correction", text: "Correction to Our Earlier Updates" },
    { type: "p", text: "We previously said that the incident was contained on December 6, 2026, and that credential rotation was complete. Both statements were premature. The attacker continued trying to access our systems after December 6, and we've found no evidence that these attempts reached customer accounts." },
    { type: "h2", id: "what-weve-done", text: "What We've Done" },
    {
      type: "list",
      items: [
        "Revoked the compromised access and rotated administrative credentials",
        "Further restricted network access to the affected infrastructure",
        "Expanded security logging and monitoring across our infrastructure",
        "Worked with the incident response teams of our cloud partners",
        "Reviewed the available access logs of customer clusters that run in our infrastructure",
        "Contacted customers directly where our findings required it",
        "Notified the Berlin Commissioner for Data Protection and Freedom of Information and the German Federal Office for Information Security (BSI), and kept both informed of our findings",
      ],
    },
    { type: "h2", id: "faq", text: "Frequently Asked Questions" },
    { type: "h3", id: "will-i-be-told", text: "Will I Be Told If My Data Is Affected?" },
    { type: "p", text: "Yes. If our investigation finds that your clusters or your data require action from you, we will contact you directly." },
    { type: "h3", id: "already-contacted-support", text: "I've Already Contacted Support About This Incident. Do I Need to Do Anything?" },
    { type: "p", text: "No. We're working through every open ticket. For a new question, contact [our support team](/documentation/support/) and we'll get back to you." },
  ] satisfies ProseBlock[],
}
