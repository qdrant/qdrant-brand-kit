// qdrant.tech's /security/ (read 2026-12-02), word for word: the hero, the deployment-model table (the library's
// content/conversion.ts securityMatrix, checked against the page), the isolation and encryption cards, the two
// banners, the enterprise cards, what Qdrant can access, the FAQs and the closing call to action. Icons are the Lucide
// icons the site draws. The enterprise cards' illustrations and the closing banner's rocket aren't used; the
// compliance card shows the home page's compliance badges (web/visuals/home.tsx).

import type { Faq, TableColumn, TableGroup } from "./conversion"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const securityHero = {
  title: "Secure Every Deployment",
  description:
    "Security controls are available across all Qdrant Cloud deployment modes. Hybrid Cloud and Private Cloud add full data isolation for stricter residency and compliance requirements.",
  primary: {
    label: "Explore the Security Docs",
    href: "/documentation/security/",
  } as Link,
  secondary: { label: "Start Free", href: "https://cloud.qdrant.io" } as Link,
}

export const securityIsolation = {
  title: "Data Access Isolation and Encryption",
  description: "For Qdrant Cloud, customers can expect:",
  items: [
    {
      icon: "Container",
      title: "Cluster Isolation",
      text: "Hardened, unprivileged containers, isolated from one another.",
      link: {
        label: "Explore Cluster Isolation",
        href: "/documentation/cloud-security/#managed-cloud",
      },
    },
    {
      icon: "LockKeyhole",
      title: "Encryption in Transit, at Rest",
      text: "Data protected in transit with TLS and storage volumes encrypted at rest. [Premium](/documentation/cloud-premium/) customers can encrypt their data at rest using their own keys.",
      link: {
        label: "See How Encryption Works",
        href: "/documentation/cloud-security/#managed-cloud",
      },
    },
    {
      icon: "SquareActivity",
      title: "Telemetry and Logs",
      text: "Originate from Qdrant cluster, but then are pushed to Qdrant's US management plane.",
      link: {
        label: "Monitor Your Clusters",
        href: "/documentation/cloud/cluster-monitoring/",
      },
    },
    {
      icon: "GlobeLock",
      title: "In-region Data Residency",
      text: "Data in Qdrant clusters stored only in the cluster's deployment region.",
      link: {
        label: "Choose Your Region",
        href: "/documentation/cloud/create-cluster/#create-a-cluster",
      },
    },
  ] as Feature[],
}

export const securityBanners = [
  {
    title: "Read More About Cloud Security",
    link: {
      label: "Read More",
      href: "/documentation/cloud-security/",
    },
  },
  {
    title: "Compare Deployment Modes",
    link: {
      label: "Compare",
      href: "/documentation/cloud-security/",
    },
  },
]

export const securityEnterprise = {
  // The site's section has no heading; this one is for screen readers only (2026-12-03), so the cards' H3s don't
  // fall under "Read More About Cloud Security".
  label: "Enterprise Security",
  cards: [
    {
      title: "Compliance and Certifications",
      text: "Qdrant holds SOC 2 Type 2 and HIPAA certifications. Pull compliance reports directly from the Trust Center. For deployments subject to GDPR, Qdrant provides a Data Processing Agreement covering data protection and privacy commitments. Contact Qdrant to discuss Personal Health Information (PHI) data handling requirements for your deployment.",
      link: {
        label: "Request Reports in the Trust Center",
        href: "https://app.drata.com/trust/9cbbb75b-0c38-11ee-865f-029d78a187d9",
      },
    },
    {
      title: "Audit Logging",
      text: "Audit logging, available on paid clusters, captures operations performed through the Qdrant API, including user and API key attribution, timestamp, target collection, and result of the action.",
      link: {
        label: "Activate Audit Logging",
        href: "/documentation/cloud/configure-cluster/#audit-logging",
      },
    },
    {
      title: "Network Isolation and Private Connectivity",
      text: "Connect your Qdrant Managed Cloud cluster to your VPC using private links, so traffic between your application and the cluster travels over your private network. Private link connectivity is available to Premium customers.",
      link: {
        label: "Learn About Private Connectivity",
        href: "/documentation/cloud-premium/",
      },
      tag: "ONLY AVAILABLE ON PREMIUM TIER",
      icon: "Network",
    },
    {
      title: "Single Sign-On",
      text: "Qdrant Cloud supports enterprise SSO for Premium tier customers, with support for Active Directory/LDAP, ADFS, Azure Active Directory Native, Google Workspace, OpenID Connect, Okta, PingFederate, and SAML.",
      link: {
        label: "Set Up SSO",
        href: "/documentation/cloud-account-setup/#enterprise-single-sign-on-sso",
      },
      tag: "ONLY AVAILABLE ON PREMIUM TIER",
      icon: "KeyRound",
    },
    {
      title: "Access Control and RBAC",
      text: "Qdrant Cloud lets you manage permissions for cloud resources at the collection-level inside the Qdrant Cloud Management Cloud Console.",
      link: {
        label: "Configure RBAC",
        href: "/documentation/cloud-account-setup/role-management/",
      },
      icon: "UserCog",
    },
  ] as Feature[],
}

