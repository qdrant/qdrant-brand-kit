"use client"

import * as React from "react"

import { ArrowLink } from "./arrow-link"

// A link that downloads an SVG as a PNG, drawn in the browser (Brand Resources' logos and brandmarks, design lead,
// 2026-12-15). The kit keeps its logos as SVG only and makes a PNG from the SVG when one is needed
// (brand-assets/logo/README.md), so there's no PNG file: a click draws the SVG on a transparent canvas at `scale` times
// its own size and saves that. Without scripts the link downloads the SVG itself.
export function PngDownload({
  src,
  filename,
  scale = 8,
  className,
  children,
}: {
  src: string
  filename: string
  scale?: number
  className?: string
  children: React.ReactNode
}) {
  const onClick = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    const svg = await fetch(src).then((r) => r.text())
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(image.naturalWidth * scale)
      canvas.height = Math.round(image.naturalHeight * scale)
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
      const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
      if (!png) return
      const link = document.createElement("a")
      link.href = URL.createObjectURL(png)
      link.download = filename
      link.click()
      URL.revokeObjectURL(link.href)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  return (
    <ArrowLink href={src} download onClick={onClick} className={className}>
      {children}
    </ArrowLink>
  )
}
