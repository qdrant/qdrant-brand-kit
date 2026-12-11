import type * as React from "react"
import { notFound } from "next/navigation"

import { lpPages } from "@qdrant/web/content/lp"
import { LpPage } from "@qdrant/web/pages/lp"

import { WebBody } from "@/components/web/web-body"

export function generateStaticParams() {
  return lpPages.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return { title: `${lpPages.find((p) => p.slug === slug)?.hero.title ?? "Paid page"} · Qdrant Studio` }
}

// The paid landing pages (/lp/<ad group>/), reskinned in the new kit (PMM, 2026-12-10), one template for all.
export default async function Lp({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = lpPages.find((p) => p.slug === slug)
  if (!page) notFound()
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <LpPage page={page} />
    </div>
  )
}