export const securityAccess = {
  title: "Across All Deployment Modes, Here Is What Qdrant Can Access",
  columns: [
    { label: "Qdrant Cloud", icon: "Cloud" },
    { label: "Hybrid Cloud", icon: "Layers" },
    { label: "Private Cloud", icon: "Server" },
  ] as TableColumn[],
  groups: [
    {
      rows: [
        {
          label: "Infrastructure metrics (CPU, memory, disk)",
          values: [
            "Visible to Qdrant",
            "Visible to Qdrant",
            "Not Visible to Qdrant",
          ],
        },
        {
          label: "Cluster metadata (names, labels, collections)",
          values: [
            "Visible to Qdrant",
            "Visible to Qdrant",
            "Not Visible to Qdrant",
          ],
        },
        {
          label: "Vectors, payloads, queries",
          values: [
            "Stays in your cluster",
            "Stays in your cluster",
            "Stays in your cluster",
          ],
        },
        {
          label: "Database, stored data, API keys, backups, logs",
          values: [
            "Qdrant Infrastructure",
            "Your infrastructure, no Qdrant access",
            "Your infrastructure, no Qdrant access",
          ],
        },
        {
          label: "Integrated management and observability",
          values: ["Available", "Available", "Not available (airgapped)"],
        },
      ],
    },
  ] as TableGroup[],
}

export const securityFaq = {
  title: "FAQs",
  items: [
    {
      question: "Does Qdrant access my data on Qdrant Managed Cloud?",
      answer:
        "On Qdrant Cloud, every storage volume is encrypted at rest. Qdrant does not access any data stored in Qdrant clusters. API keys are stored securely as hashes. The data isolation guarantee covering the database, stored data, API keys, backups, and cluster logs applies to Hybrid Cloud and Private Cloud. Contact Qdrant if your requirements call for that level of isolation.",
    },
    {
      question: "Which controls does a Premium tier account provide?",
      answer:
        "PrivateLink (private VPC connectivity), enterprise SSO, and customer-managed encryption keys (BYOK) are all available to Premium tier customers. Contact Qdrant to enable any of these for your account.",
    },
    {
      question: "Which identity providers does Qdrant Cloud SSO support?",
      answer:
        "Qdrant Cloud enterprise SSO supports Active Directory/LDAP, ADFS, Azure Active Directory Native, Google Workspace, OpenID Connect, Okta, PingFederate, and SAML. SSO is included with the Premium tier and covers Cloud Console sign-in. Requests to clusters still authenticate with Database API keys.",
    },
    {
      question:
        "How do API keys work and can I scope them to specific collections?",
      answer:
        "Api keys default to cluster-wide manage/write permissions, with a read-only option also available. To restrict a key to a subset of collections, select the Collections tab and choose the relevant collections. Set an expiration in days (default is 90) and rotate keys regularly.",
    },
    {
      question: "How does Hybrid Cloud address data residency requirements?",
      answer:
        "Hybrid Cloud provides a similar developer and ops experience to Qdrant Managed Cloud through the Qdrant Cloud console, while keeping the data plane inside your own infrastructure. Qdrant sees only infrastructure metrics in this mode; the database, stored data, API keys, backups, and cluster logs remain inside your infrastructure.",
    },
    {
      question: "What certifications does Qdrant hold?",
      answer:
        "Qdrant holds SOC 2 Type 2 and HIPAA certifications. Pull reports from the Trust Center. For certifications or frameworks not listed there, contact Qdrant directly.",
    },
    {
      question: "Can Qdrant sign a BAA for PHI workloads?",
      answer:
        "Qdrant is HIPAA certified and Business Associate Agreement is available for Qdrant Managed Cloud. For specific PHI handling requirements, contact Qdrant to discuss your situation.",
    },
  ] as Faq[],
}

export const securityCta = {
  title: "Start Building on a Secure Foundation",
  description:
    "Start free and self-serve from the Qdrant Cloud Management Console.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io" } as Link,
  secondary: { label: "Talk to the Team", href: "/contact-us/" } as Link,
}
