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
// day with a decided change, each line saying what changed in that section, read from its file's diffs (a change made
// across sections says how it shows there); explorations not kept, renames and refactors are left out.

export type SectionRelease = {
  version: string
  date: string
  changes: string[]
}

export const releases: Record<string, SectionRelease[]> = {
  "about-story": [
    { version: "1.3", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.2", date: "2026-12-01", changes: ["The statement no longer stretches to 896px; it wraps at the reading measure (52ch) like other running text."] },
    { version: "1.1", date: "2026-11-26", changes: ["The vision and mission cards sit 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "anchor-nav": [
    { version: "1.3", date: "2026-12-01", changes: ["Below 1024px a sticky anchor nav sits 64px lower, under the navbar, instead of at the top."] },
    { version: "1.2", date: "2026-11-23", changes: ["The rails run through the anchor nav.", "The nodes where the rails meet its bottom line are its own, so its background never covers them."] },
    { version: "1.1", date: "2026-11-22", changes: ["When sticky, it can stop under a bar above it (--web-sticky-top) instead of at the very top.", "A click on a tab scrolls to its part with an ease, stopping just under the nav, and the tabs don't follow the scroll on the way."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "announcement-bar": [
    { version: "1.3", date: "2026-12-01", changes: ["The announcement bar's tag takes the version's place in its text, so the number shows once."] },
    { version: "1.2", date: "2026-11-30", changes: ["The tag in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-22", changes: ["The link in indigo, the website's link color, instead of the primary color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "architecture-diagram": [
    { version: "1.4", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "No nodes on the parts' edges: a link runs to the tile with only its arrowhead.", "Each number tag tinted in a color family, in the default order by its number (01 indigo, 02 teal, 03 blue, 04 purple), the same on its line and in the legend.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The number tags' edge a step quieter, like the icon tiles' (950 at 70% on dark, 100 on light).", "The number tags get the icon tiles' light from the bottom, their color at 10% fading to clear at the top.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["The nodes on the parts' edges filled in indigo."] },
    { version: "1.2", date: "2026-11-30", changes: ["A part's detail and the diagram's footnote in the sans instead of mono."] },
    { version: "1.1", date: "2026-11-22", changes: ["The nodes where lines meet a part are small solid hexagons like the brandmark, instead of hollow circles."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  article: [
    { version: "1.8", date: "2026-12-04", changes: ["Once copied, the copy button's check is teal, the sign of success, like every check on the site (design lead, 2026-12-04)."] },
    { version: "1.7", date: "2026-12-03", changes: ["The post's column is 600px instead of 680px, so its 18px text runs 66 characters a line on average and 76 at most, under 80.", "A paragraph can be set in lines (lines: true, for an address), keeping its line breaks; elsewhere a line break reads as a space.", "Properties, JSON keys and shell flags in its code keep the text color instead of cyan, which left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%."] },
    { version: "1.6", date: "2026-12-02", changes: ["Code blocks have a copy button at their title's right, or in their top-right corner without a title.", "Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "The post's title takes the whole container, balanced across its lines, instead of stopping at 768px.", "The post's text is 18px instead of 16px, in a 680px column instead of 768px, and fills it like its code and figures instead of stopping at the reading measure."] },
    { version: "1.5", date: "2026-12-01", changes: ["Small text now wraps at the reading measure, so a figure's caption is centered under its figure."] },
    { version: "1.4", date: "2026-11-30", changes: ["The post's date and a pull quote's credit are set in the sans instead of mono.", "The blog post no longer scrolls sideways on phones, and the On this page list still sticks."] },
    { version: "1.3", date: "2026-11-26", changes: ["The title at the page heading's size: 40px on phones, 56px from md, 64px from lg.", "Authors show with their avatars beside their names.", "The hero can show the post's own image, a figure can hold a drawn visual, and a note block sets text and bullets on a plate with an info icon."] },
    { version: "1.2", date: "2026-11-24", changes: ["No breadcrumbs above the title.", "Code blocks show syntax colors."] },
    { version: "1.1", date: "2026-11-22", changes: ["Bullet markers in the indigo text color, which keeps its contrast in dark and light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  backers: [
    { version: "1.1", date: "2026-12-03", changes: ["Investors show their SVG logos in one muted color (brand), at an even optical size; an investor without one shows its name.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "benchmark-chart": [
    { version: "1.4", date: "2026-12-03", changes: ["On phones the option switches stay on one line and scroll and swipe, the selected one kept in view, instead of wrapping (design lead, 2026-12-03).", "Qdrant's bar in amaranth and the others in a neutral that keeps 3:1, so they don't look disabled.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["The option switches wrap onto another line on phones instead of scrolling sideways."] },
    { version: "1.2", date: "2026-11-30", changes: ["The dataset tabs and the option switches are pills in Mona Sans at 14px instead of mono 12px, the selected one filled, with no indigo underline.", "The option switches sit in a tray.", "The dataset facts and the note under the chart are in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-22", changes: ["The selected option in the chart's switches is filled neutral-800 on dark and neutral-100 on light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  bento: [
    { version: "1.6", date: "2026-12-04", changes: ["The checklist's check tiles are teal, the sign of success, instead of indigo (design lead, 2026-12-04)."] },
    { version: "1.5", date: "2026-12-03", changes: ["With no heading, a label gives the cards an H2 that only screen readers read.", "Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.4", date: "2026-12-02", changes: ["The six-card bento rearranged after the design lead's reference: a tall card, a wide one over two small ones, then a wide and a small one, every card with media and the rows the same height.", "A card's line can mark links and code.", "The heading is optional; a card can have a tag above its title, a link under its text and its own visual in its media slot; with media={false}, a slot without a visual stays empty."] },
    { version: "1.3", date: "2026-12-01", changes: ["A bento card's icon bare, without a tile, at its title's 20px.", "The checklist tile's Pixel drift runs full to the tile's bottom edge, fading only up toward the list."] },
    { version: "1.2", date: "2026-11-26", changes: ["A small tile in the checklist layout can show its own visual instead of the image placeholder.", "Pixel drift fills the bottom half of the checklist tile, faded up into the list.", "Cards and tiles 16px apart instead of 24px, in both layouts."] },
    { version: "1.1", date: "2026-11-24", changes: ["Bento layouts for 4, 5 and 6 cards, arranged by count."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "blog-grid": [
    { version: "1.4", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-11-30", changes: ["Post titles in the featured layout's side list are 16px with a 130% line height.", "A post's date is in Mona Sans instead of mono."] },
    { version: "1.2", date: "2026-11-26", changes: ["A post can show its own thumbnail or visual in place of the image placeholder.", "As a page's H1, the heading takes the page heading's size with a search field to its right, and numbered pages with Previous and Next follow the posts.", "Cards 16px apart instead of 24px, and authors show their GitHub avatars, with initials as the fallback."] },
    { version: "1.1", date: "2026-11-22", changes: ["A post card's title stays in the text color and turns indigo on hover."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "case-studies": [
    { version: "1.5", date: "2026-12-04", changes: ["Large numbers in the primary text color instead of indigo, like every large number on the site."] },
    { version: "1.4", date: "2026-12-03", changes: ["Figures in the indigo of the large numbers, --web-number.", "Logos in the primary text color, and the featured story shows the company's logo instead of its name.", "A card's figure and what it measures merged into one 24px heading, all in the primary text color.", "The featured story's logo 30px tall.", "The featured story drops its quote: the logo and summary at the top, the figures and link at the bottom, the space between them empty, the media 9:8 from lg.", "On phones the featured story stays inside its card instead of running past its right edge.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-11-30", changes: ["The featured story's quote role in the sans instead of mono."] },
    { version: "1.2", date: "2026-11-26", changes: ["Cards 16px apart instead of 24px.", "A card can show the customer's logo in one muted color instead of its name.", "A card's figure in the display sans, medium weight, instead of mono."] },
    { version: "1.1", date: "2026-11-22", changes: ["The featured story's media slot can show a real image, such as a customer's logo on a plate, instead of the placeholder."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  changelog: [
    { version: "1.5", date: "2026-12-03", changes: ["A link in a highlight shows the code inside it instead of its backticks, and a link off the site opens in a new tab.", "A link stays underlined, since it sits in running text, and code inside it takes the link's color.", "On phones the product filter stays on one line and scrolls and swipes, the selected product kept in view, instead of wrapping (design lead, 2026-12-03).", "A link whose address holds parentheses, like a Wikipedia page's, stays whole.", "A link stays underlined, since it sits in running text, and code inside it takes the link's color.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.4", date: "2026-12-02", changes: ["Every node filled in indigo; the older releases in a softer indigo.", "The feed layout, qdrant.tech's /changelog/: several products in one line, a product and a year filter with counts, months as headings, and each entry's product, kind, highlights and links, its date in Mona Sans.", "The product filter wraps onto another line on phones instead of scrolling sideways."] },
    { version: "1.3", date: "2026-12-01", changes: ["The timeline stops 8px short of each release's node on both sides."] },
    { version: "1.2", date: "2026-11-30", changes: ["Release dates in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-22", changes: ["Each release's node on the timeline is a hexagon like the brandmark instead of a circle, the latest filled in indigo."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "code-showcase": [
    { version: "1.6", date: "2026-12-04", changes: ["Once copied, the copy button's check is teal, the sign of success, like every check on the site (design lead, 2026-12-04)."] },
    { version: "1.5", date: "2026-12-03", changes: ["Properties, JSON keys and shell flags in its code keep the text color instead of cyan, which left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.4", date: "2026-12-02", changes: ["A copy button at the tab bar's right copies the open tab's code; it sits outside the tabs, so it stays in view when they scroll on phones.", "Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text."] },
    { version: "1.3", date: "2026-11-30", changes: ["The code tabs are pills in Mona Sans at 14px instead of mono 12px, and the tab row scrolls sideways when the tabs don't fit."] },
    { version: "1.2", date: "2026-11-24", changes: ["The code and its JSON result show syntax colors, VS Code's token roles in the palette."] },
    { version: "1.1", date: "2026-11-22", changes: ["The selected tab stands out, neutral-800 on dark and 100 on light."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "community-channels": [
    { version: "1.3", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cyan is no longer a tone to pick: it left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-11-26", changes: ["Channel cards 16px apart instead of 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["Channel cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "community-wall": [
    { version: "1.3", date: "2026-12-03", changes: ["A photo that fails to load falls back to the initials, and the avatar is silent to screen readers, since the name sits beside it.", "Cards stacked in a column 16px apart, the same as the columns, instead of 24px.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-12-02", changes: ["A person's photo from qdrant.tech in the round avatar, their initials until there is one."] },
    { version: "1.1", date: "2026-11-26", changes: ["The quote columns sit 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "comparison-table": [
    { version: "1.5", date: "2026-12-04", changes: ["An included item's check is teal, the sign of success, instead of indigo (design lead, 2026-12-04)."] },
    { version: "1.4", date: "2026-12-03", changes: ["On phones the column tabs stay on one line and scroll and swipe, the picked column kept in view, instead of wrapping (design lead, 2026-12-03).", "Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["On phones, one column at a time, picked in a row of tabs (the highlighted plan first): each row is its label beside that column's value, with the column's button under them. The table shows from 768px (1024px for the versus layout), so nothing scrolls sideways."] },
    { version: "1.2", date: "2026-12-01", changes: ["Row labels and cells keep their full width; the new reading measure for small text doesn't apply inside the table."] },
    { version: "1.1", date: "2026-11-22", changes: ["A link inside a cell takes the link color instead of the text color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  contact: [
    { version: "1.5", date: "2026-12-03", changes: ["A required group of checkboxes is checked on submit: with none ticked, it says so and takes the focus.", "Radio pills start with none chosen, so the form never sends an answer nobody picked; a required one is checked by the browser.", "Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.4", date: "2026-12-02", changes: ["A form can ask for a choice of one, radio pills in a tray, or of any, checkboxes, each in a fieldset labeled like the other fields.", "The title can be an H2 where the form closes another page.", "The option cards sit 16px apart instead of 8px."] },
    { version: "1.3", date: "2026-11-26", changes: ["The stacked option cards sit 8px apart instead of 12px."] },
    { version: "1.2", date: "2026-11-24", changes: ["The option cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["A link in an option card is in the indigo link color instead of the text color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  cta: [
    { version: "1.5", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The window's three dots colored like a Mac's in the brand's colors, amaranth-500, the neutral and teal-500, with a bit more glass."] },
    { version: "1.4", date: "2026-12-02", changes: ["In the centered layout, the title wraps at 34ch of its own size, about 45 characters, instead of 1024px, and the description at 56ch, about 77 characters (about 630px at 18px), instead of 768px."] },
    { version: "1.3", date: "2026-12-01", changes: ["In the centered layout, the title can run up to 1024px wide instead of 896px and the description up to 768px instead of 672px."] },
    { version: "1.2", date: "2026-11-30", changes: ["The command layout's description is set in the sans, without the # comment mark."] },
    { version: "1.1", date: "2026-11-24", changes: ["A proposed command layout, off by default: the title as a command at a prompt in a terminal window with a blinking caret, the description as a comment under it, then the actions."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "event-agenda": [
    { version: "1.3", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-11-30", changes: ["The event facts and the track badges are set in the sans instead of mono."] },
    { version: "1.1", date: "2026-11-26", changes: ["The track columns sit 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "events-list": [
    { version: "1.6", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.5", date: "2026-12-02", changes: ["The live node filled in indigo, like every node."] },
    { version: "1.4", date: "2026-12-01", changes: ["An event's description in the list layout wraps at the reading measure, about 455px, instead of 672px."] },
    { version: "1.3", date: "2026-11-26", changes: ["Event cards 16px apart instead of 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["A group title's hexagon blinks, sits on the title's first line and is a solid fill in the node color with no outline.", "Group titles are 12px on phones, 14px from 640px."] },
    { version: "1.1", date: "2026-11-22", changes: ["A group title's mark is a small hexagon instead of a round dot.", "A linked event's title turns the link indigo on hover, a darker indigo on light (800 instead of 600).", "The cards variant no longer has the indigo tint in its cards."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  faq: [
    { version: "2.0", date: "2026-12-04", changes: ["Split, the heading beside the questions, is the default layout, shown first, and its example has no button.", "The narrow layout removed: layout is \"split\" or \"categories\"; the Pricing, Security, Serverless and Startups pages moved to split.", "Categories: a vertical menu of the categories under the heading on the left, following the scroll, and every category's questions on the right under its sub-heading, instead of tabs over one category at a time."] },
    { version: "1.4", date: "2026-12-03", changes: ["A question with only a list opens.", "On phones the category tabs stay on one line and scroll and swipe, the selected one kept in view, instead of wrapping (design lead, 2026-12-03).", "A list in an answer has 8px between its items instead of 6px.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.3", date: "2026-12-02", changes: ["Centered, its description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px.", "An answer can mark links, code and bold, and a question can have a list of points under its answer or in its place.", "The category tabs wrap onto another line instead of scrolling sideways."] },
    { version: "1.2", date: "2026-11-30", changes: ["Category tabs are pills in a tray that hugs them, the selected one filled, instead of an underlined row across the width."] },
    { version: "1.1", date: "2026-11-22", changes: ["A question turns the link color on hover instead of indigo.", "A question without an answer can't be opened."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-grid": [
    { version: "1.7", date: "2026-12-04", changes: ["Large numbers in the primary text color instead of indigo, like every large number on the site."] },
    { version: "1.6", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cyan is no longer a tone to pick: it left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "The numbered cards variant (three columns) left the library (design lead, 2026-12-03); the number marker stays.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.5", date: "2026-12-02", changes: ["A card's line can mark links and code."] },
    { version: "1.4", date: "2026-12-01", changes: ["The index layout kept, and on phones its last row has no line under it, so it doesn't double the next section's seam.", "In cards and cells a feature's number reads like a large icon: 40px mono in indigo (400 on dark, 500 on light), up from 14px in the muted color.", "Feature text wraps at the reading measure (52ch); the centered wide card's text drops its own wider cap."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards 16px apart instead of 24px; cells unchanged.", "A card's title can be its link, a card can hold several links in a row, and a cover drawing can top a card edge to edge in a hairline frame."] },
    { version: "1.2", date: "2026-11-24", changes: ["An index layout proposed, off by default: the heading held on the left, the features as rows of a hairline list on the right.", "Simple cards drop the plate's inner top light, so their top shows one line.", "Index rows put the icon beside its title, top-align the row, and leave 48px before the description."] },
    { version: "1.1", date: "2026-11-22", changes: ["Features can carry a tag above the title, labeled points, a visual and an id to jump to, and the heading can be left out.", "A wide card takes the whole row, its text on the left and its visual on the right from lg.", "A wide card can put its visual in the center, the title above and the points split on each side, facing it."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-rows": [
    { version: "1.6", date: "2026-12-04", changes: ["Each row's link is a secondary button instead of a text link."] },
    { version: "1.5", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.4", date: "2026-12-01", changes: ["Feature rows without numbers before their titles.", "Feature row titles one step under the section's H2 at every width, 32px on desktop."] },
    { version: "1.3", date: "2026-11-30", changes: ["A row's text shows `code` in mono on a muted fill and **bold** in the text color."] },
    { version: "1.2", date: "2026-11-26", changes: ["Without a header, a row's title is the section's h2, and a lone row is the whole section: its tag as the kicker, its title at section size and its link as a button.", "On phones a row holds one column, so a wide visual no longer stretches it."] },
    { version: "1.1", date: "2026-11-22", changes: ["A row can start with an icon on a tile instead of its number, and carry a tag, labeled points and an id to jump to.", "The header can take a secondary button, and a row's visual replaces the placeholder.", "The tray hugs the visual and sits on the row's outer edge; a visual with its own look shows without a frame."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "feature-tabs": [
    { version: "1.8", date: "2026-12-03", changes: ["On phones the tabs on top stay on one line and scroll and swipe, the selected one kept in view, instead of wrapping (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.7", date: "2026-12-02", changes: ["Every node filled in indigo; the tabs that aren't selected in a softer indigo.", "Centered, its description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px.", "The tabs on top wrap onto another line on phones instead of scrolling sideways."] },
    { version: "1.6", date: "2026-12-01", changes: ["Feature tabs' tabs-on-top layout kept.", "In the vertical layout the rail stops 8px short of each node on both sides."] },
    { version: "1.5", date: "2026-11-30", changes: ["The app window layout dropped.", "The top layout's tabs use the website's one pill: Mona Sans at 14px, the selected one filled with the text color.", "From lg the vertical layout's visual sits on the container's right edge instead of centered in its column."] },
    { version: "1.4", date: "2026-11-27", changes: ["A visual with its own look gets the column's full width, centered, instead of shrinking to fit."] },
    { version: "1.3", date: "2026-11-26", changes: ["The active item's visual replaces the placeholder, on a plate in a tray that hugs it, or bare when it has its own look.", "The header can take a secondary button, and the active item shows its link under its text."] },
    { version: "1.2", date: "2026-11-24", changes: ["Two layouts proposed, off by default: top, the titles as a row of tabs above the media; and window, one app window with the titles as its sidebar.", "No node in a row of tabs, only in a vertical list."] },
    { version: "1.1", date: "2026-11-22", changes: ["The node on the rail beside each item is a hexagon like the brandmark instead of a circle, the active one filled in indigo."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "filterable-index": [
    { version: "1.4", date: "2026-12-03", changes: ["On phones the grid or list toggle scrolls and swipes like every row of tabs, if it ever runs past the screen (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%."] },
    { version: "1.3", date: "2026-11-30", changes: ["The grid or list toggle sits in a filled tray instead of an outlined box.", "A result's meta at the end of its footer is in Mona Sans instead of mono; the industry stays in mono capitals."] },
    { version: "1.2", date: "2026-11-24", changes: ["Every result shows on one page; the numbered pages under the cards are gone."] },
    { version: "1.1", date: "2026-11-22", changes: ["The selected grid or list button is filled neutral-800 on dark and neutral-100 on light, its icon in the text color instead of indigo.", "A result's title on hover and the current page number use indigo's text step, 800 on light instead of 600."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  footer: [
    { version: "1.2", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%."] },
    { version: "1.1", date: "2026-11-24", changes: ["A proposed signature variant, off by default: the link columns as cells split by hairlines with the brand block first, then the logo across the whole container, then the legal bar."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  hero: [
    { version: "1.8", date: "2026-12-04", changes: ["Once copied, the copy button's check is teal, the sign of success, like every check on the site (design lead, 2026-12-04)."] },
    { version: "1.7", date: "2026-12-03", changes: ["Properties, JSON keys and shell flags in its code keep the text color instead of cyan, which left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "The window's three dots colored like a Mac's in the brand's colors, amaranth-500, the neutral and teal-500, with a bit more glass.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.6", date: "2026-12-02", changes: ["Every piece of code has a copy button: the code panel's at its title bar's right, or in its top-right corner without one.", "Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "The centered layout's description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px."] },
    { version: "1.5", date: "2026-12-01", changes: ["In the wide layout, the title and the text sit side by side 64px apart from 1280px, the title taking 60% and the text 40%; below that the text stacks under the title.", "The note under the buttons uses the small text style, so it wraps at the reading measure."] },
    { version: "1.4", date: "2026-11-30", changes: ["Proof points in the text color instead of muted.", "In the split layout, the proof row sits 96px under the text and visual on desktop, up from 48px."] },
    { version: "1.3", date: "2026-11-26", changes: ["The agent prompt sits above the title instead of under the buttons, 16px above it in the centered layout.", "Proof points are a plain row of an indigo icon and a label, 48px apart, instead of a grid of cells, and the hero has no rails.", "A visual can sit bare, with no tray or plate, across the full width with 64px above and below it."] },
    { version: "1.2", date: "2026-11-24", changes: ["A wide layout, as a proposal: the title on the left, the description and buttons on the right, then the visual across the full width and the proof points.", "The agent prompt can show the marks of the agents it's for."] },
    { version: "1.1", date: "2026-11-22", changes: ["A hero can show a real visual in its media slot instead of the placeholder, and a quiet line with a link under the buttons.", "The visual's frame hugs it instead of filling the width, on the right in the split layout."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "install-command": [
    { version: "1.7", date: "2026-12-04", changes: ["Once copied, the copy button's check is teal, the sign of success, like every check on the site (design lead, 2026-12-04)."] },
    { version: "1.6", date: "2026-12-03", changes: ["Properties, JSON keys and shell flags in its code keep the text color instead of cyan, which left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "The window's three dots colored like a Mac's in the brand's colors, amaranth-500, the neutral and teal-500, with a bit more glass.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.5", date: "2026-12-02", changes: ["Long lines of code wrap, never scrolling sideways, each wrapped part hanging two characters in from its line's text.", "Centered, its description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px."] },
    { version: "1.4", date: "2026-12-01", changes: ["In the terminal window, the command lines keep their full width; the new reading measure for small text doesn't apply."] },
    { version: "1.3", date: "2026-11-26", changes: ["Stacked command rows 8px apart instead of 12px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Commands shown with shell syntax colors."] },
    { version: "1.1", date: "2026-11-22", changes: ["A window's dots sit a step above its bar.", "The $ prompt in the indigo made for text, for contrast."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "integrations-directory": [
    { version: "1.4", date: "2026-12-03", changes: ["The logo is silent to screen readers, since the name follows it.", "On phones the categories are tabs again, on one line, scrolling and swiping, the selected one kept in view, instead of a select (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["Each card shows its logo in one color above its name, at an even optical size in a 32px row; the name at the card heading's size.", "On phones the categories are a select with their counts; the tabs show from 768px and wrap instead of scrolling sideways."] },
    { version: "1.2", date: "2026-11-30", changes: ["The category tabs are pills in a tray, the selected one filled, instead of underlined tabs on a line.", "Each tab's count is plain muted text instead of mono, and the search field lines up with the tabs."] },
    { version: "1.1", date: "2026-11-22", changes: ["A card's name turns the link color on hover, and the selected tab's count uses the indigo text color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  legal: [
    { version: "1.3", date: "2026-12-03", changes: ["A paragraph set in lines (lines: true, the Impressum's addresses) keeps its line breaks, so the addresses no longer run together; elsewhere a line break reads as a space, as in a list."] },
    { version: "1.2", date: "2026-11-30", changes: ["The updated date in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-24", changes: ["No breadcrumbs above the title."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "logo-cloud": [
    { version: "1.4", date: "2026-12-02", changes: ["Takes a partner's or an integration's logo (brand), in one muted color, the text color on hover."] },
    { version: "1.3", date: "2026-12-01", changes: ["An optional short heading in the h6 style sits on the left above the logos, with the link on the right.", "The grid holds only logos: its link moves above the grid, and the last logo spans what its row has left, so no cell is empty.", "Columns count the logos only, so twelve logos sit six across."] },
    { version: "1.2", date: "2026-11-26", changes: ["In the grid, a logo with a case study is a link: on hover its cell shows an arrow in the corner and a soft indigo light from the bottom.", "The grid's link is its last cell, centered, and its columns follow the number of cells so the last row is full; cells are 96px tall instead of 112px.", "Logos are sized by area instead of height, from 16 to 40px tall, so a wide wordmark sits shorter than a square mark."] },
    { version: "1.1", date: "2026-11-24", changes: ["Logos come from the customer logo library in one muted color, sized by shape from 28 to 40px tall.", "Two proposed layouts, off by default: wall, a denser hairline grid six across whose logos turn to their colors on hover, and marquee, one row drifting sideways, faded at both ends."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  navbar: [
    { version: "1.7", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): the menu's icons cycle through seven families, so from the fifth item on each takes the next family.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light)."] },
    { version: "1.6", date: "2026-12-01", changes: ["On phones the bar always sticks to the top, blurred over the page, and the menu button's icon is 20px.", "The phone menu fills the screen: the bar's row with the logo on top, the menus as 28px rows showing the products' hexagon marks and the Documentation tile, and Contact Us and Log in pinned side by side at the bottom.", "One bar on every page, with the minimal variant gone, and the logo links to the website's Home page."] },
    { version: "1.5", date: "2026-11-30", changes: ["Tags such as Beta and Waitlist in the sans instead of mono, on desktop and on the phone menu."] },
    { version: "1.4", date: "2026-11-25", changes: ["The pattern tile is the menu's Documentation highlight; the feature card, top band and hub column are gone, with their content and the Documentation mark."] },
    { version: "1.3", date: "2026-11-24", changes: ["The Products menu shows each product as a mark drawn in hexagons on a tinted tile, with its name, tag and a short description, in two columns.", "Documentation gets its own space in the Developers menu, in four layouts to compare: a feature card, a top band, a hub column and a compact tile with a drifting hexagon pattern.", "Menu columns 12px from their hairlines and from the panel's edge, instead of 16px."] },
    { version: "1.2", date: "2026-11-23", changes: ["Every menu panel opens centered under the whole bar, framed in the tray's double border.", "Menu items show a bare, neutral icon instead of a colored tile, in columns of up to five links with a hairline between groups.", "From lg the menus sit at the page's center, the buttons are small, everything in the bar is 14px, and hidden menus such as Solutions are left out."] },
    { version: "1.1", date: "2026-11-22", changes: ["The featured card loses its tinted pattern, and its link takes the link color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  newsletter: [
    { version: "1.1", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "not-found": [
    { version: "1.2", date: "2026-11-26", changes: ["The title at the page heading's size, like every page's H1, instead of the section heading's."] },
    { version: "1.1", date: "2026-11-22", changes: ["The 404 no longer sits over the starfield.", "Links in the help line are indigo instead of the text color."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "page-header": [
    { version: "1.4", date: "2026-12-03", changes: ["The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["Centered, its description wraps at 56ch, about 77 characters, instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px."] },
    { version: "1.2", date: "2026-11-24", changes: ["No breadcrumbs above the kicker and title."] },
    { version: "1.1", date: "2026-11-22", changes: ["Breadcrumb links in the quiet color, turning indigo only on hover."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "partner-directory": [
    { version: "1.3", date: "2026-12-03", changes: ["The logo is silent to screen readers, since the name follows it, and partner names are H4s under a category's H3.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.2", date: "2026-12-02", changes: ["Each partner shows its logo in one color above its name, at an even optical size in a 40px row."] },
    { version: "1.1", date: "2026-11-26", changes: ["Partner cards 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "pricing-calculator": [
    { version: "1.2", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.1", date: "2026-11-26", changes: ["The form and the estimate 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "pricing-tiers": [
    { version: "2.0", date: "2026-12-04", changes: ["The price list, each tier a row of a hairline table, proposed on 2026-11-24, was not approved and left the library: layout is \"grid\" or \"enterprise\" (design lead, 2026-12-04).", "In the grid, every tier's button sits on one line, and its list starts on one line, however long the text above it (the tiers share their rows, CSS subgrid; design lead, 2026-12-04).", "The included items' checks are teal, the sign of success, instead of indigo (design lead, 2026-12-04)."] },
    { version: "1.6", date: "2026-12-03", changes: ["On phones the deployment tabs stay on one line and scroll and swipe, the selected one kept in view, instead of wrapping (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.5", date: "2026-12-02", changes: ["Centered, its description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px.", "The deployment tabs wrap onto another line on phones instead of scrolling sideways."] },
    { version: "1.4", date: "2026-12-01", changes: ["Tier text wraps at the reading measure (52ch); the calculator line keeps its full width, centered."] },
    { version: "1.3", date: "2026-11-30", changes: ["Prices and tier notes in Mona Sans instead of mono.", "The deployment tabs use the website's one pill: the selected one filled with the text color, no indigo underline, no mono."] },
    { version: "1.2", date: "2026-11-26", changes: ["Enterprise tier cards 16px apart instead of 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["A rows layout proposed, off by default: each tier one row of a hairline table (name, price, what's included, action), so the prices line up in one column."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "profile-grid": [
    { version: "1.4", date: "2026-12-03", changes: ["A photo that fails to load falls back to the initials, and the avatar is silent to screen readers, since the name sits beside it.", "The place's pin is 16px with 8px beside it, instead of 14px and 6px.", "The LinkedIn link opens in a new tab.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.3", date: "2026-12-02", changes: ["A profile can show a photo from qdrant.tech, and a location with a pin and a LinkedIn link under a line; the bio is optional."] },
    { version: "1.2", date: "2026-11-30", changes: ["A profile's role is in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-26", changes: ["Profile cards 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "promo-banner": [
    { version: "1.1", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "resource-cards": [
    { version: "1.3", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-12-02", changes: ["A card can take its own Lucide icon when its type isn't one the section knows.", "The list layout's cards sit 16px apart, the card gap, instead of 12px."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards in the grid 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  roadmap: [
    { version: "1.1", date: "2026-12-03", changes: ["The indigo node stays on the stage being built: a product with nothing in progress no longer gives Planned the indigo node, and the other stages' nodes are quiet.", "A product tag's dot sits 8px from its name instead of 6px.", "On phones the product filter stays on one line and scrolls and swipes, the selected product kept in view, instead of wrapping (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.0", date: "2026-12-02", changes: ["First built for the section library (qdrant.tech's /roadmap/): a product filter with counts, then each stage with its count and line over a grid of plans."] },
  ],
  "sdk-grid": [
    { version: "1.4", date: "2026-12-04", changes: ["The languages share their rows (CSS subgrid), so every install line and row of links sits on one line however a name or install line wraps (design lead, 2026-12-04).", "Once copied, the copy button's check is teal, the sign of success, like every check on the site (design lead, 2026-12-04)."] },
    { version: "1.3", date: "2026-12-03", changes: ["Properties, JSON keys and shell flags in its code keep the text color instead of cyan, which left the palette (design lead, 2026-12-03).", "Each language's brandmark on a small bordered tile, and its name as a plain title instead of a filled tile.", "The tiles 32px to match the title, and each mark in its language's color where it keeps 3:1.", "Two marks 8px apart.", "The install line drawn like the design system's input: 36px, its border, fill and padding.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Trays 4px inside their line instead of 6px, their corners 4px rounder than what they hold; a row of tabs on its own 12px instead of 16px, and the glass window's sides 4px.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-11-30", changes: ["In the tabbed layout, the language tabs are pills in Mona Sans at 14px instead of mono 12px, the selected one filled instead of underlined in indigo."] },
    { version: "1.1", date: "2026-11-24", changes: ["Install commands show shell syntax colors."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "security-compliance": [
    { version: "1.2", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The split layout's checks 14px on 24px tiles instead of 16px on 32px, balanced with the items' 14px text.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.1", date: "2026-11-30", changes: ["A feature's tag badge is in Mona Sans instead of mono."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "signup-form": [
    { version: "1.6", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site."] },
    { version: "1.5", date: "2026-12-02", changes: ["Benefit titles at the card heading's size instead of 18px, and a benefit's line can mark links."] },
    { version: "1.4", date: "2026-11-30", changes: ["The closing line under the benefits is in Mona Sans instead of mono."] },
    { version: "1.3", date: "2026-11-26", changes: ["Without benefits, the heading takes the left column beside the form and stays in view as the page scrolls on desktop.", "Benefit cards 8px apart instead of 12px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Benefit cards drop the inner top highlight, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["The waitlist layout's benefit numbers use indigo's text step, darker on light (800 instead of 600)."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "sponsor-tiers": [
    { version: "1.1", date: "2026-12-03", changes: ["The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  stats: [
    { version: "1.4", date: "2026-12-04", changes: ["Large numbers in the primary text color instead of indigo, like every large number on the site."] },
    { version: "1.3", date: "2026-12-03", changes: ["Figures in the indigo of the large numbers, --web-number; a card's line stays in the foreground.", "The lead figure proposal discarded.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-11-26", changes: ["In the cards layout, five cards sit three over two, and cards sit 16px apart instead of 24px.", "A card can show the company's logo instead of its name, and a card with a link is clickable as a whole, its logo brightening on hover.", "The result figure is set in the sans at medium weight instead of mono."] },
    { version: "1.1", date: "2026-11-24", changes: ["A proposed lead layout, off by default: the first figure large across the width, the rest in cells under it."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  steps: [
    { version: "2.0", date: "2026-12-03", changes: ["Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks.", "In the row, the list and the pipeline, each step's number on an icon tile at the icons' size, in the color families' order (01 indigo, 02 teal, 03 blue), instead of the \"Step 01\" label; in the row and the list, the tile sits on the line in the node's place, 8px clear of it, so the line joins the numbers; the list starts level with the heading's title, not its kicker, its line half a tile in so the tiles keep to the column.", "The cells and pipeline layouts removed (design lead, 2026-12-03): layout is \"row\" or \"list\"; the Edge and Hybrid Cloud pages moved from the cells to the row.", "In the list, each step at least as tall as its number tile, so the gap to the next is 40px after the tile or the text, never less.", "From lg, its two blocks side by side 64px apart (--web-split-gap) instead of the 24px column gap, like every split on the site.", "In the row, the steps' texts 48px apart instead of 40px."] },
    { version: "1.6", date: "2026-12-02", changes: ["Every node filled in indigo, like the pipeline's.", "Cells and Pipeline kept: no longer proposals.", "Centered, its description wraps at 56ch, about 77 characters (about 630px at 18px), instead of 768px, and its title at 34ch of its own size, about 45 characters, instead of 1024px."] },
    { version: "1.5", date: "2026-12-01", changes: ["In the row layout, one line runs across all the steps, and each step's text keeps 40px clear on its right.", "Every node stands 8px clear of its line on each side, and each step's mono label is indigo; the cells layout's large numbers are indigo too.", "The pipeline's plates drop the 1/3 count, and every node between them is filled."] },
    { version: "1.4", date: "2026-11-30", changes: ["The cells layout's large numbers in the full muted color instead of a faded one, for contrast."] },
    { version: "1.3", date: "2026-11-26", changes: ["The heading can carry a secondary button in every layout.", "In the cells layout, the large number is the step's label; a label of its own shows only when the step has one.", "In the row layout, steps sit 16px apart instead of 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Two proposed layouts, off by default: cells, each step a cell of a hairline grid led by a large mono number, and pipeline, each step on a plate, the plates joined by a line through a node."] },
    { version: "1.1", date: "2026-11-22", changes: ["The nodes on the line are small hexagons like the brandmark instead of circles."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "team-grid": [
    { version: "1.3", date: "2026-12-03", changes: ["The initials circle is silent to screen readers, since the name sits beside it, instead of announcing \"Photo of\" the name.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.2", date: "2026-11-30", changes: ["Roles in Mona Sans instead of mono."] },
    { version: "1.1", date: "2026-11-26", changes: ["Cards in the grid 16px apart instead of 24px."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  testimonials: [
    { version: "1.7", date: "2026-12-04", changes: ["Large numbers in the primary text color instead of indigo, like every large number on the site."] },
    { version: "1.6", date: "2026-12-03", changes: ["The large quote one weight lighter than the headings: 400 instead of 500.", "The single quote's opening mark is a square quote mark in indigo, in place of the typed one.", "The large quote one size smaller: H6 up to lg, H5 from lg (was H5 from md, H4 from lg).", "Quote and result's figure in the indigo of the large numbers, --web-number.", "The lead quote proposal discarded.", "In the quote wall, cards stacked in a column 16px apart, the same as the columns, instead of 24px.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.5", date: "2026-12-02", changes: ["The single layout's heading block is centered at the new widths: its description up to 56ch, about 77 characters, and its title up to 34ch, about 45."] },
    { version: "1.4", date: "2026-11-30", changes: ["The author's role and company in the sans instead of mono."] },
    { version: "1.3", date: "2026-11-26", changes: ["Quote cards 16px apart instead of 24px in the wall and lead layouts."] },
    { version: "1.2", date: "2026-11-24", changes: ["A lead layout to review: the first quote large on a wide plate and the next three in a row under it.", "A company shows as its logo in one muted color when the customer logo library has it, and as its name otherwise."] },
    { version: "1.1", date: "2026-11-22", changes: ["The large quote mark in the indigo made for text, for contrast."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  values: [
    { version: "1.5", date: "2026-12-03", changes: ["Cyan left the palette (design lead, 2026-12-03): in mixed tones the icons cycle through seven families, so from the fifth item on each takes the next family (green, orange, pink, then indigo again).", "Cyan is no longer a tone to pick: it left the palette (design lead, 2026-12-03).", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.4", date: "2026-12-02", changes: ["The numbered layout's nodes filled in indigo."] },
    { version: "1.3", date: "2026-11-26", changes: ["Cards 16px apart instead of 24px."] },
    { version: "1.2", date: "2026-11-24", changes: ["Simple cards drop the plate's inner top light, so their top shows one line."] },
    { version: "1.1", date: "2026-11-22", changes: ["The node before each number is a hexagon like the brandmark instead of a circle."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
  "with-without": [
    { version: "1.5", date: "2026-12-03", changes: ["The diff layout, a proposal, discarded: the two lists stay side by side on plates, and the layout prop is gone.", "Cards and panels in a plain fill with only their 1px edge: no lighter top and no inner top light.", "Cards' edge in the page's line, the rails' color: the text color at 8% on dark and 9% on light instead of 11% and 10%.", "Icon tiles get a soft light from the bottom, the icon's color at 10% fading to clear at the top, and an edge a step quieter (950 at 70% on dark, 100 on light).", "The kicker leads with the brandmark's cube, its faces in amaranth 400, 500 and 700 on light and 500, 700 and 900 on dark, instead of the hexagon node, and no longer blinks."] },
    { version: "1.4", date: "2026-12-02", changes: ["The check and X icons at 14px on 24px tiles, a little taller than the items' 20.8px title line; the X in the error color, red."] },
    { version: "1.3", date: "2026-11-30", changes: ["Each item's title in the list-item heading style: 16px in the heading weight, with a tighter line height.", "In the diff layout, each list's title in its hunk header is set in the sans."] },
    { version: "1.2", date: "2026-11-26", changes: ["The two lists sit 16px apart instead of 24px."] },
    { version: "1.1", date: "2026-11-24", changes: ["A proposed diff layout, off by default: both lists in one code window, each list's title a hunk header, the cases for it as added lines (+, teal) and the cases against it as removed ones (-, orange)."] },
    { version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] },
  ],
}

// A section's releases, newest first; a section with none yet is at 1.0, as first built.
const firstRelease: SectionRelease[] = [{ version: "1.0", date: "2026-11-21", changes: ["First built for the section library."] }]

export function sectionReleases(id: string): SectionRelease[] {
  return releases[id] ?? firstRelease
}

export function sectionVersion(id: string) {
  return sectionReleases(id)[0]!.version
}
