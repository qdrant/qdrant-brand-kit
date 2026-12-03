// Each section's version and what changed in it (design lead, 2026-12-02), newest first. The studio shows the
// version beside the section's name on the Canvas and in Docs, and Docs lists the releases.
//
// How a version moves:
// - 1.0 is the section as first built for the library (2026-11-21).
// - A round of changes to a section, the changes made to it on one day, is one minor version: 1.1, 1.2… Every
//   commit that changes how a section looks or behaves adds its change to that day's release, or adds a new release
//   when the section has none for the day.
// - A major version (2.0) is for a change that breaks what pages pass it: a prop or a variant removed or renamed, or
//   a layout replaced by another. None yet.
// - Copy, docs, refactors and build fixes that leave the section as it was don't move its version.
//
// The releases up to 2026-12-02 were written from the git history of web/sections/<file>.tsx, a release for each
// day with a decided change, its lines from the commits' subjects (so a change made across sections reads the same
// in each); explorations not kept and renames are left out.

export type SectionRelease = {
  version: string
  date: string
  changes: string[]
}

export const releases: Record<string, SectionRelease[]> = {
  "about-story": [
    { version: "1.2", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "anchor-nav": [
    { version: "1.3", date: "2026-12-01", changes: ["Phone menu and edges, hero visuals, diagrams in the kit with a home preview."] },
    { version: "1.2", date: "2026-11-23", changes: ["The rails run through the anchor nav.", "Nodes always on top; the anchor nav's own nodes on its bottom line."] },
    { version: "1.1", date: "2026-11-22", changes: ["The Resilience page built from the library, and an icon for Articles.", "The Multi-AZ globe in the center with its points around it, and anchor tabs that scroll with an ease."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "announcement-bar": [
    { version: "1.3", date: "2026-12-01", changes: ["The announcement bar's tag takes the version's place in its text, so the number shows once."] },
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "architecture-diagram": [
    { version: "1.3", date: "2026-12-02", changes: ["The nodes on the parts' edges filled in indigo."] },
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  article: [
    { version: "1.6", date: "2026-12-02", changes: ["Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "Code blocks have a copy button at their title's right, or in their top-right corner without a title."] },
    { version: "1.5", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.4", date: "2026-11-30", changes: ["The review's fixes.", "The review's Blocker and Majors on the pages.", "The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.3", date: "2026-11-26", changes: ["The blog and the 1.20 release post from qdrant.tech, with Lightspeed concept thumbnails (the website's one JPG exception), a partner card for Poliscope, the post's figures redrawn as diagrams, and the Pages tabs matching exactly.", "Every page's H1 at the page heading's size, the blog post's and the 404's too; authors get their GitHub avatars on blog cards and a post's header, with initials as the fallback."] },
    { version: "1.2", date: "2026-11-24", changes: ["A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped.", "Syntax colors for code, VS Code's roles in the palette."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  backers: [
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "benchmark-chart": [
    { version: "1.3", date: "2026-12-03", changes: ["Qdrant's bar in amaranth and the others in a neutral that keeps 3:1, so they don't look disabled."] },
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["The selected tab stands out, neutral-800 on dark and 100 on light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  bento: [
    { version: "1.4", date: "2026-12-02", changes: ["The six-card bento rearranged after the design lead's reference: a tall card, a wide one over two small ones, then a wide and a small one, every card with media and the rows the same height."] },
    { version: "1.3", date: "2026-12-01", changes: ["A bento card's icon bare, without a tile, at its title's 20px.", "A card's pattern fades only toward its text; the bento checklist's Pixel drift runs full to the tile's bottom edge."] },
    { version: "1.2", date: "2026-11-26", changes: ["The home page from qdrant.tech, built from the library, with its graphics redrawn as diagrams true to the current docs, the Web UI rebuilt in HTML, and no PNG or JPG; the unused rocket image removed.", "Home page refinements: all 13 customer logos in a grid whose case-study cells are links with an arrow, a hover light and a label; logos on the result cards; the monitoring and SSO tiles with their logos; Pixel drift under the checklist; the agent prompt above the title and tighter; the planet all indigo with no outline.", "Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Bento layouts for 4, 5 and 6 cards, arranged by count."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "blog-grid": [
    { version: "1.3", date: "2026-11-30", changes: ["The review's fixes.", "The review's Blocker and Majors on the pages.", "The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-26", changes: ["The blog and the 1.20 release post from qdrant.tech, with Lightspeed concept thumbnails (the website's one JPG exception), a partner card for Poliscope, the post's figures redrawn as diagrams, and the Pages tabs matching exactly.", "Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px.", "The blog opens on its posts under \"Qdrant Features and News\" with the search beside it, no header or newsletter band, and the site's pagination after the posts; the pagination rule now allows the blog.", "The blog's heading at the page heading's size, 56px like every H1.", "Every page's H1 at the page heading's size, the blog post's and the 404's too; authors get their GitHub avatars on blog cards and a post's header, with initials as the fallback."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "case-studies": [
    { version: "1.4", date: "2026-12-03", changes: ["Figures in the indigo of the large numbers, --web-number.", "Logos in the primary text color, and the featured story shows the company's logo instead of its name.", "A card's figure and what it measures merged into one 24px heading, all in the primary text color.", "The featured story's logo 30px tall."] },
    { version: "1.3", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.1", date: "2026-11-22", changes: ["The Resilience page built from the library, and an icon for Articles."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  changelog: [
    { version: "1.4", date: "2026-12-02", changes: ["Every node filled in indigo; the older releases in a softer indigo."] },
    { version: "1.3", date: "2026-12-01", changes: ["Every node on a line stands 8px clear of it on each side (Node clear, LinkNode), on steps, timelines, vertical tabs and connectors."] },
    { version: "1.2", date: "2026-11-30", changes: ["The review's Blocker and Majors on the pages.", "The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "code-showcase": [
    { version: "1.4", date: "2026-12-02", changes: ["Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "A copy button at the tab bar's right copies the open tab's code."] },
    { version: "1.3", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-24", changes: ["Syntax colors for code, VS Code's roles in the palette."] },
    { version: "1.1", date: "2026-11-22", changes: ["The selected tab stands out, neutral-800 on dark and 100 on light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "community-channels": [
    { version: "1.2", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Simple cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "community-wall": [
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "comparison-table": [
    { version: "1.2", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  contact: [
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Simple cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  cta: [
    { version: "1.3", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "event-agenda": [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "events-list": [
    { version: "1.5", date: "2026-12-02", changes: ["The live node filled in indigo, like every node."] },
    { version: "1.4", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped.", "Kickers are 12px on phones, and their hexagon sits on the first line.", "A kicker's hexagon is a fill in the node color, with no outline."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark.", "Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  faq: [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids.", "The Resilience page built from the library, and an icon for Articles."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-grid": [
    { version: "1.4", date: "2026-12-01", changes: ["Phone menu and edges, hero visuals, diagrams in the kit with a home preview.", "Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance.", "The feature grid's index layout kept.", "A feature's number reads like a large icon, 40px mono in a light indigo.", "A feature's number in indigo-400 on dark, one step darker."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.2", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default.", "Simple cards drop the plate's inner top light, so their top shows one line.", "Index rows put the icon beside its title, top-align the row, and leave 48px before the description."] },
    { version: "1.1", date: "2026-11-22", changes: ["The Resilience page built from the library, and an icon for Articles.", "One theme per page, live nodes, hugging visual frames, depth haze and a Multi-AZ globe.", "The Multi-AZ globe in the center with its points around it, and anchor tabs that scroll with an ease."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-rows": [
    { version: "1.4", date: "2026-12-01", changes: ["Feature rows without numbers, their titles in the h5 style, 24px.", "Feature row titles one step under the section's H2 at every width, 32px on desktop."] },
    { version: "1.3", date: "2026-11-30", changes: ["The review's Blocker and Majors on the pages."] },
    { version: "1.2", date: "2026-11-26", changes: ["The home page from qdrant.tech, built from the library, with its graphics redrawn as diagrams true to the current docs, the Web UI rebuilt in HTML, and no PNG or JPG; the unused rocket image removed.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.1", date: "2026-11-22", changes: ["The Resilience page built from the library, and an icon for Articles.", "One theme per page, live nodes, hugging visual frames, depth haze and a Multi-AZ globe."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-tabs": [
    { version: "1.7", date: "2026-12-02", changes: ["Every node filled in indigo; the tabs that aren't selected in a softer indigo."] },
    { version: "1.6", date: "2026-12-01", changes: ["Feature tabs' tabs-on-top layout kept.", "Every node on a line stands 8px clear of it on each side (Node clear, LinkNode), on steps, timelines, vertical tabs and connectors."] },
    { version: "1.5", date: "2026-11-30", changes: ["The review's Blocker and Majors on the pages.", "The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.4", date: "2026-11-27", changes: ["Product screens rebuilt as the whole app in a browser window, true to the site's screenshots: the Cloud hero's Create Cluster, the Cloud Console tab's Metrics, the Hybrid Cloud hero's environment page, the Hybrid card's cluster list and the home page's Web UI."] },
    { version: "1.3", date: "2026-11-26", changes: ["The home page from qdrant.tech, built from the library, with its graphics redrawn as diagrams true to the current docs, the Web UI rebuilt in HTML, and no PNG or JPG; the unused rocket image removed."] },
    { version: "1.2", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default.", "No node in a row of tabs, only in a vertical list."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "filterable-index": [
    { version: "1.3", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-24", changes: ["A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids.", "The selected tab stands out, neutral-800 on dark and 100 on light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  footer: [
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  hero: [
    { version: "1.6", date: "2026-12-02", changes: ["Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "Every piece of code has a copy button: the code panel's at its title bar's right, or in its top-right corner without one."] },
    { version: "1.5", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance.", "The wide hero kept, its text 64px from the title from xl and stacked below it.", "The wide hero's title takes 60% and its text 40%."] },
    { version: "1.4", date: "2026-11-30", changes: ["The Space pattern after the design lead's references (square stars in three depths, a few haloed in the palette's blues and blinking, a faint grained blue light at the bottom), and the home hero's spacing (96px above, the proof row 64px under the content and 48px above the logo grid).", "The Space pattern's bottom light without grain, subtler and darker (blue 950 to 800 on dark, 100 to 200 on light), and the hero's proof points in the primary text color for visibility.", "The split hero's proof row 96px under the text and visual, so the home hero's space under the buttons matches the space above the prompt."] },
    { version: "1.3", date: "2026-11-26", changes: ["The home hero's planet bare and full width, drawn as a halftone of hexagons; sections that end in cells set them on their bottom line; Home first in the studio's Pages row.", "Home page refinements: all 13 customer logos in a grid whose case-study cells are links with an arrow, a hover light and a label; logos on the result cards; the monitoring and SSO tiles with their logos; Pixel drift under the checklist; the agent prompt above the title and tighter; the planet all indigo with no outline.", "Logos balanced by area and centered, the case-study arrow on hover only, the hero without rails with a plain proof row under a tighter planet so the logos show above the fold, the planet's readout at its top left, sections that start with cells set on their top line, no mono subheadings; design system: the hand cursor on everything clickable.", "The hero's elements keep their full spacing, nothing overlapping, and the logo grid peeks into the fold instead of showing whole.", "More space in the home hero: 48px between its elements, 96px above and 64px below on desktop.", "The hero's text back on its default spacing, the agent prompt 16px above the title like an eyebrow and without a fill, and 64px around the planet.", "48px between the hero's trust items, up from 32px.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.2", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default.", "A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped."] },
    { version: "1.1", date: "2026-11-22", changes: ["The Resilience page built from the library, and an icon for Articles.", "One theme per page, live nodes, hugging visual frames, depth haze and a Multi-AZ globe."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "install-command": [
    { version: "1.5", date: "2026-12-02", changes: ["Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text."] },
    { version: "1.4", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Syntax colors for code, VS Code's roles in the palette."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids.", "A window's dots sit a step above its bar."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "integrations-directory": [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  legal: [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-24", changes: ["A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "logo-cloud": [
    { version: "1.3", date: "2026-12-01", changes: ["Logo grids hold only logos, never a link or an empty cell; the home page's grid shows twelve, six across.", "A logo cloud's intro line on the left and its link on the right; the Wall opens with one.", "The logo cloud's intro is a short heading in the h5 style.", "The logo cloud's heading in the h6 style.", "The logo cloud's wall and marquee kept, their rules in the guidelines."] },
    { version: "1.2", date: "2026-11-26", changes: ["Home page refinements: all 13 customer logos in a grid whose case-study cells are links with an arrow, a hover light and a label; logos on the result cards; the monitoring and SSO tiles with their logos; Pixel drift under the checklist; the agent prompt above the title and tighter; the planet all indigo with no outline.", "Logos balanced by area and centered, the case-study arrow on hover only, the hero without rails with a plain proof row under a tighter planet so the logos show above the fold, the planet's readout at its top left, sections that start with cells set on their top line, no mono subheadings; design system: the hand cursor on everything clickable.", "No \"Case study\" label on the logo grid's linked cells; the hover arrow and light mark them.", "The logo grid's See more customers cell centered, its arrow kept with the last word.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  navbar: [
    { version: "1.6", date: "2026-12-01", changes: ["Phone menu and edges, hero visuals, diagrams in the kit with a home preview.", "The minimal navbar dropped, one bar on every page, and the logo opens the website's Home page in the studio, never the studio's home."] },
    { version: "1.5", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.4", date: "2026-11-25", changes: ["The pattern tile is the menu's Documentation highlight; the feature card, top band and hub column are gone, with their content and the Documentation mark."] },
    { version: "1.3", date: "2026-11-24", changes: ["Menu groups' side padding one step smaller, 12px instead of 16px.", "The Documentation tile without its top light and with a quieter edge, about a quarter fewer hexagons in its pattern, and the menu's columns 12px from the panel's edge like from their hairlines."] },
    { version: "1.2", date: "2026-11-23", changes: ["A quieter mega menu, centered, with the tray's double border.", "The navbar's menus at its center, and small buttons.", "Navbar at 14px, menus at the page's center, roomier menu links, Solutions hidden."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark.", "Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  newsletter: [
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "not-found": [
    { version: "1.2", date: "2026-11-26", changes: ["Every page's H1 at the page heading's size, the blog post's and the 404's too; authors get their GitHub avatars on blog cards and a post's header, with initials as the fallback."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark.", "Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "page-header": [
    { version: "1.3", date: "2026-11-26", changes: ["The blog opens on its posts under \"Qdrant Features and News\" with the search beside it, no header or newsletter band, and the site's pagination after the posts; the pagination rule now allows the blog."] },
    { version: "1.2", date: "2026-11-24", changes: ["A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "partner-directory": [
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "pricing-calculator": [
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "pricing-tiers": [
    { version: "1.4", date: "2026-12-01", changes: ["Running text keeps a reading measure, and a left-aligned heading block wraps at its text's edge; centered blocks grow wider for balance."] },
    { version: "1.3", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "profile-grid": [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "promo-banner": [
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "resource-cards": [
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "sdk-grid": [
    { version: "1.3", date: "2026-12-03", changes: ["Each language's brandmark on a small bordered tile, and its name as a plain title instead of a filled tile.", "The tiles 32px to match the title, and each mark in its language's color where it keeps 3:1.", "Two marks 8px apart.", "The install line drawn like the design system's input: 36px, its border, fill and padding."] },
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-24", changes: ["Syntax colors for code, VS Code's roles in the palette."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "security-compliance": [
    { version: "1.1", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "signup-form": [
    { version: "1.4", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.2", date: "2026-11-24", changes: ["Simple cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "sponsor-tiers": [
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  stats: [
    { version: "1.3", date: "2026-12-03", changes: ["Figures in the indigo of the large numbers, --web-number; a card's line stays in the foreground.", "The lead figure proposal discarded."] },
    { version: "1.2", date: "2026-11-26", changes: ["The home page from qdrant.tech, built from the library, with its graphics redrawn as diagrams true to the current docs, the Web UI rebuilt in HTML, and no PNG or JPG; the unused rocket image removed.", "Home page refinements: all 13 customer logos in a grid whose case-study cells are links with an arrow, a hover light and a label; logos on the result cards; the monitoring and SSO tiles with their logos; Pixel drift under the checklist; the agent prompt above the title and tighter; the planet all indigo with no outline.", "Logos balanced by area and centered, the case-study arrow on hover only, the hero without rails with a plain proof row under a tighter planet so the logos show above the fold, the planet's readout at its top left, sections that start with cells set on their top line, no mono subheadings; design system: the hand cursor on everything clickable.", "Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default.", "A simpler agent prompt with agents' marks, no breadcrumbs or pagination, only kicker nodes blink, Readout and Roomy dropped."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  steps: [
    { version: "1.6", date: "2026-12-02", changes: ["Every node filled in indigo, like the pipeline's.", "Cells and Pipeline kept: no longer proposals."] },
    { version: "1.5", date: "2026-12-01", changes: ["A row of steps keeps its texts at least 40px apart, its lines unchanged.", "Steps' large numbers in the indigo of every large number; the pipeline's plates without a 1/3 count, every node filled.", "A step's mono label in indigo, the text role so it keeps AA at 12px.", "A node on a line between cards stands 4px clear of it on each side.", "Every node on a line stands 8px clear of it on each side (Node clear, LinkNode), on steps, timelines, vertical tabs and connectors."] },
    { version: "1.4", date: "2026-11-30", changes: ["The review's fixes."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px.", "The Products menu's six Deploy pages from qdrant.tech (Vector Search Engine, Managed Cloud, Hybrid Cloud, Private Cloud, Edge, Serverless), built from the library with their copy word for word, their screenshots rebuilt in HTML and their images and demo footage redrawn as diagrams; in the studio's Pages after Home."] },
    { version: "1.2", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "team-grid": [
    { version: "1.2", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  testimonials: [
    { version: "1.5", date: "2026-12-03", changes: ["The large quote one weight lighter than the headings: 400 instead of 500.", "The single quote's opening mark is a square quote mark in indigo, in place of the typed one.", "The large quote one size smaller: H6 up to lg, H5 from lg (was H5 from md, H4 from lg).", "Quote and result's figure in the indigo of the large numbers, --web-number.", "The lead quote proposal discarded."] },
    { version: "1.4", date: "2026-11-30", changes: ["The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.1", date: "2026-11-22", changes: ["Indigo links, the website's guidelines in Docs, and one line color for hairline grids."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  values: [
    { version: "1.4", date: "2026-12-02", changes: ["The numbered layout's nodes filled in indigo."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Simple cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["No patterns for now, and the nodes are hexagons like the brandmark."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "with-without": [
    { version: "1.5", date: "2026-12-03", changes: ["The diff layout, a proposal, discarded: the two lists stay side by side on plates, and the layout prop is gone."] },
    { version: "1.4", date: "2026-12-02", changes: ["The check and X icons at 14px on 24px tiles, the height of the items' title line; the X in the error color, red."] },
    { version: "1.3", date: "2026-11-30", changes: ["The review's fixes.", "The app window layout dropped from feature tabs, one pill for every tab, and mono only for code, uppercase eyebrows and figures."] },
    { version: "1.2", date: "2026-11-26", changes: ["Cards one step closer: 16px between cards side by side or stacked, 8px between small stacked option cards, through a new --web-card-gap; layout columns keep 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Proposals to review, 15 new layouts and 6 visual switches, off by default."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
}

// A section's current version, "1.0" for one with no release listed.
export function sectionVersion(id: string) {
  return releases[id]?.[0]?.version ?? "1.0"
}
