import * as React from "react"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@qdrant/design-system/components/ui/pagination"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Post } from "../content/listings"
import { Authors } from "../lib/authors"
import { Inline } from "../lib/inline"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { SearchField } from "../lib/search-field"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"

export type BlogGridProps = SectionProps & {
  // featured: one large post and the next ones beside it. grid: posts in three columns.
  layout?: "featured" | "grid"
  header?: HeaderProps
  // The large post, in the featured layout.
  featured?: Post
  posts: Post[]
  // Show the image slot on each card.
  images?: boolean
  // For a page that opens on its posts (the blog, 2026-11-26): the heading as the page's H1, at its size, and a search
  // field to its right.
  titleAs?: "h1" | "h2"
  search?: { placeholder: string; action?: string }
  // Pages after the posts: the current one and how many there are, linked as `${base}` for the first and
  // `${base}page/N/` for the rest, like the site (2026-11-26).
  pagination?: { current: number; total: number; base: string }
}

function Meta({ post }: { post: Post }) {
  return (
    <div className={cn(type.xsmall, "mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2")}>
      <Authors authors={post.authors} />
      <span aria-hidden className="size-1 rounded-full bg-(--web-line-strong)" />
      <time>{post.date}</time>
    </div>
  )
}

// A post without a card (design lead, 2026-12-05): its image, then its text straight on the section, so the posts
// read as a clean listing instead of a wall of plates. The image keeps its frame; nothing else does.
function PostItem({ post, images, size = "md", className }: { post: Post; images: boolean; size?: "md" | "lg" | "row"; className?: string }) {
  const row = size === "row"
  // A post's own thumbnail (a JPG, the one raster image the website allows, 2026-11-26) or visual, else a placeholder
  // while images are on. The featured post's is in the first screen, so it loads at once and first (2026-12-15); the
  // others load as they come near. Their frame sets their size, so none moves the page as it loads.
  const lead = size === "lg"
  const media =
    post.visual ??
    (post.image ? (
      <img src={post.image} alt="" width={1440} height={720} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined} decoding="async" className="size-full object-cover" />
    ) : null)
  // A post's image has 4px corners, a step under the site's 8px plates (design lead, 2026-12-09), and is 2:1, as on
  // qdrant.tech's blog, in a row too (design lead, 2026-12-15; 16:9, and 4:3 in a row, until then).
  const frame = cn("rounded-sm aspect-[2/1]")
  return (
    <article className={cn("group relative flex", row ? "flex-row gap-5" : "flex-col gap-5", className)}>
      {(media || images) && (
        <div className={cn("shrink-0", row && "w-28 sm:w-40")}>
          {media ? <div className={cn("web-plate overflow-hidden", frame)}>{media}</div> : <MediaFrame label={row ? "Image" : "Post image"} className={frame} />}
        </div>
      )}
      <div className={cn("flex flex-1 flex-col gap-2", row && "min-w-0")}>
        {post.tag && <p className={cn(type.xsmall, "font-mono uppercase")}>{post.tag}</p>}
        <h3 className={cn(size === "lg" ? `${type.h6} md:text-(length:--qd-type-h5-size) md:leading-(--qd-type-h5-line-height)` : row ? heading.item : heading.card)}>
          {/* The whole post is the link: the title's link stretches over it. */}
          <a href={post.href} className="web-link-quiet outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
            {post.title}
          </a>
        </h3>
        {post.excerpt && !row && (
          // The excerpt runs the post's full width, past the reading measure: the post's width holds it (2026-12-05).
          <p className={cn(size === "lg" ? type.body : type.small, "line-clamp-3 max-w-none")}>
            <Inline text={post.excerpt} />
          </p>
        )}
        <Meta post={post} />
      </div>
    </article>
  )
}

// The pages of a long listing: Previous, the first pages, the current one with its neighbors, the last, and Next,
// with an ellipsis where pages are skipped (design lead, 2026-11-26, the blog's 22 pages).
function Pages({ current, total, base }: { current: number; total: number; base: string }) {
  const href = (n: number) => (n === 1 ? base : `${base}page/${n}/`)
  const shown = [...new Set([1, 2, 3, current - 1, current, current + 1, total])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b)
  return (
    <Pagination>
      <PaginationContent>
        {current > 1 && (
          <PaginationItem>
            <PaginationPrevious href={href(current - 1)} />
          </PaginationItem>
        )}
        {shown.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && n - shown[i - 1]! > 1 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink href={href(n)} isActive={n === current}>
                {n}
              </PaginationLink>
            </PaginationItem>
          </React.Fragment>
        ))}
        {current < total && (
          <PaginationItem>
            <PaginationNext href={href(current + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  )
}

// Blog posts (2026-11-21): an image slot, an optional tag in mono, the title, a line and who wrote it when, on the
// section without cards (2026-12-05). Featured puts the newest post large beside the next ones, for the top of the blog; grid lists the rest.
export function BlogGrid({
  layout = "grid",
  header,
  featured,
  posts,
  images = true,
  titleAs,
  search,
  pagination,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: BlogGridProps) {
  const action = search ? (
    <SearchField placeholder={search.placeholder} action={search.action} className="md:w-80 lg:w-96" />
  ) : header?.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      // The featured post and all posts read as one listing (design lead, 2026-12-09, then between the section's lines
      // and as close to them as to the rails): a grid of posts with no header, like the blog's all posts, starts the
      // frame's gap under its top, and the featured post ends the frame's gap above its bottom (24px on phones, 32px
      // from md), instead of the section's padding, so they're 48 to 64px apart.
      data-padding-top={layout === "grid" && !header ? "close" : undefined}
      data-padding-bottom={layout === "featured" ? "close" : undefined}
      className={cn(
        layout === "grid" && !header && "pt-(--web-rail-gap) lg:pt-(--web-rail-gap)",
        layout === "featured" && "pb-(--web-rail-gap) lg:pb-(--web-rail-gap)",
        className
      )}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      {/* A heading that opens the page (the blog's H1) carries the page's stars (data-web-stars), as a hero does; they
          thin out before the posts (design lead, 2026-12-14). */}
      {header && (
        <div data-web-stars={titleAs === "h1" ? "" : undefined}>
          <SectionHeader
            layout={action ? "action" : "stacked"}
            kicker={header.kicker}
            title={header.title}
            description={header.description}
            actions={action}
            as={titleAs}
          />
        </div>
      )}
      {layout === "featured" && featured ? (
        // The newest post beside the next ones, those one under another between hairlines (2026-12-05).
        <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-x-(--web-split-gap)">
          <PostItem post={featured} images={images} size="lg" />
          <ul className="flex flex-col divide-y divide-(--web-line)">
            {posts.map((post) => (
              <li key={post.href} className="py-6 first:pt-0 last:pb-0">
                <PostItem post={post} images={images} size="row" />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        // Columns 24px apart, the layout's column gap, and rows 48px apart, since the posts have no cards (2026-12-05).
        <ul className="grid gap-x-(--qd-layout-column-gap) gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.href} className="flex">
              <PostItem post={post} images={images} className="flex-1" />
            </li>
          ))}
        </ul>
      )}
      {pagination && pagination.total > 1 && <Pages {...pagination} />}
    </Section>
  )
}
