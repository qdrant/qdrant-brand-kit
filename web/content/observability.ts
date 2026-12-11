// qdrant.tech's /observability/ (read 2026-12-10), word for word, for the page built from the library
// (pages/observability.tsx): the hero, why it matters, the banner, what you can see, the table by deployment, the FAQs
// and the closing call to action. Icons are the Lucide icons the site draws. The site's chart image (observability-
// chart.png) and its closing rocket illustration aren't used: the page shows the Console's Metrics tab from the product
// library instead (web/visuals/observability.tsx). Left out: the banner's "What You Get" kicker (a band has no kicker).
// The table's two paragraphs above it are its header's description, a blank line apart.

import type { Cell, Faq, TableColumn, TableGroup } from "./conversion"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const observabilityHero = {
  kicker: "Qdrant Cloud Observability",
  title: "See Exactly What Your Cluster Is Doing",
  description:
    "Qdrant Cloud exposes query latency, throughput, and infrastructure metrics in OpenMetrics format. Point Prometheus, Grafana, Datadog, or another observability tool at these endpoints to track performance against your RPS targets and catch degradation early, or view baseline CPU, memory, and disk usage directly in the Qdrant Cloud Console.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io" } as Link,
  secondary: { label: "Explore the Docs", href: "https://qdrant.tech/documentation/cloud/inference/" } as Link,
}

export const observabilityWhy = {
  header: {
    kicker: "Why It Matters",
    title: "Ship Retrieval You Can Measure and Tune",
    description: "Tune cluster performance with real-time visibility into query latency and throughput.",
    action: {
      label: "Tune Latency and Throughput",
      href: "https://qdrant.tech/documentation/ops-optimization/optimize/#balancing-latency-and-throughput",
    },
  },
  items: [
    {
      icon: "SlidersHorizontal",
      title: "Tune latency and throughput together.",
      text: "Watch request latency histograms and requests per second side by side, then push throughput until you find the real ceiling for your workload.",
    },
    {
      icon: "Activity",
      title: "Iterate on quantization with a clear signal.",
      text: "Latency and resource metrics update as you adjust quantization settings, so each experiment gives you a measurable before and after.",
    },
    {
      icon: "LayoutDashboard",
      title: "Compare workloads on one metrics view.",
      text: "Track request volume, pending operations, and hardware usage per collection, so you can see which workload is consuming resources and allocate capacity deliberately.",
    },
  ] as Feature[],
}

export const observabilityStack = {
  title: "Your Observability Stack Works with Qdrant Cloud",
  description:
    "Qdrant Cloud exposes metrics in standard OpenMetrics format, so nearly every observability tool can consume them, including Prometheus, Grafana, DataDog.",
  primary: {
    label: "Set Up Prometheus Scraping",
    href: "https://qdrant.tech/documentation/cloud/cluster-monitoring-prometheus/",
  } as Link,
}

// What you can see: the first card beside the chart (the page shows the Console's metrics there), with the link
// under the chart, then the other three.
export const observabilityVisibility = {
  header: { kicker: "What You Can See", title: "Full Visibility Into Your Cluster" },
  lead: {
    icon: "FolderSearch",
    title: "Per-collection visibility.",
    text: "If your collection uses multi-vector representations for late-interaction retrieval, Point counts, vector counts, pending optimizations, and per-collection hardware metrics are labeled by collection, so a spike can be traced back to the workload causing it, including on clusters running many tenants or workloads.",
    link: { label: "Check out Alerting", href: "https://qdrant.tech/documentation/cloud/cluster-monitoring/#alerts" },
  } as Feature,
  items: [
    {
      icon: "SquareActivity",
      title: "Query latency and throughput signals",
      text: "Request duration histograms, averages, min/max, and per-service load balancer timings, plus total and failed request counters for tracking RPS and error rates.",
    },
    {
      icon: "Gauge",
      title: "Built-in metrics in the Console",
      text: "CPU, memory, and disk usage are available in the Qdrant Cloud Console.",
    },
    {
      icon: "BellRing",
      title: "Alerting that's already on",
      text: "Qdrant Cloud monitors cluster health for you on Managed Cloud and Hybrid Cloud, memory, disk, node status, and CPU balance, and emails you automatically when something needs attention.",
    },
  ] as Feature[],
}

export const observabilityDeployment = {
  header: {
    title: "Observability That Fits Your Deployment",
    description:
      "Qdrant Cloud surfaces infrastructure and request-level metrics.\n\nApplication-layer tracing, LLM call chains, and end-to-end retrieval quality scoring sit above the database layer and require a separate tool connected to your application code. If you are sizing a complex multi-tenant observability setup or need custom alerting rules validated against your specific workload, contact Qdrant to discuss your architecture.",
    action: { label: "Talk Through Your Architecture", href: "https://qdrant.tech/contact-us/" },
  },
  // The site's column marks, as Lucide icons: the Qdrant mark for Managed Cloud is the library's Cloud.
  columns: [
    { label: "Managed Cloud", icon: "Cloud" },
    { label: "Hybrid Cloud", icon: "Layers" },
    { label: "Private Cloud", icon: "Lock" },
    { label: "Open Source", icon: "Code" },
  ] as TableColumn[],
  groups: [
    {
      rows: [
        {
          label: "Works with your observability stack (Prometheus, Grafana, Datadog, any OpenMetrics tool)",
          values: [true, true, true, true] as Cell[],
        },
        { label: "Metrics at a glance in the Cloud Console", values: [true, true, "N/A", "N/A"] as Cell[] },
        {
          label: "Automatic alerting on cluster health",
          values: [true, true, "Your own Alerts rules, in your own stack", "Your own rules, in your own stack"] as Cell[],
        },
        {
          label: "Where your telemetry goes",
          values: [
            "Qdrant operates the infrastructure",
            "Your stack & Qdrant's platform, both",
            "Your stack only, air-gapped by design",
            "Your stack only",
          ] as Cell[],
        },
      ],
    },
  ] as TableGroup[],
}

