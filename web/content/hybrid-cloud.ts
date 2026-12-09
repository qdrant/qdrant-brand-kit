// The Qdrant Hybrid Cloud page of qdrant.tech (/hybrid-cloud/, read 2026-11-26 from the site's source), word for
// word, for web/pages/hybrid-cloud.tsx. The steps are content/sections.ts's hybridSteps (with the description in
// full here), the architecture content/platform.ts's hybridArchitecture, and the FAQs content/conversion.ts's
// hybridFaq; this file holds the rest.

import type { Link } from "./site"
import type { Feature } from "./sections"

export const hybridHero = {
  kicker: "Hybrid Cloud Deployment",
  title: "Run Qdrant Inside Your Own Infrastructure, Managed by Qdrant Cloud",
  description:
    "Get the managed experience of Qdrant Cloud while your data stays in your infrastructure. The data plane runs in your own Kubernetes cluster on AWS, GCP, Azure, or any conformant distribution, so you can meet your residency and compliance requirements.",
  primary: { label: "Talk to Us", href: "/contact-us/" } as Link,
  secondary: {
    label: "Start Free",
    href: "https://cloud.qdrant.io/signup",
  } as Link,
  trust: [
    {
      label:
        "Manage every cluster from the central Qdrant Cloud control plane.",
      icon: "LayoutDashboard",
    },
  ],
}

// "Fully Managed, Without Access to Your Data": the large card and the three beside it.
// Proposal (PMM, 2026-12-09): a result card per Hybrid Cloud customer, each linked to its case study, in place of a
// logo row (three logos read thin). Each name has a published case study, a won Hybrid Cloud deal in Salesforce
// (Deployment Type), and live clusters on contract. Every figure is from the linked case study. GoodData's case study
// doesn't name Hybrid Cloud, so its card doesn't either. Waiting on a case study: Discord (in review), Poshmark,
// ServiceNow, Deloitte.
export const hybridResults = {
  title: "Enterprise Teams Run Qdrant on Infrastructure They Control",
  cards: [
    { company: "Bayer", logo: "bayer", value: "135M points on four nodes", text: "Bayer serves 116,000 employees from a four-node Hybrid Cloud cluster, with data kept inside its own certified cloud.", href: "/blog/case-study-bayer/" },
    { company: "FAZ", logo: "faz", value: "14M+ vectors indexed", text: "FAZ searches 75 years of journalism with hybrid search and more than 60 metadata fields, on infrastructure it controls.", href: "/blog/case-study-faz/" },
    { company: "GoodData", logo: "gooddata", value: "Search within 100 ms", text: "GoodData deployed Qdrant in Kubernetes with the official Helm chart and returns semantic search results within 100 milliseconds.", href: "/blog/case-study-gooddata/" },
  ],
}

export const hybridFeatures = {
  kicker: "Why Teams Choose Hybrid Cloud",
  title: "Let Qdrant Manage the Clusters While Your Data Stays in Your Environment",
  description:
    "Run the data plane in your own cloud account or on-premises data center and let Qdrant Cloud manage the clusters.",
  large: {
    icon: "LayoutDashboard",
    title: "Provision, scale, and monitor from the Qdrant Cloud Console.",
    text: "Provision and manage Hybrid Cloud clusters from the same Qdrant Cloud Console you use for fully managed clusters.",
    link: {
      label: "Start Free on Managed Qdrant Cloud",
      href: "https://cloud.qdrant.io/signup",
    },
  } as Feature,
  small: [
    {
      icon: "ShieldCheck",
      title:
        "Keep vectors, indexes, and backups inside your own infrastructure.",
      text: "Your data plane runs in your environment. Qdrant Cloud receives only operational metadata: cluster health and resource usage, your Kubernetes configuration, and collection names and counts. User data stays in your environment.",
    },
    {
      icon: "Split",
      title: "Know which parts you own and which parts Qdrant operates.",
      text: "You run the Kubernetes environment, storage, and load balancer. Qdrant configures and manages your Qdrant clusters. The diagram below shows each part.",
    },
    {
      icon: "Container",
      title:
        "Deploy into EKS, GKE, AKS, or any other standard-compliant Kubernetes cluster.",
      text: "Hybrid Cloud supports any conformant Kubernetes distribution, so you bring the cluster you already operate.",
    },
  ] as Feature[],
}

// "Set Up Your Hybrid Cluster in a Few Steps From the Console": its description in full and its two actions.
export const hybridSetup = {
  description:
    "Contact Sales to enable Hybrid Cloud, then connect your Kubernetes environment from the console. After that, manage your clusters as you would in Qdrant Cloud.",
  primary: { label: "Talk to Us", href: "/contact-us/" } as Link,
  secondary: {
    label: "See the Quickstart",
    href: "/documentation/hybrid-cloud/hybrid-cloud-setup/",
  } as Link,
}

// "Hybrid Cloud Puts Kubernetes Operations in Your Hands": one row, its two paragraphs as its text and a point.
export const hybridFit: Feature = {
  tag: "What You Get",
  title: "Hybrid Cloud Puts Kubernetes Operations in Your Hands",
  text: "Hybrid Cloud fits when data residency or compliance requires vectors to stay in your infrastructure and a platform team operates your Kubernetes environment. You run and pay for the underlying infrastructure.",
  points: [
    {
      text: "For teams new to Kubernetes, or teams whose goal is lower operational overhead, a fully managed Qdrant Cloud cluster is the better starting point.",
    },
  ],
}

export const hybridCta = {
  title: "Run Managed Qdrant Clusters in the Kubernetes You Already Operate",
  description:
    "Connect the Kubernetes cluster you already run and let Qdrant manage your vector search clusters there.",
  primary: { label: "Talk to Us", href: "/contact-us/" } as Link,
  secondary: {
    label: "Start Free",
    href: "https://cloud.qdrant.io/signup",
  } as Link,
}
