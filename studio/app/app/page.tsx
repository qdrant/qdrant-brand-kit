import { Suspense } from "react"

import { ProductGallery } from "@/components/app/product-gallery"

export const metadata = { title: "App · Qdrant Studio" }

// The App page (design lead, 2026-11-30): every product screen and part from @qdrant/product, interactive, in dark
// and light, at desktop or phone width, and the containers they sit in on the website.
export default function App() {
  return (
    <Suspense>
      <ProductGallery />
    </Suspense>
  )
}
