import {
  aboutPhotos,
  aboutStats,
  brandResourcesBand,
  engineeringCulture,
  investors,
  joinTeam,
  leadership,
  ourStory,
} from "../content/about"
import { footer, menus, navActions } from "../content/site"
import { Backers } from "../sections/backers"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { TeamGrid } from "../sections/team-grid"
import { Testimonials } from "../sections/testimonials"
import { PhotoStrip } from "../visuals/photo-strip"
import { TeamPhoto } from "../visuals/team-photo"
import { Page } from "../lib/page"

// The photos' sizes on qdrant.tech (read 2026-12-05), and the light line along their edges cropped (design lead,
// 2026-12-15): the first has one at its bottom (its white top is the photo's mist), the others at their top and bottom.
const photoSizes = [
  { width: 1110, height: 484, crop: { bottom: 2 } },
  { width: 400, height: 361, crop: { top: 2, bottom: 2 } },
  { width: 400, height: 362, crop: { top: 2, bottom: 2 } },
]

// The About page of qdrant.tech (/about-us/, read 2026-11-21 and 2026-12-02), built from the section library: the story
// as a hero (the site has no H1, so "Our story" is promoted to it) and feature rows, each passage beside its team photo,
// its closing line after the last; the vision and mission; the figures; the leadership with their photos; the investors;
// "Join our team"; the engineering culture quotes; and the Brand Resources band. Its copy is in content/about.ts, word
// for word. The site's photo strip (18 team photos) sits between the figures and the leadership (design lead,
// 2026-12-09); its fifth figure, Built in Rust, isn't shown: a fifth cell would sit alone on its row.
export function AboutPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: only the product pages have a dust shape (design lead, 2026-12-15). */}
      <Hero pattern={[]} layout="centered" title={ourStory.title} description={ourStory.description} />
      <FeatureRows
        start="media-left"
        rows={ourStory.chapters.map((chapter, i) => ({
          title: "",
          text: [...chapter.text, ...(i === ourStory.chapters.length - 1 ? [ourStory.statement] : [])].join("\n\n"),
          visual: <TeamPhoto src={chapter.photo} alt={chapter.media} {...photoSizes[i]!} priority={i === 0} />,
        }))}
      />
      <FeatureGrid
        items={[ourStory.vision, ourStory.mission]}
        columns={2}
        appearance="cards"
        marker="none"
      />
      <Stats layout="cells" items={aboutStats} />
      <PhotoStrip photos={aboutPhotos} />
      <TeamGrid header={{ title: leadership.title }} people={leadership.people} layout="grid" />
      <Backers
        header={{ title: investors.title }}
        investors={investors.names.map((name, i) => ({ name, brand: investors.logos[i] }))}
        links={investors.links}
      />
      <Cta layout="band" title={joinTeam.title} description={joinTeam.description} primary={joinTeam.action} />
      <Testimonials layout="wall" header={{ title: engineeringCulture.title }} quotes={engineeringCulture.quotes} />
      <Cta layout="band" {...brandResourcesBand} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
