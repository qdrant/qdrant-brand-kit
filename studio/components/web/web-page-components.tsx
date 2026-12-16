"use client"

import * as React from "react"

// The website's whole pages by their slug in Pages (lib/web-pages.ts), for the frame's mobile view
// (page-view.tsx, 2026-12-01). Each loads only when it's shown, so the frames for single sections stay as light as
// they were.
type Page = React.LazyExoticComponent<React.ComponentType>
const lazy = <M,>(load: () => Promise<M>, pick: (m: M) => React.ComponentType): Page =>
  React.lazy(() => load().then((m) => ({ default: pick(m) })))

export const webPageComponents: Record<string, Page> = {
  home: lazy(
    () => import("@qdrant/web/pages/home"),
    (m) => m.HomePage
  ),
  "vector-search-engine": lazy(
    () => import("@qdrant/web/pages/vector-search-relaunch"),
    (m) => m.VectorSearchRelaunchPage
  ),
  "managed-cloud": lazy(
    () => import("@qdrant/web/pages/cloud"),
    (m) => m.CloudPage
  ),
  "hybrid-cloud": lazy(
    () => import("@qdrant/web/pages/hybrid-cloud"),
    (m) => m.HybridCloudPage
  ),
  "private-cloud": lazy(
    () => import("@qdrant/web/pages/private-cloud"),
    (m) => m.PrivateCloudPage
  ),
  edge: lazy(
    () => import("@qdrant/web/pages/edge"),
    (m) => m.EdgePage
  ),
  serverless: lazy(
    () => import("@qdrant/web/pages/serverless"),
    (m) => m.ServerlessPage
  ),
  resilience: lazy(
    () => import("@qdrant/web/pages/resilience"),
    (m) => m.ResiliencePage
  ),
  observability: lazy(
    () => import("@qdrant/web/pages/observability"),
    (m) => m.ObservabilityPage
  ),
  blog: lazy(
    () => import("@qdrant/web/pages/blog"),
    (m) => m.BlogPage
  ),
  "blog-post": lazy(
    () => import("@qdrant/web/pages/blog-post"),
    (m) => m.BlogPostPage
  ),
  changelog: lazy(
    () => import("@qdrant/web/pages/changelog"),
    (m) => m.ChangelogPage
  ),
  roadmap: lazy(
    () => import("@qdrant/web/pages/roadmap"),
    (m) => m.RoadmapPage
  ),
  events: lazy(
    () => import("@qdrant/web/pages/events"),
    (m) => m.EventsPage
  ),
  "bug-bounty": lazy(
    () => import("@qdrant/web/pages/bug-bounty"),
    (m) => m.BugBountyPage
  ),
  "security-incidents": lazy(
    () => import("@qdrant/web/pages/security-incidents"),
    (m) => m.SecurityIncidentsPage
  ),
  "not-found": lazy(
    () => import("@qdrant/web/pages/not-found"),
    (m) => m.NotFoundPage
  ),
  "security-incident": lazy(
    () => import("@qdrant/web/pages/security-incident"),
    (m) => m.SecurityIncidentPage
  ),
  community: lazy(
    () => import("@qdrant/web/pages/community"),
    (m) => m.CommunityPage
  ),
  stars: lazy(
    () => import("@qdrant/web/pages/stars"),
    (m) => m.StarsPage
  ),
  startups: lazy(
    () => import("@qdrant/web/pages/startups"),
    (m) => m.StartupsPage
  ),
  partners: lazy(
    () => import("@qdrant/web/pages/partners"),
    (m) => m.PartnersPage
  ),
  services: lazy(
    () => import("@qdrant/web/pages/services"),
    (m) => m.ServicesPage
  ),
  integrations: lazy(
    () => import("@qdrant/web/pages/integrations"),
    (m) => m.IntegrationsPage
  ),
  pricing: lazy(
    () => import("@qdrant/web/pages/pricing"),
    (m) => m.PricingPage
  ),
  security: lazy(
    () => import("@qdrant/web/pages/security"),
    (m) => m.SecurityPage
  ),
  contact: lazy(
    () => import("@qdrant/web/pages/contact"),
    (m) => m.ContactPage
  ),
  "privacy-policy": lazy(
    () => import("@qdrant/web/pages/legal"),
    (m) => m.PrivacyPolicyPage
  ),
  terms: lazy(
    () => import("@qdrant/web/pages/legal"),
    (m) => m.TermsPage
  ),
  impressum: lazy(
    () => import("@qdrant/web/pages/legal"),
    (m) => m.ImpressumPage
  ),
  "recruitment-privacy-policy": lazy(
    () => import("@qdrant/web/pages/legal"),
    (m) => m.RecruitmentPrivacyPolicyPage
  ),
  subscribe: lazy(
    () => import("@qdrant/web/pages/subscribe"),
    (m) => m.SubscribePage
  ),
  "subscribe-confirmation": lazy(
    () => import("@qdrant/web/pages/subscribe"),
    (m) => m.SubscribeConfirmationPage
  ),
  demo: lazy(
    () => import("@qdrant/web/pages/demo"),
    (m) => m.DemoPage
  ),
  customers: lazy(
    () => import("@qdrant/web/pages/customers"),
    (m) => m.CustomersPage
  ),
  about: lazy(
    () => import("@qdrant/web/pages/about"),
    (m) => m.AboutPage
  ),
  "brand-resources": lazy(
    () => import("@qdrant/web/pages/brand-resources"),
    (m) => m.BrandResourcesPage
  ),
  "filtered-search-benchmark": lazy(
    () => import("@qdrant/web/pages/filtered-search-benchmark"),
    (m) => m.FilteredSearchBenchmarkPage
  ),
  "benchmarks-hub": lazy(
    () => import("@qdrant/web/pages/benchmarks-site"),
    (m) => m.BenchmarksSite
  ),
}