// The answers' links are the site's: each shows its address.
export const observabilityFaq = {
  header: { title: "FAQs" },
  items: [
    {
      question: "What metrics does Qdrant Cloud expose?",
      answer:
        "Qdrant Cloud coverage includes query latency histograms, request counters (RPS and error rates), memory and CPU usage, and per-collection request, hardware, and configuration metrics. Learn more: [https://qdrant.tech/documentation/cloud/cluster-monitoring/](https://qdrant.tech/documentation/cloud/cluster-monitoring/)",
    },
    {
      question: "Do I have to build my own dashboards?",
      answer:
        "No. Qdrant ships a pre-built Grafana dashboard as importable JSON with built-in views and graphs for monitoring your clusters. Import it, then customize as needed. Get the dashboard: [https://github.com/qdrant/qdrant-cloud-grafana-dashboard](https://github.com/qdrant/qdrant-cloud-grafana-dashboard)",
    },
    {
      question: "Can I use my existing Prometheus and Grafana setup?",
      answer:
        "Yes. Point your Prometheus instance at the metrics endpoints using a read-only API key (supported as a Bearer token), and import the pre-built dashboard into Grafana. The docs include ready-to-use ScrapeConfig examples for Managed Cloud and ServiceMonitor examples for Hybrid Cloud. Learn more: [https://qdrant.tech/documentation/cloud/cluster-monitoring-prometheus/](https://qdrant.tech/documentation/cloud/cluster-monitoring-prometheus/)",
    },
    {
      question: "Does Qdrant integrate with Datadog?",
      answer:
        "Yes. Configure the Datadog Agent's OpenMetrics check to scrape Qdrant's endpoints; the documentation includes a worked Autodiscovery configuration. Any other platform that ingests Prometheus/OpenMetrics data connects the same way.",
    },
    {
      question: "How does observability work on Hybrid Cloud versus Managed Cloud?",
      answer:
        "On Managed Cloud, Hybrid Cloud, and Private Cloud expose different levels of infrastructure detail. Learn more: [https://qdrant.tech/documentation/ops-monitoring/hybrid-cloud-prometheus/](https://qdrant.tech/documentation/ops-monitoring/hybrid-cloud-prometheus/)",
    },
    {
      question: "Can I get per-collection or per-tenant metrics?",
      answer:
        "Qdrant Cloud surfaces metrics at the collection level: request counts, pending operations, hardware usage, and segment statistics per collection. That lets you set alerting thresholds that reflect each workload's traffic and resource profile. Latency metrics are reported at the node level, and metrics aren't labeled by tenant ID within a shared collection, so per-tenant latency tracking happens at the application layer.",
    },
    {
      question: "What alerting options are available?",
      answer:
        "Qdrant exposes the raw metric signals; we also have alerting rules in the UI and via email that you can use, or you configure alerting rules in your own stack, whether that's Prometheus Alertmanager, Datadog monitors, or the incident tooling already wired into your Grafana. For help validating alerting thresholds against your specific workload, contact Qdrant. [https://qdrant.tech/documentation/cloud/cluster-monitoring/#alerts](https://qdrant.tech/documentation/cloud/cluster-monitoring/#alerts)",
    },
    {
      question: "Does Qdrant see my vectors or collection data when it collects telemetry?",
      answer:
        "No. Your vectors, payloads, and queries stay inside your cluster on every deployment mode. What Qdrant's telemetry collects is infrastructure-level: on Managed Cloud and Hybrid Cloud, that means metrics like CPU, memory, and disk, plus cluster metadata such as names, labels, and collection counts. It never includes the contents of your database. Storage volumes are encrypted at rest, and API keys are stored as hashes.\n\nOn Hybrid Cloud and Private Cloud, the isolation goes further: your database, stored data, API keys, backups, and cluster logs all stay on your own infrastructure with no Qdrant access. On Private Cloud, which is air-gapped, Qdrant sees no infrastructure metrics or metadata either.\n\nLearn more: [https://qdrant.tech/documentation/cloud-security/](https://qdrant.tech/documentation/cloud-security/)",
    },
  ] as Faq[],
}

export const observabilityCta = {
  title: "Start Monitoring Your Qdrant Cloud Cluster Today",
  description:
    "Connect your existing observability stack and get full visibility into query latency, throughput, and infrastructure health.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io" } as Link,
  secondary: { label: "Talk to the Team", href: "https://qdrant.tech/contact-us/" } as Link,
}
