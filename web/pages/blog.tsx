import { blogPage } from "../content/blog"
import { blogHeader } from "../content/listings"
import { footer, menus, navActions } from "../content/site"
import { BlogGrid } from "../sections/blog-grid"
import { Cta } from "../sections/cta"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PartnerCover } from "../visuals/blog"

// The blog of qdrant.tech (/blog/, page 1, read 2026-11-26), built from the section library (design lead, 2026-11-26):
// its posts from content/blog.ts with the Sci-Fi imagery's thumbnails (2026-12-09), the Poliscope case study on the
// Lightspeed concept's partner card, and the site's pagination after the posts. It opens on its posts, with no header and no newsletter
// band (the footer has the sign-up), design lead, 2026-11-26. One theme for the whole page, the site's, and the
// marketing context, so its accent is amaranth.
export function BlogPage() {
  const posts = blogPage.posts.map((post) =>
    post.href === "/blog/case-study-poliscope/"
      ? { ...post, visual: <PartnerCover logo="poliscope" name="Poliscope" /> }
      : post
  )
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <BlogGrid
        layout="featured"
        header={{ title: blogPage.heading }}
        titleAs="h1"
        search={blogHeader.search}
        featured={blogPage.featured}
        posts={blogPage.next}
        images={false}
      />
      <BlogGrid layout="grid" posts={posts} pagination={blogPage.pagination} />
      <Cta
        layout="centered"
        title={blogPage.cta.title}
        primary={blogPage.cta.primary}
      />
      <Footer variant="full" {...footer} />
    </main>
  )
}
