// The website's guidelines (design lead, 2026-11-22): every rule for building qdrant.tech from this library, in one place,
// for the team and for agents, here and in the Hugo build. The studio shows them first in Web, Docs, Guidelines.
//
// This file is the source of the website's rules. When the design lead decides a rule, add it here in the same commit as the
// change, in its group, with who decided it and when. web/AGENTS.md keeps only how to work in this repo (adding a
// section, a pattern, the helpers) and points here for the rules.

export type Guideline = {
  // The rule, as a short imperative title.
  title: string
  // What it means in practice: values, where it applies, the exceptions.
  text: string
  // Who decided it and when, "design lead, 2026-11-21". Leave out for rules that come from elsewhere in the repo.
  decided?: string
  // Where its values live, a repo path.
  source?: string
}

export type GuidelineGroup = {
  id: string
  title: string
  intro: string
  rules: Guideline[]
}

export const guidelines: GuidelineGroup[] = [
  {
    id: "foundations",
    title: "Foundations",
    intro:
      "The website is built from the design system and its primitives, on its own surfaces, in dark and light.",
    rules: [
      {
        title: "Build from the design system",
        text: "Use the design system's components, colors, type, spacing and radii, through their tokens. A section never sets its own colors, fonts or radii, and never a hex value.",
        source: "design-system/",
      },
      {
        title: "Lay out on a 1200px container",
        text: "A 1440px design width and a 1200px content container, 24px between columns. Space separates sections, not lines: every section is 64px inside at the top and the bottom, so two sections are 128px apart from the last content to the next heading; a section heading is 48px above its content (80px from lg above a row of steps when the heading's text and button sit on its right, design lead, 2026-12-15); and a heading over content made of headed blocks (the Engine's feature rows, each with its own heading) is a super-heading, 128px above it, the sections' gap, so the headings under it read as its children (SectionHeader superHeading; the feature rows' heading is one). It was 80 to 120px of padding per section and 40 to 64px under a heading until 2026-12-14. Under lg (phones and tablets) it's tighter: sections 40px inside at the top and the bottom, so 80px apart; a heading 32px above its content; a super-heading 64px above its blocks (design lead, 2026-12-16; the desktop values until then). Spacing comes from the 4px scale.",
        decided: "Design lead, 2026-11-21 (the container was 1110px); the spacing 2026-12-14, the home's as the system",
        source: "web/styles/web.css (the layout values on [data-web], .web-super-heading), primitives/spacing/",
      },
      {
        title: "Cards are 8px apart",
        text: "Cards side by side or stacked (bento tiles, card grids, result cards, steps, small stacked option cards) are 8px apart (16px, one step under the layout's 24px column gap, until 2026-12-14). In a wall of quote cards, the gap between cards stacked in a column is the same as between columns (2026-12-03). Columns of a layout, like text beside media, keep 24px (--qd-layout-column-gap). Use --web-card-gap for any new grid of cards.",
        decided: "Design lead, 2026-11-26; quote walls 2026-12-03; 8px 2026-12-14",
        source: "web/styles/web.css",
      },
      {
        title: "Every radius is 4px",
        text: "Cards, trays, buttons, fields, tags, menus and images on the website are rounded 4px: every shadcn radius name the components read, and --radius, are 4px inside the website. The primitives keep their radii, and a product screen shown on a page (data-context=\"product\") keeps the design system's own. Never set a radius by hand.",
        decided: "Design lead, 2026-12-14 (from Home E, 2026-12-12)",
        source: "web/styles/web.css (the radius on [data-web])",
      },
      {
        title: "The page is one canvas, in space",
        text: "Every page floats in space, the home's, at its two ends: a very sparse field of stars in the Planet ring's dust, moving at half the page's scroll, shows over the hero (or the page header) and over the closing call to action and the footer, and thins out between them, star by star, over 640px, so the middle of the page, where people read and compare, is plain. No layer fades the stars out: there are just fewer of them, the further from those sections. The stars twinkle slowly while the page moves (a scroll, the pointer) and hold still once nothing does, picking up where they paused, so an idle page does no work (2026-12-15; they twinkled all the time until then). The sections that carry them are marked data-web-stars (Hero, PageHeader, Cta's closing layout, Footer, and on pages that open without a hero, the blog's heading and a blog post's title), and nothing else is. The pointer's cursor frame, which wraps what it can click, stays on the whole page (Page, web/lib/page.tsx, every page's root; the studio's frames show each section as it sits on a page). It's for a mouse or trackpad only: it shows on a device that hovers with a fine pointer, (hover: hover) and (pointer: fine), at 640px and wider. Touch devices and phone widths never show it, so a tap or a scroll never leaves a frame behind, and the studio's Mobile view doesn't either (design lead, 2026-12-16). A section has no background of its own, so the stars and a page pattern run behind every section; a section that sets a theme or a surface (a raised band) keeps its own. The hero's pattern layer reaches half the hero's height below it, so its pattern carries on behind the next sections, under their cards, and fades out over the lower part of that reach, so a pattern that fills its box (Space) never ends on a hard edge.",
        decided: "Design lead, 2026-12-14 (from Home E, 2026-12-12; the space on every page and the fade 2026-12-14; the twinkle paused while idle 2026-12-15; the stars only at the page's ends 2026-12-14, behind the whole page until then: motion at the edge of sight slows reading, and none of nine peer sites runs an effect behind the whole page)",
        source: "web/lib/page.tsx, web/visuals/dust-stars.tsx, web/lib/section.tsx, web/styles/web.css",
      },
      {
        title: "Two blocks side by side are 64px apart",
        text: "Wherever two blocks of content sit side by side from lg (a heading beside its steps, list, form, FAQ or tabs; text beside code, a terminal or a visual; a split heading, its title beside its text; a promo's text beside its cover; a group's title beside its cards; a sidebar beside an article), they're 64px apart, the same in every section, instead of the layout's 24px column gap, which read too tight. Under lg they stack with their own gap. Cards keep their 8px. The exceptions are 96px apart: the contact and sign-up forms from the content beside them, and a blog post's or legal page's text from its contents, the two centered on the page (2026-12-05), and the stack of feature tabs from its active row's content (2026-12-15).",
        decided: "Design lead, 2026-12-03",
        source: "web/styles/web.css (--web-split-gap)",
      },
      {
        title: "Content under a rule starts as far from it as the section ends",
        text: "Where a rule splits a section (the home page's Filter, Fuse, and Rerank band over its rows of diagrams), what's under it starts as far below the rule as the section's own padding, so the first diagram sits as far from the rule as the last one from the section's bottom line, measured on the diagram cards. 48 and 64px left the first diagram too close to the rule.",
        decided: "Design lead, 2026-12-11",
        source: "web/sections/feature-rows.tsx",
      },
      {
        title: "Pages are built from the library",
        text: "A page is made of the library's sections, with its copy in a content file and real visuals (product screens, diagrams) passed to the sections' visual slot. If a page needs something a section can't do, add it to the section as a prop or a slot, so every page gets it. Never a page-only section.",
        decided: "Design lead, 2026-11-22",
        source: "web/pages/, web/visuals/",
      },
      {
        title: "Use the breakpoints from the primitives",
        text: "Every section works from phone (390px) to desktop. Grids collapse to one column on phones, and nothing scrolls sideways, not even inside its own box, except a row of tabs: on phones it stays on one line, scrolls and swipes, snapping to a tab, with no scrollbar, fading out over its last 32px on the side with more tabs, and the selected tab scrolls into view when it changes (design lead, 2026-12-03). That covers a filter's categories too, which were a select on phones, and every row of tabs, which wrapped onto more lines (2026-12-02). A row of options in a form (radio pills) still wraps. On phones a comparison table shows one column at a time, picked in a row of tabs over its rows, with that column's button under them (design lead, 2026-12-02).",
        source: "primitives/breakpoints/, web/sections/comparison-table.tsx, web/lib/tabs.ts, web/lib/use-tab-row.ts",
      },
      {
        title: "A page is all dark or all light",
        text: "The website is either fully dark or fully light, never a light run inside a dark page: every section follows the page's theme. Sections differ only by surface (default or raised). Inside the website, the design system's page, card, popover and highlight colors are the background roles, so its components follow. On dark the website is quieter than the roles: menus on neutral-925, cards a touch darker (design lead, 2026-11-22: 40% of the way from neutral-925 to the page's neutral-950, a mix since the palette has no step between them), highlights and hovers on neutral-900, a raised band's cards on neutral-900.",
        decided: "Design lead, 2026-11-21 and 2026-11-22",
        source: "web/styles/web.css",
      },
      {
        title: "Dark by default, and the reader can switch to light",
        text: "qdrant.tech opens dark, the brand's space, depth and technical confidence, and offers a switch to light, calm and made for reading. Every section, pattern and visual works in both themes, so a page built from the library needs nothing more for light. The whole page switches at once (above). The color guidelines are on the studio's Color page, Guidelines.",
        decided: "Design lead, 2026-11-30",
        source: "studio/lib/color-guidelines.ts",
      },
    ],
  },
  {
    id: "type",
    title: "Type",
    intro: "Mona Sans, with ss05 and ss06 on, in the type set's sizes.",
    rules: [
      {
        title: "Headings from 56px, in Medium (a trial)",
        text: "H1 56, H2 48, H3 40, H4 32, H5 24, H6 20: steps of 8 down to 24, then 20. Line heights 1.11, 1.13, 1.16, 1.2, 1.27 and 1.33, on the same curve as before. In Medium instead of SemiBold. Never Bold. If it's kept, it moves into the type primitives. Until 2026-11-24 the trial started at 60 (60, 52, 44, 38, 30, 22).",
        decided: "Design lead, 2026-11-21; from 56px on 2026-11-24",
        source: "web/styles/web.css",
      },
      {
        title: "More sizes than a creative",
        text: "The creative limit of two text sizes doesn't apply: web pages need more sizes, and tables may right-align numbers.",
        source: "design-system/AGENTS.md",
      },
      {
        title: "A page's H1 is always the page heading",
        text: "Every page's H1 uses the page heading size (heading.page, the largest heading at each width), whatever opens the page: a hero, a page header, the blog's posts heading, a post's title, the 404. Section titles below it are section-sized.",
        decided: "Design lead, 2026-11-26",
        source: "web/lib/type.tsx",
      },
      {
        title: "A list item's title is 16px",
        text: "Under a card or column title, the title of a list item or a row (a with-and-without list, the blog's rows beside its featured post) is 16px in the heading weight (heading.item), one step under the card title's 20px, so the list stays under its title. It's still a heading for screen readers.",
        decided: "Design lead, 2026-11-30",
        source: "web/lib/type.tsx",
      },
      {
        title: "A customer story's title reads as a paragraph",
        text: "On the Customers page, a story card's title is set like a paragraph: 16px in Regular, at the paragraph's line height and in its color (text.secondary, muted-foreground), turning indigo on hover, so the customer's logo above it leads; the same in the list view. It's the website's one heading off the scale, marked data-heading-scale=\"kept\" so review:web lets it through. 18px in the text color until 2026-12-16.",
        decided: "Design lead, 2026-12-05 (Regular), 2026-12-09 (kept at 18px) and 2026-12-16 (16px in the paragraph color)",
        source: "web/sections/filterable-index.tsx, review/web/review.mjs",
      },
      {
        title: "A large quote is one weight under the headings",
        text: "A quote set large (a testimonial's single quote or a quote beside a result) is set one level under the row headings, H6 (20px) up to lg and H5 (24px) from lg (2026-12-03), and one weight lighter: Regular (400) with the trial type's Medium headings, Medium (500) with the current type's SemiBold, so a long quote reads as someone speaking, not as a heading.",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/testimonials.tsx (largeQuote)",
      },
      {
        title: "The single quote opens with a square quote mark",
        text: "A testimonial's single large quote opens with a square quote mark, not a typed one: each half a narrow solid block with a slanted tail, in indigo, 44px on phones and 52px from tablets up, centered above the quote. A hexagon dither version was tried and dropped the same day.",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/testimonials.tsx",
      },
      {
        title: "Mono is for code, uppercase eyebrows and numbers",
        text: "Mona Sans Mono sets code (snippets, commands, file names), uppercase kickers and labels (eyebrows) and figures. It never sets words in sentence or title case: a price line (\"Free forever\"), a note, a role, a date, a badge, a tab or a footnote is in Mona Sans, like a subheading or a result card's line (\"2-3x revenue\").",
        decided: "Design lead, 2026-11-26; words in sentence case moved to Mona Sans 2026-11-30",
        source: "web/sections/stats.tsx, web/sections/pricing-tiers.tsx",
      },
      {
        title: "No eyebrows on the pages",
        text: "No page has an eyebrow: no kicker (the mono label above a heading) over a section, a hero, a page header or a feature row; the heading opens the block on its own. The sections keep the kicker option for the library, unused on the pages. A badge on a card or row (\"Runs in the browser\"), a tab's name, a group's label in a list and a table of contents' title aren't eyebrows and stay.",
        decided: "Design lead, 2026-12-15",
        source: "web/content, web/pages",
      },
      {
        title: "Kickers are 12px, and their node sits on the first line",
        text: "A kicker (the mono label above a heading, in the library only: no page uses one since 2026-12-15) is 12px at every size (it was 14px until 2026-11-24). It leads with the cube at the center of the logo's brandmark (2026-12-03; a hexagon node until then), its three faces in amaranth with more contrast than the logo's so they read apart at this size: a light top, a middle left face and a dark right face, softened so it blends a little into the page: amaranth 400, 500 and 700 on light, 500, 700 and 900 on dark (2026-12-03; 400, 600 and 800 on both before). The logo itself keeps its own colors. 10px tall and still (it blinked like a live readout until 2026-12-03). It's centered on the kicker's first line, so a kicker that wraps keeps it beside its first word, not between the lines.",
        decided: "Design lead, 2026-11-24; the cube 2026-12-03",
        source: "web/lib/type.tsx, web/lib/section-header.tsx, web/lib/node.tsx (Cube)",
      },
      {
        title: "Running text keeps a reading measure",
        text: "A left-aligned paragraph never runs the full width of its container: a line of running text holds about 60 to 75 characters, the range that reads best (66 is the classic ideal; WCAG 1.4.8 asks for 80 at most). The measure counts characters, never pixels (2026-12-02): it's set in ch, the width of the font's zero, so it holds the same number of characters at every text size. The 20px, lead, body and small text styles stop at 52ch, which holds 66 to 72 characters of Mona Sans, even when the container is wider, like a section header above a full-width visual. A narrower container keeps its own width. A left-aligned section heading block (its kicker, title and text) is one box as wide as its text's measure, so the title wraps at the same edge as the paragraph under it and the block reads as one aligned column; a page's H1 in a left-aligned hero keeps its layout's width. A blog post doesn't take the measure (2026-12-02): its title takes the whole container, balanced across its lines, and its prose reads at 18px across the post's 680px column, filling it like its code and figures do: about 78 characters a line, and 85 at most, so some lines pass WCAG's 80 (design lead, 2026-12-22; 600px, 76 at most, from 2026-12-03), in a color between the primary and secondary text colors (--web-prose: neutral-300 on dark, neutral-800 on light), so long text is softer than its headings, bold text and inline code, which keep the primary one (design lead, 2026-12-22). Its headings are 56px (H1), 32px (H2) and 24px (H3) on desktop, stepping down the scale: 48, 24 and 20px from md, 32, 20 and 20px on phones; legal pages, benchmark reports and security advisories keep 24 and 20px (design lead, 2026-12-22). The column and the contents sit together at the center of the page, 96px apart (2026-12-05). Centered blocks are the exception: they grow wider for balance, the title up to about 45 characters (34ch at its own size) and its text up to about 77 (56ch), still under 80, so a centered hero or closing call to action doesn't stack into a narrow tower of lines. Headings outside a heading block and single-line rows (a list of chips, a price line) aren't running text. A post's excerpt in the blog's listing runs the post's full width: the post's width holds it, and it's three lines at most (design lead, 2026-12-05).",
        decided: "Design lead, 2026-12-01, 2026-12-02 (in characters, blog posts), 2026-12-03 (the 600px post column) and 2026-12-22 (680px, its text color)",
        source: "web/styles/web.css (--web-measure, --web-measure-centered, --web-measure-title, --web-prose), web/lib/type.tsx",
      },
      {
        title: "Paragraphs wrap with text-pretty",
        text: "Running text keeps the browser's text-pretty, which avoids a lone last word. It sometimes leaves a shorter line inside a paragraph; that's accepted.",
        decided: "Design lead, 2026-12-09",
      },
      {
        title: "A long text's title sits on its left edge",
        text: "Where a page reads like a document, with its contents beside it (a legal page, Bug Bounty), the H1 starts on the text's left edge, over the reading column, not centered over the page.",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/legal.tsx",
      },
      {
        title: "A heading with no text beside it takes more width",
        text: "When a section's heading block has no paragraph (only a kicker, or an action on its right), its title isn't held to the paragraph's 52ch box: it wraps at its own measure, about 45 characters (34ch at the title's size, the centered title's measure), so a long title doesn't stack into five lines beside an empty space. With an action, the title takes the row and the action stays pinned to the right on the same line from md. A split header with nothing on its right but an action becomes that same row instead of a half-width column. A page's H1 keeps its hero's layout.",
        decided: "Design lead, 2026-12-05",
        source: "web/lib/section-header.tsx",
      },
      {
        title: "A hyphenated word never breaks in a title",
        text: "A section's title never breaks a line at a hyphen: \"High-Performance\" wraps as one word, never leaving \"High-\" alone at a line's end (SectionHeader keeps each hyphenated word whole).",
        decided: "Design lead, 2026-12-05",
        source: "web/lib/section-header.tsx",
      },
    ],
  },
  {
    id: "color",
    title: "Color",
    intro:
      "Amaranth is the accent, indigo the second color, and every colored text or mark follows the color guidelines.",
    rules: [
      {
        title: "Follow the color guidelines' contrast steps",
        text: "A colored text or icon takes the step the color guidelines give for its theme, so it is lighter on dark than on light. Text: 400 or lighter on dark, 700 or darker on light. Icons and marks: 400 on dark, 600 on light. Use the roles that hold these steps (primary.text, secondary.text, the status roles) before a palette step.",
        decided: "Design lead, 2026-11-22",
        source: "primitives/colors/README.md",
      },
      {
        title: "A disabled option stays faded",
        text: "An option that can't be chosen, like a product screen's \"More vCPU + GPU\" or a greyed disk speed tier, keeps its faded look, under 4.5:1: WCAG exempts inactive controls. It's still marked disabled, so screen readers say so.",
        decided: "Design lead, 2026-12-09",
      },
      {
        title: "Links are indigo",
        text: "Text links take secondary.text: indigo-400 on dark, indigo-700 on light (800 until 2026-11-24), underlined on hover and one step lighter, so the hover shows: indigo-300 on dark, indigo-600 on light (2026-11-24) (the .web-link class, and ArrowLink for \"Read more >\" links). ArrowLink's chevron is as heavy as the text (a 0.116em stroke, Mona Sans Medium's stem) and 1em in size, and on hover it slides right and gains a shaft, a chevron becoming an arrow, in 200ms (2026-11-24). It follows the link's last word like a letter: a link that wraps takes it to its second line, never leaves it alone at the far edge (2026-12-05). A link that reads as text, like a card's title, keeps the text color and turns indigo on hover (.web-link-quiet). A link inside running text is always underlined (underline underline-offset-4): in a paragraph, the hero's note, an FAQ answer, the changelog's highlights, contact's option cards, a comparison table's cell, legal and blog post text, the 404's help line. Indigo is 2.8:1 against the body text on dark and 2.1:1 on light, under the 3:1 WCAG 1.4.1 asks when color alone sets a link apart, so the underline is the cue (2026-11-30, confirmed 2026-12-03). A link that stands alone (the nav, menus, footer columns, card titles, a card's link row, breadcrumbs, ArrowLink) underlines only on hover. Buttons and tabs never underline. Menus and the footer keep their own hover. Calls to action are buttons, never links. The one exception is Managed Cloud's Spin Up a Qdrant Cluster cards, which end in arrow links (Start Free, Talk to the Team, View on GitHub) as on qdrant.tech (design lead, 2026-12-09).",
        decided: "Design lead, 2026-11-22, 2026-11-24, 2026-11-30 and 2026-12-03",
        source: "web/styles/web.css",
      },
      {
        title: "Bullets take their text's color",
        text: "A list's bullet is the same color as its text, never indigo or amaranth and never a line color: the browser's own marker, with no color of its own (no marker: class), in the post's and legal pages' lists, a note's list, the changelog's highlights and the FAQ's answers alike. A number in an ordered list does the same.",
        decided: "Design lead, 2026-12-05",
        source: "web/sections/article.tsx (Prose), web/sections/changelog.tsx, web/sections/faq.tsx",
      },
      {
        title: "Indigo is the action color, amaranth stays small",
        text: "The primary button (indigo-600, 700 on hover, 400 disabled), checks and the other controls that take the accent are indigo on every page. Amaranth stays small: the logo, the kicker's cube, the diagrams' Qdrant role and small brand marks; never a flat fill behind text, and no gradient on text. Red is for errors. A page's root still sets data-context=\"marketing\" next to data-web; the website sets that context's accent to indigo. Product screens shown on a page keep data-context=\"product\", indigo too. Amaranth was the accent, for the primary button, from 2026-11-23 to 2026-12-14.",
        decided: "Design lead, 2026-12-14 (amaranth from 2026-11-23)",
        source: "web/styles/web.css (the accent on [data-web])",
      },
      {
        title: "Indigo is the second color",
        text: "A thread through the website: nodes, the active state of tabs and steps, links and checkmarks. Marks use --web-indigo (indigo-400 on dark, 600 on light), text uses --web-indigo-text (400 on dark, 700 on light). Large numbers (a feature's, a stat, a story's or a result's figure) are never indigo: they're in the primary text color (2026-12-04; indigo from 2026-12-01 to 2026-12-03). It's the secondary color, so the website carries it strongly, always, not as an option (2026-11-24). Never a flat fill behind text.",
        decided: "Design lead, 2026-11-21, 2026-11-24 and 2026-12-03",
        source: "web/styles/web.css",
      },
      {
        title: "Color peaks at the hero and the closing call to action",
        text: "Neutral carries the page. The hero carries the page's stars and its visual, with no band of light (design lead, 2026-12-14; the Space pattern and its indigo light until then), and the closing call to action is the last peak, with its dust planet (its globe's indigo vectors until 2026-12-15); the sections in between stay neutral, with color only in icon tiles, diagrams and code. Sections share the page's space: space separates them, never lines or color bands, and a raised band sets one block apart at most once a page. The primary button is the navbar's and one in a section that asks for an action (the hero and the closing call to action); any other button there is secondary, and the sections in between have no primary button, except where the page on qdrant.tech has one there: Pricing's plan and table buttons, a subscribe band, a promo banner's action keep their primary button (design lead, 2026-12-02). A button to sign up, contact us or log in is the primary button, one at a time: side by side, sign up outranks contact, and contact outranks log in (design lead, 2026-12-04, below in Actions). On a page, about 85% neutral, 8% indigo, 5% supporting colors and 2% amaranth, read by eye.",
        decided: "Design lead, 2026-11-30; primary buttons where qdrant.tech has them mid-page 2026-12-02",
        source: "studio/lib/color-guidelines.ts",
      },
      {
        title:
          "Text on color: small on a tint, labels on a solid, and amaranth apart from red",
        text: "Titles and body text sit on neutrals. A kicker, chip or tag may sit on its family's soft tint (950 on dark, 100 on light) in that family's text color, and a button label on a 600 solid; never a title or paragraph on a solid amaranth or indigo fill. Errors on a page or form show in red text and icons through the status roles, never next to amaranth, so neither reads as the other. The full pairing matrix is on the studio's Color page, Guidelines.",
        decided: "Design lead, 2026-11-30",
        source: "studio/lib/color-guidelines.ts",
      },
      {
        title: "Focus is indigo",
        text: "Every focus ring and focused field on the website is indigo (indigo-600 at 30%, 40% on buttons), never amaranth: an amaranth ring next to a field reads like an error. It's the design system's ring in every context.",
        decided: "Design lead, 2026-11-24",
        source: "design-system/styles/globals.css (--ring)",
      },
      {
        title: "Code has syntax colors",
        text: "Code on the website, in panels, terminals and install lines, is colored by role, like VS Code's default themes, in the palette: keywords purple, functions and shell commands blue (VS Code's yellow; the palette has none), types and classes teal, strings orange, numbers green, constants like True, None and null indigo, and comments in the muted text color. Names, parameters, properties, JSON keys, shell flags, operators and brackets keep the text color (they were cyan until cyan left the palette, design lead, 2026-12-03). The 300 step on dark, the 700 step on light, each at 5:1 or more on a code panel. Never amaranth or red in code. Every language Qdrant's docs and client libraries use is colored: Python, TypeScript and JavaScript, Rust, Go, Java and C# (the last four since 2026-12-17, plain text until then), and JSON, shell and HTTP for the REST API, recognized from a file name or a tab's label (Rust, Go, Java, C# or .NET).",
        decided: "Design lead, 2026-11-24; properties in the text color 2026-12-03; Rust, Go, Java and C# 2026-12-17",
        source: "web/lib/code.tsx, web/styles/web.css",
      },
      {
        title: "Every piece of code has a copy button",
        text: "Every code sample a visitor might run or paste has a copy button: code panels, code tabs, a code showcase, an article's code, install commands and one-line snippets. It's the same quiet icon button everywhere (Copy, then a check for two seconds), and it copies the code exactly as shown, the open tab's when there are tabs. In a panel with a title bar or tabs it sits at the bar's right end, outside the tabs so it stays in view when they scroll, without making the bar taller; a panel with no bar has it in the code's top-right corner; a one-line snippet or a command has it at the line's end. If the browser can't copy, it shows an x in the error color for two seconds and says to select the code instead. A screen reader hears Copied or Couldn't copy. A response or output shown beside code isn't code to run, so it has none.",
        decided: "Design lead, 2026-12-02",
        source: "web/lib/copy-button.tsx",
      },
      {
        title: "Code never scrolls sideways",
        text: "No code on the website scrolls sideways, at any width: code panels, code tabs, a code showcase and its response, an article's code and install commands. A line too long for its panel wraps, at a space when it can and inside a long word or URL when it can't, and its wrapped part hangs two characters in from where the line's text starts, so it reads as the same line and the indentation still shows the structure. The code itself is never changed to fit: no line breaks added, nothing cut, and copying it, by the button or by hand, gives the exact code. It shows every character as typed, with no ligatures: `--version` reads as two hyphens, never one joined dash (2026-12-05). Where a copy button sits in the code's corner, the code keeps clear of it. One-line snippets (CopySnippet: the hero's prompt for agents, install lines) are the exception: they stay on one line and end in an ellipsis when they don't fit, since their copy button copies the whole command (design lead, 2026-12-03).",
        decided: "Design lead, 2026-12-02",
        source: "web/lib/code.tsx (Code's block mode), web/styles/web.css (.web-code)",
      },
      {
        title:
          "Charts: Qdrant in amaranth, the rest in indigo and the supporting colors",
        text: "A chart takes indigo and the supporting colors. Amaranth is only for Qdrant itself: in a comparison, like a benchmark, Qdrant's series is amaranth, the brand's color (--web-chart-qdrant: 500 on dark, 600 on light), so the eye goes to it (design lead, 2026-12-01; it was indigo). The other brands' series are one neutral that keeps 3:1 on the card (--web-chart-other: neutral-600 on dark, 500 on light), so they read as data, never as disabled (2026-12-03). Every chart has labels or a legend, never color alone.",
        decided: "Design lead, 2026-11-30, 2026-12-01 and 2026-12-03",
        source: "primitives/colors/README.md (Using color), web/styles/web.css (--web-chart-*)",
      },
      {
        title: "Diagrams take the palette color nearest to the Figma's",
        text: "By OKLab distance, through its --qd-color-* variable, never a hex. Fills, borders and dots use the dark theme's value; colored text and icons use the contrast steps above. Give every color a light value.",
        decided: "Design lead, 2026-11-16",
      },
      {
        title: "On Hybrid and Private Cloud, Qdrant's parts in diagrams are indigo",
        text: "On the Hybrid Cloud and Private Cloud pages, the parts Qdrant runs or operates in a diagram (Qdrant Cloud, the Operator, the clusters, the Helm charts, the Qdrant Operates key) are drawn in indigo, like the rest of the diagram, not in amaranth. Only Qdrant's brandmark stays amaranth. The page sets data-web-diagram-accent=\"indigo\" on its root; the diagram kit draws the brandmark in its own brand color.",
        decided: "Design lead, 2026-12-15 (amaranth, the diagram system's color for Qdrant itself, before)",
        source: "web/styles/web.css ([data-web-diagram-accent]), web/pages/hybrid-cloud.tsx, web/pages/private-cloud.tsx, diagrams/kit/brands.ts",
      },
    ],
  },
  {
    id: "icons",
    title: "Icons",
    intro: "Lucide only, in color, on a tinted tile.",
    rules: [
      {
        title: "Lucide only",
        text: "Never draw an icon or use another set. Use the nearest Lucide icon when a design has another one. The one exception is Qdrant's product marks: custom, from simple shapes, drawn in hexagons (design lead, 2026-11-24, exploring; web/lib/hex-icon.tsx, in Docs, Product marks). The Products menu doesn't use them since 2026-12-15: its links have Lucide icons like every menu.",
        source: "brand-assets/icons/",
      },
      {
        title: "Icons are indigo",
        text: "Every icon on the website is indigo, on every page and in every section: one color, never a mix of families, never amaranth. An icon sits on an IconTile: a small indigo tile with a subtle tint, a soft light from the bottom (transparent at the top, the icon's color at 10% at the bottom) and a hairline in it, a step quiet: indigo 950 at 70% on dark, 100 on light (2026-12-03). The icon is the solid indigo (400 on dark, 600 on light). A number in a tile's place (01, 02…), a bare icon (the bento's cards) and a list's check marks are indigo too. Red is the error color, not a choice: only for what's wrong or against, like the X before a case against (tone \"error\", 2026-12-02). Not icons, so they keep their colors: a product's color on its mark and tag (the changelog and roadmap), the architecture diagram's numbered notes, status colors (the system status, a copied or failed copy) and drawn visuals. Until 2026-12-15 an icon took one of seven color families, and a set of equal features cycled through them. The one exception is the navbar's menus (below).",
        decided: "Design lead, 2026-12-15 (indigo only); the tile 2026-11-21 and 2026-12-03; the error tone 2026-12-02",
        source: "web/lib/tone.tsx",
      },
      {
        title: "A tinted tile has a light from the bottom",
        text: "Every tile with a colored fill and a colored edge has the same soft light from the bottom: clear at the top, its own color at 10% at the bottom, so tinted tiles read alike across the website. Icon tiles, the events' date tiles (2026-12-05), the architecture diagram's number tags and a diagram's highlighted chips (the engine page's deployment options, the blog's tracker tiers, nested filter and TurboQuant types) all have it, through one class (.web-tint-light, built into .web-icon-tile and .web-tone-tag). A new tinted tile uses it too; a tinted region that holds other tiles (a plane, a panel) doesn't.",
        decided: "Design lead, 2026-12-03",
        source: "web/styles/web.css (.web-tint-light)",
      },
      {
        title: "Menu icons are bare and neutral",
        text: "In the navbar's menus, every link is the same: a Lucide icon with no tile and no color, bare, 16px, in the muted text color, turning to the text color when its item is hovered or focused, then its label and an optional tag, with no description, so the menu reads as a list of words (Cloudflare's menus were the reference). The Products menu too: from 2026-11-24 to 2026-12-15 it was the menu's special section, each product with its mark drawn in hexagons on a 48px tile in its color family, a larger label and a one-line description.",
        decided: "Design lead, 2026-11-23; the Products menu like the others 2026-12-15",
        source: "web/sections/navbar.tsx",
      },
      {
        title: "Icon lines are pixel perfect",
        text: "An icon's line is always 1px, 1.5px or 2px, by its size, never a fraction from scaling: 1px for 12, 14, 16 and 18px icons, 1.5px for 20, 24 and 32px, 2px for 40px and above. An icon set in a line of text, like the Documentation tile's arrow, follows the text instead: its stroke scales with the text, as heavy as the letters (.web-icon-text, 2026-11-24).",
        decided: "Design lead, 2026-11-22",
        source: "web/styles/web.css",
      },
      {
        title: "Buttons may have one icon",
        text: "Web buttons may have one Lucide icon before or after their text, or be icon-only (close, copy, more). The creative button stays text only.",
        decided: "Design lead, 2026-11-18",
      },
      {
        title: "A check is teal, for success",
        text: "Every check mark on the website is teal, the sign of success: bare, like a pricing tier's or a comparison table's included item and a copy button once it has copied, in the teal tone's icon color (--web-success: teal-400 on dark, teal-600 on light), or on a tile, in the teal tone (a bento's checklist, a case for, security's checklist). The homes' compact bento keeps its checks bare, at its 14px text's size, with no tile, and its items 4px apart, as its list is a small paragraph (design lead, 2026-12-12). Never indigo or another family, whatever the set's tone around it. Red stays the X of what's wrong or against.",
        decided: "Design lead, 2026-12-04",
        source: "web/styles/web.css (--web-success)",
      },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    intro: "Buttons for calls to action, links for the rest.",
    rules: [
      {
        title: "Primary and secondary buttons come from the design system",
        text: "The primary action is the design system's primary button (indigo on the website since 2026-12-14; amaranth before). A secondary action is its secondary button, white on light. Beside a secondary, the primary always comes first: on the left, and on top when the buttons stack on phones, whichever order the page passes them in (design lead, 2026-12-05; ActionGroup). The navbar keeps its own order, its primary ending the bar.",
        decided: "Design lead, 2026-11-21; the primary first, 2026-12-05",
        source: "design-system/styles/components/, web/lib/link-button.tsx (ActionGroup)",
      },
      {
        title: "A button beside text aligns to the bottom",
        text: "Wherever a button or a group of buttons sits on the right and text on the left, the button aligns to the bottom of the text, on its last line, never centered on it or at its top: a section header with its action on the right, a call to action on one line, a promo strip, a note with its action, a header band with its button on the right. Where they stack, on phones, the button goes under the text as usual.",
        decided: "Design lead, 2026-12-10",
        source: "web/lib/section-header.tsx, web/sections/cta.tsx, promo-banner.tsx, with-without.tsx, feature-rows.tsx",
      },
      {
        title: "Sign up, contact and log in take the primary button, one at a time",
        text: "A button that reaches the reader's account or Qdrant's people, to sign up (Start Free, Get Started on Qdrant Cloud), contact us, talk to our team or sales, or log in, is the primary button wherever it sits on its own: a card, a promo. In a row of plans (pricing tiers, a comparison table's columns) only the highlighted plan's button is primary, whatever the others lead to (design lead, 2026-12-04). Two primary buttons never sit side by side, so where they meet in a group (the navbar, a hero, a call to action, a heading's actions), one is primary by rank and the rest step down to secondary: 1 sign up, 2 contact us or sales, 3 log in. The navbar keeps Start Free primary, Contact Us secondary and Log in ghost; its phone menu makes Contact Us primary. A group with one of them makes it primary over any other action (a case study, the docs, a calculator); a group without one keeps the usual order, one primary and the rest secondary. LinkButton and ActionGroup tell them by where they go, Qdrant Cloud's sign-up, the contact page and the log-in, so a section never sets it by hand.",
        decided: "Design lead, 2026-12-04 (the rank and one primary per group the same day)",
        source: "web/lib/link-button.tsx (brandRank, ActionGroup)",
      },
      {
        title: "The navbar's buttons are small",
        text: "Log in, Contact Us and Start Free take the design system's sm button (32px tall), one step under the default, so the bar stays light, with 14px text like every link in the bar, the menus and Pricing included. The phone menu's button is icon-sm.",
        decided: "Design lead, 2026-11-23",
        source: "web/sections/navbar.tsx",
      },
      {
        title: "Heroes and calls to action take the large button",
        text: "The hero, the closing call to action, the 404 and the contact form's submit take the design system's lg button: 40px tall with 16px text, so its text fills it as the default's 14px fills 36px (at 14px it read as a default button with extra padding). Every button in the page's content, between the hero and the closing call to action, is the medium one, 36px tall: a card's, a table's, a heading's, and a call to action's band, like Observability's Set Up Prometheus Scraping (design lead, 2026-12-10).",
        decided: "Design lead, 2026-12-01; medium in the content 2026-12-10",
        source: "design-system/styles/components/button-web.css (--qd-ui-button-font-size-lg), web/sections/cta.tsx",
      },
      {
        title: "Fields are 40px tall",
        text: "Every field on the website is 40px tall, one spacing step over the design system's 36px, for accessibility: a larger target to tap and click, and more room around the text. That's every input, select and search field (the newsletter, the footer's sign-up, contact, the pricing calculator, a directory's search) and the line to copy, which is drawn like one. A button beside a field takes its height, so the two line up. Set once for the website (--qd-ui-input-height on data-web), so a section never sets a field's height by hand. Product screens shown on a page keep the product's own sizes.",
        decided: "Design lead, 2026-12-05",
        source: "web/styles/web.css (--qd-ui-input-height)",
      },
      {
        title: "Buttons in a row of cards line up",
        text: "Where cards or cells with a button sit side by side (pricing tiers, a grid of cards, a row of plans), every button sits on one line, so the row reads as one: a longer title or description in one card never pushes its button down. The cards share their rows (CSS subgrid: each card spans the grid's rows for its blocks, so a block is as tall as the tallest in its row), and what follows the button starts on one line too; a button at a card's foot sits at the foot of every card. Stacked on phones, each card keeps its own height.",
        decided: "Design lead, 2026-12-04",
        source: "web/sections/pricing-tiers.tsx, web/sections/sdk-grid.tsx",
      },
      {
        title: "Every tab is the same pill",
        text: "Every row of tabs or toggle on the website (pricing's deployment, feature tabs, a code panel's language, a chart's options, integration categories, grid or list) uses one button: Mona Sans at 14px, the selected one with a clear fill and the text color, the others with no fill and muted text. The fill is neutral-850 on dark, a step quieter than the secondary button, and white on light with the secondary button's raised edge and shadow, as the secondary button is on light (2026-12-01; neutral-800 and neutral-100 before). Muted text inside the selected one, like a tab's description, is one step stronger so it keeps AA on the fill: neutral-400 on dark, neutral-700 on light (2026-11-30). Never an underline. A row on its own sits in a tray that hugs it, its corners 12px around the tab's 8px so the two curves run parallel (2026-12-01; 16px around the tray's old 6px until 2026-12-03); a row in a panel's header sits on the header bar. Feature tabs with their tabs on top (kept 2026-12-01) use this row centered above the media, the active tab's line under it, when the media matters more than the list. A long row of tabs, like the filtered search benchmark's 11 datasets, takes the compact size: 12px, the smallest the website sets, still 24px tall, with the same contrast and focus ring (2026-12-09). The anchor nav (an in-page nav, like Managed Cloud's) isn't a row of tabs: it's its own web component, links to the page's sections, and keeps its underline under the current one (2026-12-09).",
        decided: "Design lead, 2026-11-22; one pill for every tab, no underline, and muted text inside the selected one stronger 2026-11-30; the quieter dark fill, the white raised light fill and the tray's corners 2026-12-01; the compact size and the anchor nav kept apart 2026-12-09",
        source: "web/lib/tabs.ts, web/styles/web.css (.web-selected)",
      },
      {
        title: "Every carousel steps with the home's arrow buttons",
        text: "Wherever a row of items steps left and right (a slider of cards, a carousel of demos, feature tabs with Previous and Next), its two buttons are the home's: square, 40px, on the cards' surface (the plate's fill, edge and shadow, 4px corners), Lucide's left and right arrows, the card gap (8px) apart, each turned off at its end unless the row loops. Never round buttons or chevrons. They sit at the top, never under the row: in the section's heading, on its right, level with its last line (SectionHeader's action layout), and after the heading's own action when it has one, pushed to the right edge; a counter (2 / 6) goes just before them. On phones they follow the heading's text, before the row. Each button's label names what it moves to, for screen readers.",
        decided: "Design lead, 2026-12-14, the buttons and their place at the top (the home's slider from 2026-12-12; round outline and secondary buttons with chevrons under the Qdrant Edge demos and the feature tabs before)",
        source: "web/lib/card-slider.tsx (ArrowButtons, SliderButtons, CarouselButtons)",
      },
      {
        title: "A tab keeps its content's heading",
        text: "Where tabs filter content that has headings (the integrations' categories), the content keeps its heading and count when a tab is selected, as it has under All, so the view keeps one shape whichever tab is on. A search does the same: the groups it matches, each under its heading with its count of matches. The heading names the group, so the cards carry no tag for it.",
        decided: "Design lead, 2026-12-05",
        source: "web/sections/integrations-directory.tsx",
      },
      {
        title: "A filter with one option is hidden",
        text: "A filter shows only when it offers a choice: the Changelog's year filter appears once there are two years. One option is no choice.",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/changelog.tsx",
      },
      {
        title: "A directory's filters fold, and its sort sits by the count",
        text: "A directory's filter groups start folded, each one row with its name and a chevron, so the filters stay out of the way until a reader opens one; a group with options on shows how many beside its name. A directory that can be sorted names the sort in use in a small menu in the results' toolbar, right of the count, and a choice closes it (the pattern on most directories, and easier to find than qdrant.tech's select in the filter column under \"-- Select Sort --\"). The first sort is the default; sorting by a filter group follows that group's option order, so sizes run small to large, with items that lack it last. Below lg the sort leads the Filters sheet, folded like a group with the one in use beside its name.",
        decided: "Design lead, 2026-12-16",
        source: "web/sections/filterable-index.tsx, web/content/customers.ts (sorts)",
      },
      {
        title: "A count names what it counts",
        text: "A result count says what it counts, in the page's word: 50 stories on Customers, demos on Demo, results where nothing better fits. A field keeps its short label (Email), a switch its own (Metric).",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/filterable-index.tsx (countLabel)",
      },
      {
        title: "A long feed lists its points in time",
        text: "Like a blog post's contents, a long feed lists where to jump on its right from lg, sticky: the Changelog lists its months, each a link to its heading. The feed and the list sit at the center together, 96px apart.",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/changelog.tsx, web/sections/article.tsx (Contents)",
      },
      {
        title: "A command to run is a line to copy",
        text: "A command (an install line) is never a button's label: the button gets a label from the page (Edge closes on Get Started and Read Documentation), and the command sits under the buttons as the line to copy, small and in mono, with its copy button.",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/cta.tsx (command), web/lib/copy-snippet.tsx",
      },
      {
        title: "In-page links scroll with an ease",
        text: "A link to a part of the same page (an anchor nav's tab) never jumps: the page scrolls there with a slow start and a slow stop (ease-in-out quart), in 600 to 1100ms by distance, and stops just under the sticky nav. The reader's own scroll stops it, and reduced motion jumps straight there.",
        decided: "Design lead, 2026-11-22",
        source: "web/lib/smooth-scroll.ts",
      },
      {
        title: "Menus open in the center",
        text: "The menus sit at the center of the page: from lg the bar is three columns, and the logo's and the actions' are always the same width, whatever each holds. Between 1024 and about 1064px the actions are wider than their column and reach up to 20px into the side margin, inside the frame around the container. A menu's panel always opens centered under the whole navbar, whichever menu opened it, and slides between sizes as the reader moves from menu to menu. Its links have 12px padding (the step after 8 on the spacing scale), so they're easy to hit. A panel grows across, not down: a column holds up to five links, as wide as its longest label, and a group of six or more splits into columns of even length, filled top to bottom. Groups sit side by side, each a mono label over its columns, with a hairline between them, and 12px between a group's links and the line beside them, a hairline or the panel's edge, so a hovered link has the same gap on both sides (2026-11-24, it was 16px). The panel has the tray's double border in exactly the tray's material: the outer frame with the tray's line and its 4px band, then the panel, a card with its own line (design lead, 2026-12-15: the tray is the same in every component; the page's line over the menu's color before). Every item in a menu is a plain link: no item is highlighted (design lead, 2026-12-15; the Developers menu's Documentation was a tile at the top of its group's column, with Pixel drift on its right, from 2026-11-24).",
        decided: "Design lead, 2026-11-23",
        source: "web/sections/navbar.tsx",
      },
      {
        title: "No breadcrumbs; pagination only on the blog",
        text: "The navbar's menus place a page, so an inner page opens with its header, not a trail of links. A directory shows every result on one page, narrowed by its filters and search. The blog is the one long listing that pages: its pages follow the last post, with Previous and Next, the first pages, the current one and the last, linked as the site's /blog/page/N/ (2026-11-26; until then the website had no pagination).",
        decided: "Design lead, 2026-11-24 and 2026-11-26",
        source: "web/sections/blog-grid.tsx",
      },
      {
        title: "A prompt for agents shows the agents, not the prompt",
        text: "Give this to your agent: the marks of the agents it's for (Claude, Codex, Cursor), one color in the muted text color, then the label and a copy button. The prompt itself isn't shown; the button copies it, and it shows when you hover the button. In a hero it sits above the title, so the buttons under the text stand alone, and it's tight: the agents' marks close together, little padding, with no fill, only a hairline, so it doesn't compete with the secondary buttons; its marks and label in the text color, the copy icon evenly between the divider and the outline (2026-11-26).",
        decided: "Design lead, 2026-11-24",
        source: "web/lib/copy-snippet.tsx, web/assets/logos/agents/",
      },
    ],
  },
  {
    id: "lines",
    title: "Lines and material",
    intro:
      "No lines between sections: space separates them, and cards, trays and their edges are the material every section draws on, instead of new borders or fills.",
    rules: [
      {
        title: "No rails, seams or rules",
        text: "The page has no lines of its own: no rails down its sides, no seam between sections, no node or four-point star where they met, no rule across a section and no line under a section's title cell. Space separates sections (Lay out on a 1200px container), and they float in the page's space. The lines left are inside content: a card's, a tray's or a field's edge, a table's rows, a list of rows like a spec sheet or the FAQ, a timeline or a connector with its nodes, and a sticky bar's bottom edge (the navbar, the anchor nav, which covers what scrolls under it with the page's background at 85% and a blur). The frame around the container, --web-rail-gap (24px on phones, 32px from md, 40px on the homes from 1312px), stays as the room a bleed, a marquee or a frame graphic reaches into.",
        decided: "Design lead, 2026-12-14 (from Home E, 2026-12-12; rails, seams and nodes on every page from 2026-11-21)",
        source: "web/lib/section.tsx, web/styles/web.css",
      },
      {
        title: "No dot grids",
        text: "Nothing sits on a grid of dots or small squares: not a diagram (the diagram system's Plated style has a plain field), not a card's drawing (the Qdrant Edge cards), not a placeholder or a cover. A drawing sits on its card's plain fill.",
        decided: "Design lead, 2026-12-14 (1px squares every 16px behind diagrams from 2026-12-01, round dots before)",
        source: "diagrams/kit/styles.ts, web/visuals/diagrams/edge-card-parts.tsx, web/lib/media-frame.tsx",
      },
      {
        title: "Nodes are hexagons, like the brandmark",
        text: "On a line in the content (a timeline, a connector, steps), and before an item in a vertical list of tabs, a small hexagon (7 by 8px) stands like the logo's brandmark, a point at the top and the bottom. Every node is filled in indigo, with no outline, on timelines, tabs, connectors and diagrams alike (design lead, 2026-12-02; hollow until then), except where a link meets a part in the architecture diagram: the link runs to the tile's edge with no node, since a node says nothing there (2026-12-03); in a list with a current item, like vertical tabs or a changelog, the others are filled in a softer indigo. A changelog entry's node takes its product's color instead, softened the same way (2026-12-05). The changelog and roadmap mark each product with the hexagon in its color, on its filter tab and in a roadmap card's tag (a changelog entry's tag has none, since its node sits beside it), the one place a node sits in a row of tabs and the one place it's amaranth: Qdrant in amaranth, Qdrant Cloud in indigo, Qdrant Private Cloud in purple (design lead, 2026-12-05; a Lucide icon earlier that day). The tag is a pill in the product's color, like qdrant.tech's, on the icon tiles' material: the family's quiet tint, its quiet 1px edge and the soft light from the bottom, the name in its text step, AA on the tint (amaranth is a tone only for this). Never a dot or another shape. Every node is still (design lead, 2026-11-24). A kicker leads with the brandmark's cube instead, and a step in a row or a list with its number's tile in the node's place, on the line (both 2026-12-03). Never in a row of tabs, like tabs on a tray: the active tab's plate marks it (design lead, 2026-11-24).",
        decided: "Design lead, 2026-11-22 and 2026-11-24; every node filled 2026-12-02; none on the architecture diagram's parts 2026-12-03; the products' hexagons 2026-12-05",
        source: "web/lib/node.tsx",
      },
      {
        title: "Number tags take the color families in order",
        text: "A small number tag that keys a diagram's connection to its note (the architecture diagram's 01, 02…) is tinted like an icon tile, in the color families' default order by its number: 01 indigo, 02 teal, 03 blue, 04 purple, then green, orange and pink, so a number has the same color on its line and in the legend. Its number is in the family's text step (--web-tone-<family>-text: 400 on dark, 700 on light), which keeps 4.5:1 for small text where the icon's 600 wouldn't (.web-tone-tag). A step's number in the steps' row and list is an icon tile with the number in place of the icon (IconTile number), the icons' size, 40px, in the same order and text step, instead of a \"Step 01\" label; it sits on the line in the node's place, so the line joins the numbers, and the list beside its heading starts level with the title, not the kicker, each step at least as tall as its tile, so steps sit 40px apart below the tile or the text, whichever ends lower, never less (2026-12-03).",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/architecture-diagram.tsx, web/sections/steps.tsx, web/lib/tone.tsx (IconTile number), web/styles/web.css (.web-tone-tag)",
      },
      {
        title: "A node on a line stands 8px clear of it",
        text: "Wherever a node sits on a line in the content, the line never touches it: it stops 8px short of the node on each side, the same gap on both sides and on every page, horizontal or vertical. That's the steps (a row or a list, where each step's number tile sits on the line in the node's place, 8px clear of it the same way), the changelog's timeline, a vertical list of tabs, and any connector to come. The FAQ's category menu is a plain list with no line (design lead, 2026-12-04). Use Node clear on a line, or LinkNode for a stop on a line between cards; never set the gap by hand. The page's structure (the rails and seams, with their four-point stars) is apart from this.",
        decided: "Design lead, 2026-12-01 (4px first, then 8px, then for every node on a line)",
        source: "web/lib/node.tsx (Node clear, LinkNode), web/styles/web.css (--web-node-gap)",
      },
      {
        title: "Logo grids answer the pointer",
        text: "In a grid of customer logos, every logo turns to the text color on hover. A logo with a case study is a link: the whole cell is clickable with the hand cursor, an arrow always sits in its top-right corner, the cue that it's clickable, in the logos' muted color and turning indigo on hover (design lead, 2026-12-22; on hover only from 2026-11-26), with no label, and on hover the cell takes the clickable cards' hover, its edge and fill a step up, as every other card (design lead, 2026-12-15; a subtle indigo light rose from the bottom until then). A result card with a case study has the same hover, and its arrow shows on hover only. The wall (kept 2026-12-01) is a denser grid, six across, for a customers page or a long home page: a short heading in the h6 style on the left and See more customers on the right above it, its logos in one muted color that turn to their own colors on hover. The marquee (kept 2026-12-01) shows more logos in the space of one row: it drifts left at 60s a lap, fades into the rails at both ends, and holds still under the pointer and for reduced motion. A logo grid's cells hold only logos, never a link like See more customers, and it never shows an empty cell: its logos fill its rows (the home page shows twelve: six across, three on tablets, two on phones, with Zscaler left out of the site's thirteen), and where a row comes up short at some width, the last cell spans the rest of it (2026-12-01; until then the grid's last cell was See more customers). Private Cloud's grid is two rows of eight from xl (four across below), sixteen of the site's seventeen logos with HRS Group left out, under the wall's short heading with See more customers on its right (2026-12-09). Result cards show the customer's logo, not its name, and link to the case study. The customers' results show their logos in the primary text color, in cells, cards and the slider alike, not muted and with no change on hover (2026-12-12).",
        decided: "Design lead, 2026-11-26; Private Cloud's rows of eight 2026-12-09; the arrow always shown 2026-12-22",
        source: "web/sections/logo-cloud.tsx, web/sections/stats.tsx",
      },
      {
        title: "A line to copy is drawn like an input",
        text: "A one-line snippet to copy (an install command) is drawn like the design system's input, through its tokens: 40px tall like every field on the website (36px until 2026-12-05), the website's 4px radius (8px until 2026-12-14), the input's border and fill (neutral-925 on dark, neutral-25 on light) and 8px padding, not a raised plate. The text stays mono in its syntax colors, with the copy button 4px inside the right edge. A prompt for agents keeps its own hairline outline.",
        decided: "Design lead, 2026-12-03",
        source: "web/lib/copy-snippet.tsx, design-system/styles/components/input.css",
      },
      {
        title: "A language leads with its brandmark on a bordered tile",
        text: "Where the website lists languages or client libraries, each leads with its brandmark from the diagram system's collection (Simple Icons, exact paths, never redrawn), 16px on a 32px tile with a border and no fill, about as tall as the title's line, then its name as a plain card title, never set on a tile. The mark is in its language's own color from Simple Icons, per theme; where that color falls under 3:1 on the page it takes the text color instead: Rust and Java always (their marks are black), .NET on dark, JavaScript and Go on light (.web-brand-mark in web.css).",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/sdk-grid.tsx, web/styles/web.css (.web-brand-mark), diagrams/brandmark.tsx",
      },
      {
        title: "A case study names its company by its logo",
        text: "A case study card and the featured story show the company's logo from the customer logo library, in the mono version and the primary text color, like the card's title, not muted. The name is set as text only while the logo isn't in the library.",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/case-studies.tsx",
      },
      {
        title: "A logo that spells the name stands for it",
        text: "A card whose logo spells its name in full (an integration's wordmark) doesn't repeat the name: the logo takes twice the area, as the card's title, and the name stays as the heading for screen readers. A mark alone, or a wordmark of another name (Confluent on Confluent Kafka, Aryn on Sycamore), keeps the visible name. The logo library marks which logos are wordmarks.",
        decided: "Design lead, 2026-12-09",
        source: "web/content/brand-logos.ts (wordmark), web/sections/integrations-directory.tsx",
      },
      {
        title: "The featured story has no quote",
        text: "The featured case study shows its logo and summary at the top and its figures and link at the bottom, with the space between them left empty; from lg its media is 9:8, so the card keeps about the height it had with a quote. No quote: a quote goes in Testimonials.",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/case-studies.tsx",
      },
      {
        title: "A case study card's figure and what it measures are one heading",
        text: "A result card leads with one heading, 24px in the display face, all in the primary text color: the figure, then what it measures (\"2-3x Revenue Lift\"), never two stacked lines and never the figure in indigo. The featured story's figures stay large, mono and indigo.",
        decided: "Design lead, 2026-12-03",
        source: "web/sections/case-studies.tsx",
      },
      {
        title: "The blog opens on its posts",
        text: "The blog has no header or hero: it opens on its posts, under its H1 (Qdrant Features and News) at the page heading's size, with the search field to its right, so the content shows first. No newsletter band either: the footer has the sign-up.",
        decided: "Design lead, 2026-11-26",
        source: "web/pages/blog.tsx",
      },
      {
        title: "The blog's posts read as one listing",
        text: "The featured post and the grid of all posts read as one listing: the featured post ends the frame's gap above its section's bottom (24px on phones, 32px from md), and the grid, which has no heading, starts that gap under its top, instead of a section's padding, so they're 48 to 64px apart. The same for any grid of posts without a heading.",
        decided: "Design lead, 2026-12-09 (then at one line, each the rails' gap from it; without the line 2026-12-14)",
        source: "web/sections/blog-grid.tsx",
      },
      {
        title: "Every page closes with the home's call to action",
        text: "The closing call to action (Cta, its default layout, closing) is the home's on every page: the title as a statement, the description and the buttons on the left, in the left half at most, 104px above and below, and the footer's cards right under it. From lg, the dust planet (Home E's) sits in the right corner, so the page closes in the galaxy and stars of the rest of it: the sphere about 390px across, its ring running past the rails' right side, cropped at the screen's sides and the section's top and bottom, never at the rails, its center 167px inside the rails' right side (design lead, 2026-12-15; Home A's polygon vector globe, whole, from 2026-12-14). Its secondary version (backdrop dust) has the dust pattern the hero had, the vector flow in dust, behind the whole section instead of the planet, and with no graphic beside it, its text and buttons are centered (the home, design lead, 2026-12-15). The default never sits centered with room around it (a centered statement until 2026-12-14). It closes the page, right before the footer, so nothing else comes between them; a page whose footer has no cards (a landing page's minimal footer) shows no planet, and on phones the text stands alone.",
        decided: "Design lead, 2026-12-14 (the home's since 2026-12-10; the dust planet 2026-12-15)",
        source: "web/sections/cta.tsx (closing, CtaPlanet), web/styles/web.css (.web-cta-full, .web-cta-visual)",
      },
      {
        title: "The hero's proof row is plain",
        text: "The hero opens the page under the navbar's line. Its proof points (stars, members, compliance) are a plain row of an icon and a label each, in the primary text color (2026-11-30, for visibility) with an indigo icon, under the hero's visual (centered in a centered hero, from the left in a split one), never cells or tiles. The text keeps the hero's default spacing; the prompt for agents reads like an eyebrow, 16px above the title; a bare visual in a centered hero gets more room around it, 64px above and below (2026-11-26). The home page's hero is split (2026-11-30): its text on the left and the vector planet on the right (its ring tilted toward the viewer and rolled from lower left to upper right; from lg the planet reaches into the page's right margin and the hero's padding, never nearer the text), over the Space pattern (sparse square stars, 2px at most, a few with a small halo and blinking (2026-12-01), and a faint, dark blue light at the bottom, with no grain). On desktop it has 120px above (the section maximum), 96px between the text and planet and the proof row, and 80px below (the minimum), for more room around the hero (2026-12-01). A wide hero (kept 2026-12-01) puts its title on the left and its text and actions on the right, 60% and 40% of the container, 64px apart, from xl (1280px), and stacks them below it, so the title never breaks word by word; its visual then takes the whole container, for a product screen or code people should read.",
        decided: "Design lead, 2026-11-26, 2026-11-30 and 2026-12-01",
        source: "web/sections/hero.tsx",
      },
      {
        title: "Logos are balanced by area",
        text: "Customer logos are sized so each covers about the same area, about 2,000 px² (a square mark 40px across, Disney and Bazaarvoice at their size), between 16 and 40px tall, so a wide wordmark is shorter than a squarer mark and none looks louder. They're centered in their cells. The case-study arrow always shows, in the cell's corner (2026-12-22).",
        decided: "Design lead, 2026-11-26",
        source: "web/sections/logo-cloud.tsx",
      },
      {
        title: "Results' logos count their ink",
        text: "In the customers' results (cells, cards and the slider) and the customer stories' cards (Customers, from 2026-12-16; area only at 1,000 px² until then), each logo covers about the same area, about 2,600 px², and a logo with more ink than most is a little smaller: its ink (how much of its box is filled, measured from its one-color file) counts at half weight, so a solid wordmark like Dust's doesn't look louder than Tripadvisor's or HubSpot's at the same height. The typical wordmark stays about 28px tall, between 16 and 32px, in a 32px slot so the figures under the logos line up. A wordmark that still reads louder, all capitals or tall, heavy letters that fill their box, which the ink measure can't see, gets a hand trim in the logo library (`scale`, design lead, 2026-12-16): &AI 70%, Kakao 75%, and Aracor, Kairos, nyris, QA.tech, SayOne and Xaver 80%. Equal heights (28px) until 2026-12-15; a full ink correction was shown and not chosen, as it shrank the solid logos too far.",
        decided: "Design lead, 2026-12-15",
        source: "web/lib/customer-logo.tsx (optical, CARD_LOGO), web/content/customer-logos.ts (scale), web/scripts/logo-ink.mjs, web/sections/stats.tsx, web/sections/filterable-index.tsx",
      },
      {
        title: "A list's mark is sized to its text",
        text: "A check, an X or another mark before a list item sits on the 24px icon tile with a 14px icon (IconTile size xs), a little taller than a 14px or 16px item's line, so it balances the text instead of outweighing it: the security checklist and the with and without lists alike. The 32px tile and up are for a card's or a feature's lead icon, beside a title.",
        decided: "Design lead, 2026-12-02 (with and without) and 2026-12-03 (the security checklist)",
        source: "web/lib/tone.tsx, web/sections/security-compliance.tsx, web/sections/with-without.tsx",
      },
      {
        title: "A bento tile's link reads as its text's next line",
        text: "In the compact bento on the home pages, a tile's arrow link is the size of the tile's paragraph or checklist, 14px with the same line height, and sits 8px under it, as one more line, under a paragraph or a checklist alike. It isn't pushed to the tile's bottom or set apart at 16px.",
        decided: "Design lead, 2026-12-12",
        source: "web/sections/bento.tsx",
      },
      {
        title: "A tall checklist tile ends in a pattern",
        text: "When a bento's checklist tile is taller than its list, Pixel drift fills its bottom half, faded up into the list, so the space isn't empty. A pattern in a card fades only toward the card's text, to keep it clear; the card's edge with no text keeps the pattern full, with no shade over it (2026-12-01).",
        decided: "Design lead, 2026-11-26 and 2026-12-01",
        source: "web/sections/bento.tsx",
      },
      {
        title: "Every group of items is cards",
        text: "Cards (Plate: the card fill, a 1px edge, the 4px radius) set every group of items, the cards' gap apart: a frame for something drawn or shown (a diagram, an illustration, a product screen, code, a demo with tabs, a quote) and parallel text alike (an icon with a title and a line, a figure, a fact, a customer's result, a logo, a step). What were cells, a hairline grid on the rails' lines with no fill (design lead, 2026-11-22), are cards since 2026-12-14 (Home E's, 2026-12-12): the cells layouts (FeatureGrid appearance=\"cells\", Stats layout=\"cells\", the logo grid, the pricing tiers, the SDKs, the investors) are grids of cards inside the container (.web-grid), so the rule to alternate cards and cells down a page (2026-12-11) no longer applies. A grid of cards never fills its last row with empty cards. A band (a call to action in a row, a pricing note) is a card too.",
        decided: "Design lead, 2026-12-14 (from Home E, 2026-12-12; cards and cells alternated from 2026-12-11)",
        source: "web/styles/web.css (.web-grid), web/lib/plate.tsx",
      },
      {
        title: "Cards right under the hero belong to it",
        text: "A section that opens with its cards and no heading right under the hero (the home's logos) belongs to the hero: its cards sit 40px under the hero's last line, with no padding above them. Any other section keeps its 64px at the top and the bottom, whatever it starts or ends with (cells sat on a section's lines, with no padding, from 2026-11-26).",
        decided: "Design lead, 2026-12-12 (the home's logos, 40px)",
        source: "web/styles/web.css",
      },
      {
        title: "A lead quote after the results joins them",
        text: "When the lead quote (Testimonials, lead) comes right after the customers' results (Stats, slider), it's part of their section, as on the home: its card sits the cards' gap (8px) under the result cards, with no section space between them. It's a plain card like the result cards, no indigo, so the section stays as quiet as the rest of the page: the company's logo on the left in a box of the page's own color with the card's line, the quote on the right.",
        decided: "Design lead, 2026-12-14 (the home; the LED wall behind the logo from 2026-12-10); a plain card 2026-12-15 (the indigo card with its light toward the bottom read too loud)",
        source: "web/sections/stats.tsx, web/sections/testimonials.tsx, web/styles/web.css",
      },
      {
        title: "A window's dots are in the brand's colors",
        text: "The three dots in a window's top bar (code panels, terminals, the browser window) are colored like a Mac's, in the brand's colors: amaranth-500 on the left, the neutral in the middle (neutral-800 on dark, neutral-200 on light) and teal-500 on the right (2026-12-03; all neutral until then). They have a subtle glass, a bit stronger since 2026-12-03: lighter at the top and a hairline highlight.",
        decided: "Design lead, 2026-12-03 (the glass 2026-11-22)",
        source: "web/styles/web.css (.web-window-dot)",
      },
      {
        title: "A visual's frame hugs the visual",
        text: "A product screen, diagram or image sits in a frame (a plate in a tray) exactly its size, never in a bigger box, and on the outer side of its row when there's room (the right when the visual is on the right). A visual with its own look, like the globe or a product screen in its browser window (below), sits bare. The Resilience page's product screens are set in from the frame's top-left corner and cropped at its right and bottom, so the frame's surface shows around them.",
        decided: "Design lead, 2026-11-22",
        source: "web/visuals/, web/sections/feature-rows.tsx",
      },
      {
        title: "The home's feature cards show the concept and the code",
        text: "Each feature card on the home page has two faces, its concept diagram and its request in code, its tabs on the card's left, and turns between them on its own every 7.5 seconds; a click on a tab holds it, and with reduced motion it stays on the diagram. No \"In action\" face: the search demos stay on the Vector Search Engine page.",
        decided: "Design lead, 2026-12-15 (until then a third face, In action, turned only by a click, the tabs on the right)",
        source: "web/pages/home-relaunch.tsx, web/visuals/home-relaunch.tsx (FlipVisual, QueryCode)",
      },
      {
        title: "Product screens are the whole app in a browser window",
        text: "A Qdrant Cloud or Web UI screenshot is rebuilt the way qdrant.tech shows it: the whole app (its side menu, top bar and full page, as in the site's screenshot) at its own size in a browser window, a glass frame with the three window dots, scaled down to fit and fading into the page at the bottom. The glass has the website tray's look: sides 4px and a rim 1px on the page at any size, in the tray's line and fill colors with the plate's top highlight, and no glow or hover effect. The screens come from the product UI library (@qdrant/product): one app per product, started on the screen the section talks about, with labels from the real product and illustrative values from the library's content files. The parts are the design system's, in data-context=\"product\". The app is interactive: its side menu, tabs, rows, selects, sliders and switches work with local state and example data, no backend; menu items and tabs without a rebuilt screen are there, as in the product, and stay still. The window is one labelled group for assistive tech; a placement that only shows the product passes still and it becomes one image, inert inside. The app never catches the page's scroll: it's cut at the window's bottom. On phones a product screen shows the desktop app, never the app's own phone layout: the window keeps half its size and runs off the screen's right edge, past the page's margin, so a phone sees its top-left corner (the side menu and the start of the screen), as Linear's site does. Every container draws the app at a desktop width (1100px or more) and lets its frame cut it. The window is the frame, so the section shows it bare (visualFrame \"none\"). A section of a screen (a dialog, a chart, a list) can sit on its own in a card instead (product-frame.tsx; the Window, Card, Inset and Callout containers are being explored in the studio's App, Containers). The Resilience page's screens follow its own Figma: set in from the frame's corner, still.",
        decided: "Design lead, 2026-11-27; interactive, from the product library, and the desktop app on phones, 2026-11-30; the glass frame, 2026-12-01",
        source: "product/ (@qdrant/product), web/visuals/browser-window.tsx, web/visuals/product-frame.tsx",
      },
      {
        title: "A product screen keeps its size",
        text: "A product screen on a page is an image that works: its size never changes when a visitor clicks inside it. Moving to another screen, tab or view happens inside the same frame, so the page never jumps. The placement sets the size once: a height that fits the screen it opens on, so no empty space sits under that screen. Another screen shows in the same frame: a longer one is cut at the bottom (and fades in a window), a shorter one leaves room below. Never size a container from what's inside it at the moment.",
        decided: "Design lead, 2026-12-01 (replaces sizing a screen to its content, 2026-11-30)",
        source: "web/visuals/browser-window.tsx, web/visuals/product-frame.tsx",
      },
      {
        title: "An inset cuts cleanly",
        text: "Where a frame cuts a product screen (an inset, the Resilience hero), its right and bottom edges never slice through a control: a button, tab, select, switch or badge the edge would cut is left out whole, and the cut moves to just before it. The cut edge fades into the frame's surface over its last 56px, as Linear's site does, so cards, text and tables end softly instead of on a hard line. Where the view is too narrow to leave every control out (a phone), the cut goes where it slices the fewest, under the fade. It's automatic and follows the screen after a click; only what shows changes, never the frame's size.",
        decided: "Design lead, 2026-12-01",
        source: "web/visuals/clean-cut.ts, web/visuals/product-frame.tsx (ProductInset), web/visuals/resilience.tsx",
      },
      {
        title: "A card's subject can sit in the center",
        text: "When the visual is what a wide card is about (the Multi-AZ globe), it sits in the center: the title above, the points around it, half on each side, each with its icon on a tile and the side's text facing the visual, and the link under it. On phones: the title, the visual, then the points.",
        decided: "Design lead, 2026-11-22",
        source: "web/sections/feature-grid.tsx (visualPlacement)",
      },
      {
        title: "A row's icon sits with its title, and the row reads from the top",
        text: "In a row of a list (an icon or a number, a title, then its description beside it), the icon and the title sit side by side, centered on each other, and the description starts at the top of the row, 48px away, never centered against it. On phones the description goes under the title. The title and the description get equal halves, so a title fits on one line. Each row has a hairline under it, except, on phones (under 768px), the list's last row (marketing designer, 2026-12-01). It holds wherever the list is used. The feature grid's index layout (kept 2026-12-01) is this list for a long run of capabilities: the heading held on the left, the rows on the right.",
        decided: "Design lead, 2026-11-24 and 2026-12-01 (the index kept); marketing designer, 2026-12-01 (last row on phones)",
        source: "web/sections/feature-grid.tsx (index)",
      },
      {
        title: "A bento of 4, 5 or 6 cards is arranged by count",
        text: "On a 6-column grid. Four: wide and narrow, then narrow and wide. Five: two halves, then three thirds. Four and five: the large cards hold media above their text, so the most important come first. Six (2026-12-02): a tall card on the left, a wide card beside it with two small ones under it, then a wide card and a small one, every row the same height; every card holds media, the tall one above its text, the wide ones to the right of it (under it below 1024px), the small ones under it. Each card's icon sits beside its title, alone with no tile, in its color family, at the title's 20px (2026-12-01). For more than six, use the feature grid.",
        decided: "Design lead, 2026-11-24; six cards rearranged, with media in every card, 2026-12-02",
        source: "web/sections/bento.tsx",
      },
      {
        title: "Cards are plates",
        text: "Every page has the material, always, not as an option (2026-11-24). Cards and panels are a plain fill in the card color with a 1px edge: no gradient and no inner top light, so every card's top shows one line (2026-12-03; until then a touch lighter at the top, with a 1px highlight inside the edge except on simple cards). On light, a soft shadow. A card's edge is its own, a little quieter than the page's line so the cards stay subtle: halfway between neutral-900 and 850 on dark, and between neutral-100 and 200 on light (--web-card-edge, on every plate and a card grid's cells, 2026-12-15; the line until then). The lines inside a card take the same color: a card's footer rule, its dividers and the edges of what sits on it (2026-12-15); a product screen on a card keeps the page's line. The page's line is one solid color from the neutral scale, neutral-850 on dark and neutral-200 on light, for the dividers, a stack's layers, a table's rows, the glass and shadcn's border (--web-line, 2026-12-15: one step up from neutral-900 and 100, which at about 1.15:1 to the page hardly showed, so a stack's layers or a table's rows didn't read as separate; one step, not more, so the page stays quiet; neutral-900 and 100 from 2026-12-14; the text color at 8% on dark and 9% on light from 2026-12-03, which read as a gray). A clickable card's edge on hover is one step up again, neutral-800 on dark and 300 on light. A color family's edge (an icon tile, an indigo tag), a selected tab's and a form field's (3:1 for a control) keep theirs. Media sit in a tray, a framed holder 4px inside its line (2026-12-03; 6px until then), between Home B's and the earlier quiet one, so it shows as the holder behind the cards without competing with them: on dark a neutral-900 line at 80% opacity over a neutral-800 band at 12%, on light a neutral-50 line at 80% over a neutral-100 band at 25% (--web-tray-edge and --web-tray, design lead, 2026-12-15: the line quieter than the cards' line, and the band lower than first tried that day; Home B's neutral-800 line over a neutral-800 band at 35%, and neutral-200 over neutral-100 at 70% on light, from 2026-12-14 read too strong; the text color at 5% over 1% on dark and 6% over 2.5% on light, from 2026-12-01 and 2026-12-05, too subtle). The dust cursor's frame is the same material at Home B's strength (a neutral-800 line over a neutral-800 band at 35% on dark, neutral-200 over neutral-100 at 70% on light), so it shows over the page's particles (2026-12-15).",
        decided: "Design lead, 2026-11-21, 2026-11-24, 2026-12-01 (the tray's edge), 2026-12-03 (a plain fill, no top light; the tray's 4px), 2026-12-14 (neutral lines, stronger trays) and 2026-12-15 (the line one step up, the cards' own edge between)",
        source: "web/lib/plate.tsx",
      },
      {
        title: "Quotation marks take the quote's color",
        text: "A quote's opening and closing marks are set in the same color as the quote's text, on every quote on the website, never in indigo or another accent.",
        decided: "Design lead, 2026-12-10",
        source: "web/sections/testimonials.tsx (Quoted)",
      },
      {
        title: "A clickable card's edge lights on hover",
        text: "A card that opens something as a whole (a resource, an integration, a demo, a customer's story or result, a logo with a case study, a menu's featured link) answers the pointer with its edge: on hover the 1px edge rises two steps up the neutral scale from the page's line, to neutral-800 on dark and neutral-300 on light, in 150ms (2026-12-14; from the text color at 8% to 18% until then, the secondary text color and then 24% tried and too strong), and its fill steps one level lighter: neutral-925 on dark (the card is a mix just under it), neutral-850 in a raised band; on light the card is already white and stays. The whole card reads as one target. Its title and arrow keep their own hover. A card that only holds a link, like a testimonial with its Read Case Study link, keeps its edge. Plate gives it to every card that is a link, and to a card a link opens as a whole when it's marked interactive.",
        decided: "Design lead, 2026-12-10",
        source: "web/lib/plate.tsx, web/styles/web.css (.web-plate-link)",
      },
      {
        title: "What isn't built yet has a dashed edge",
        text: "A card for work that isn't real yet, like a roadmap's planned stage, keeps the plate's fill and shadow with its edge dashed: 4px dashes 8px apart, on the spacing scale (a step wider than a browser's dashed border, 3px apart), in the stronger line (--web-line-strong) so the dashes read. What's being built now, or shipped, keeps the solid edge.",
        decided: "Design lead, 2026-12-05",
        source: "web/styles/web.css (.web-plate-dashed), web/sections/roadmap.tsx",
      },
      {
        title: "A form sits in a tray",
        text: "Every form's plate sits in a tray, the double border of the website's other containers (a visual's frame, the menus' panels): the tray's 1px edge, its 4px band, then the plate with its own edge, its corners 4px rounder than the plate's. That's the contact and sign-up forms and the pricing calculator, whose form and estimate share one tray 4px apart in both layouts. The newsletter band and the footer's sign-up sit on the section's hairlines instead, with no plate and no tray (design lead, 2026-12-05).",
        decided: "Design lead, 2026-12-05",
        source: "web/sections/contact.tsx (SiteForm), web/sections/pricing-calculator.tsx",
      },
      {
        title: "One sign-up at a time, its button secondary",
        text: "A Newsletter band's sign-up has a secondary Subscribe button, never the primary: the primary is kept for the page's main action. The footer's sign-up takes the primary, as on the home, whose footer is every page's since 2026-12-14 (design lead, 2026-12-10 on the homes; secondary before). Since every footer has a sign-up, a page sets a Newsletter band only when at least two sections stand between it and the footer; closer, the band goes and the footer's sign-up stays (the Events page has none). The Subscribe page is all sign-up, so its footer drops its own (2026-12-09).",
        decided: "Design lead, 2026-12-05; confirmed, and the Subscribe page's footer without its sign-up, 2026-12-09; the footer's primary 2026-12-10 on the homes, every page's 2026-12-14",
        source: "web/sections/newsletter.tsx, web/sections/footer.tsx, web/pages/ (subscribe.tsx)",
      },
      {
        title: "The footer shows Qdrant's live status",
        text: "After the copyright, the footer links to the status page (status.qdrant.io) with Qdrant's live status, read when the page loads: the website's hexagon in the state's color, then its label, with no box or line, like the legal links. All systems normal in teal; the status page's own words for the rest, Degraded in orange, Downtime in the error red, Under maintenance in blue. Until the status answers, or if it can't be read, it shows All systems normal. The hexagon pulses very lightly every 6 seconds; still with reduced motion.",
        decided: "Design lead, 2026-12-12, on the home pages; every page's with the home's footer, 2026-12-14",
        source: "web/lib/status-link.tsx, web/sections/footer.tsx (status), web/content/site.ts (footer)",
      },
      {
        title: "Cookie consent is a bar along the bottom and a dialog",
        text: "The cookie consent banner is the popover surface along the window's bottom edge, a line on top, its content in the 1200px container: the title and the text with its Learn more link on the left, the buttons on the right from lg. Cookies Settings is the outline button, Reject All the secondary and Accept All Cookies the primary; there's no close X, so it closes through a choice. On phones it stays short so the page shows: the title is for screen readers only, the text is 12px and the small buttons share a row. Cookies Settings opens the preference center, a dialog on the same surface: the intro, More information and Allow All, then each category with its description folded under a plus and its switch (Strictly Necessary is Always Active), and Reject All and Confirm My Choices at the foot. The copy is the site's OneTrust settings, word for word; on qdrant.tech OneTrust shows them, restyled to this.",
        decided: "Design lead, 2026-12-16",
        source: "web/sections/cookie-consent.tsx, web/content/site.ts (cookieConsent)",
      },
    ],
  },
  {
    id: "patterns",
    title: "Patterns and effects",
    intro:
      "Patterns bring the space, data and vector themes, chosen by hand, one at a time.",
    rules: [
      {
        title: "Patterns are added by hand, with intent",
        text: "A pattern is a background behind a section or a surface inside its cards. The design lead adds them one at a time; never add or set one unless he asks. The first is Depth haze (a surface): slow violet haze with sparse stars, at half strength, behind product screens (the Resilience page's capabilities). Patterns are subtle, in the website's variables. The Hero's default is the home's vector flow in dust (flow-wave-long-dust); every other page with a hero sets its own dust shape (the next rule).",
        decided: "Design lead, 2026-11-22; the hero's dust flow 2026-12-14",
        source: "web/patterns/",
      },
      {
        title: "Only the product pages have a dust shape",
        text: "Only the product pages (the Products menu) have a dust shape behind their hero, each its own from Visuals, Dust, never two pages the same: Managed Cloud the orbit, Hybrid Cloud the infinity, Private Cloud the corner, Serverless the centered arc, Edge the helix, the Vector Search Engine the organic lanes and its draft the swell. Every other hero has none: the home (its planet), About, Community, Resilience, Observability, Stars and the rest. A shape must show: not hidden behind the hero's visual, and never behind the heading. Every shape's line has the Stream's weight: its thickness and its particles per length, a shape of two or three strands sharing that weight among them. A new product page takes a shape no page uses; any other new page has none.",
        decided: "Design lead, 2026-12-14; only the product pages 2026-12-15",
        source: "web/pages (Hero's pattern), studio/lib/dust.ts",
      },
      {
        title: "No light along a hero's horizon",
        text: "A hero, or a page's opening section, has no band of light across it: no Space pattern with its blue horizon behind it. It sits on the page's stars and its own dust shape, or on the stars alone. The Space pattern stays in the library.",
        decided: "Design lead, 2026-12-14 (the Space pattern on the centered heroes and the Subscribe sign-up from 2026-11-30)",
        source: "web/pages (Hero, Contact on Subscribe)",
      },
      {
        title: "Subscribe sits on the page's space",
        text: "The Subscribe page's sign-up sits on the page's space, as every page's opening does, with no pattern and no horizon light, instead of the site's astronaut image.",
        decided: "Design lead, 2026-12-14 (on the Space pattern, its stars and blue horizon, from 2026-12-09)",
        source: "web/pages/subscribe.tsx",
      },
      {
        title: "Polygon objects are always whole",
        text: "A polygon object (the wire-mesh globes, planets and other objects drawn in the polygon style, web/visuals/polygons and visuals/vector-globe.tsx) is never cut off: not by its section's top or bottom, the container or the screen's side. Size and place it so all of it is in view; parts of it may pass behind cards, which cover it as they would anything behind them. The home's closing call to action shows the vector globe whole, 640px, the sphere's right edge 8 to 16px inside the footer card's side, and its middle on the section's bottom, so the footer's top edge crosses it at its half and its lower half is behind the footer's cards, with its vector labels only on its upper half so none shows past the card's side.",
        decided: "Design lead, 2026-12-14",
        source: "web/pages/home-relaunch.tsx",
      },
      {
        title: "Polygon objects sit in the hero chart's glass",
        text: "A polygon object (the vector globes, the Security tile's truss, the objects in web/visuals/polygons) is filled with the hero chart's glass, once, in its outline: never face by face, which doubles the glass where faces overlap and reads gray. Its glass is 63% as strong as the hexagon's (web.css, .web-glass-soft), fading top to bottom of the part in view, and its lines are the scene's label color at 2.5% at the back to 18% at the front. The hero chart's own lines are the text color at the website's line strength (8% on dark, 9% on light), translucent, so the two read together. The page's pattern passes behind both.",
        decided: "Design lead, 2026-12-14",
        source: "web/styles/web.css",
      },
      {
        title: "Particles answer only a pointer that's on them",
        text: "A dust pattern's particles (the Vector flow patterns in their dust look) answer the pointer wherever their layer reaches, even behind the next sections, but not through a graphic on top of them: over a chart, a picture or another canvas (an svg, img, canvas or video, or anything marked data-dust-cover), they act as if the pointer had left. No pull, no picked vector. Over text and the page's background they answer as before.",
        decided: "Design lead, 2026-12-14",
        source: "web/patterns/explorations/cosmos.tsx",
      },
      {
        title: "The home planet's hexagons grow, and its ring takes the spider",
        text: "On the home hero's planet, the few hexagons nearest the pointer, while it's over the planet itself, grow a little and brighten, and settle back when it moves on or leaves. No lines and no rings around them. Its dust ring takes the dust patterns' spider (design lead, 2026-12-16): the brighter lit particle nearest the pointer is picked and held at the pointer, three legs reach out from it to particles around it and step to new ones as the ring orbits, and the cursor frame shows its vector. From 2026-12-15 until then nothing answered on the ring, since its particles orbit under a still pointer. At rest nothing changes. Until 2026-12-15 the pointer searched around the planet, drawing lines out to the five nearest points with rings around them, the ring's particles included (with a tag for the nearest one's id, score and vector until earlier that day); at rest it searched nothing (2026-12-01), and with reduced motion it showed a found point (2026-12-09).",
        decided: "Design lead, 2026-12-15 (the hexagons) and 2026-12-16 (the ring's spider)",
        source: "web/visuals/vector-planet.tsx, web/patterns/explorations/dust.ts (DustPainter.pick, spider)",
      },
      {
        title: "Brand patterns keep their rules",
        text: "A brand pattern bleeds off every edge, violet by default and red only with a yes. Never two patterns, or a pattern with a generated image.",
        source: "brand-assets/patterns/",
      },
      {
        title: "A glow is one light in four layers",
        text: "A glow on the website is layered, never a single fade: a wide, deep wash of indigo, a smaller body of the accent over it, a bright core right at the edge it comes from, and a thin rim of light along that edge, brightest in the middle and gone at the sides, like light catching a glass edge. It comes from one edge (the top, the bottom) or one corner, in indigo, softer on light. The home's bento (the Security tile from the top, the Compliance tile from its corner) and the hover light on the logo and results cards use it. Never on a graph's fill, which is drawn for its line (Observability's), or on a card's surface (the indigo quote card's tint).",
        decided: "Design lead, 2026-12-14",
        source: "web/styles/web.css (.web-glow-*), web/patterns/glow.tsx",
      },
      {
        title: "Effects belong in sections, never in components",
        text: "Glows, background lights and textures are built in the section, in palette colors, behind the content, and softer on light. A glow or light is indigo (the Space pattern's light keeps its blues), and a gradient stays inside one family, from near-black to the family's color, never on text (2026-11-30). The design system's components stay quiet. Glow is fine in illustrations, patterns and shaders (2026-11-30); never in the design system's components, and Qbot keeps its own glow (.qd-mascot--glow).",
        decided: "Design lead, 2026-11-16, 2026-11-21 and 2026-11-30",
      },
      {
        title: "The light kit first, three.js only when it can't",
        text: "Every animation, pattern and illustration runs on the website's own kit, visuals/scene.tsx (canvas and WebGL2, nothing added to the page's weight), whenever it can give the same effect. three.js is for what the kit can't do (real 3D: heroes, illustrations, diagrams in depth), and runs on the shared stage, which loads three.js only where a scene is shown and releases it off screen. The dev team builds qdrant.tech in another repo and ships three.js there too. The home page's vector planet and the Space pattern are the reference: the hero lab's three.js Vector galaxy, rebuilt on the kit.",
        decided: "Design lead, 2026-11-30",
        source:
          "web/visuals/scene.tsx, web/visuals/vector-planet.tsx, web/patterns/explorations/three/stage.tsx",
      },
      {
        title: "Patterns and illustrations may hold text",
        text: "A pattern, illustration or shader may hold text that's part of its drawing: labels, values, tags and readouts. It never sits under a section's own text (titles, descriptions, stats, buttons), which stays clear.",
        decided: "Design lead, 2026-11-30",
      },
      {
        title: "Illustrations and shaders use the palette's other ramps",
        text: "Illustrations, diagrams and shaders can and should use the palette's other color ramps, not only amaranth and indigo, the interface's main colors: indigo or any supporting color (teal, blue, purple, green, orange, pink), with neutrals. Amaranth only where it means something: whatever stands for Qdrant itself (the product, the database: an actor, a node, a bar), and a diagram's one key mark (design lead, 2026-12-01). No color belongs to a product, so a product's page uses any of them (the Products menu's tiles keep their own). They stay in the palette, through the website's variables.",
        decided: "Design lead, 2026-11-30 and 2026-12-01",
        source: "primitives/colors/, diagrams/diagrams.css",
      },
    ],
  },
  {
    id: "content",
    title: "Content and originality",
    intro: "Real copy, original design.",
    rules: [
      {
        title: "The pricing page links to the calculator from its hero",
        text: "On the pricing page the hero's buttons carry a link to Qdrant Cloud's pricing calculator in the line under them, as on the live site, and the tiers come right after the hero. No sizing calculator on the page: a sizing question belongs to capacity planning, not to pricing.",
        decided: "Head of Growth, 2026-12-15 website check-in (the sizing calculator right after the hero, design lead, 2026-12-15, before that; a line under the tiers before that)",
        source: "web/pages/pricing.tsx, web/content/site.ts (pricingHero)",
      },
      {
        title: "Never invent copy, dates, names or links",
        text: "Use the copy you're given, or qdrant.tech's, word for word. A slot with no copy stays empty, and a link with no known target is \"#\".",
      },
      {
        title: "References are for patterns, never copies",
        text: "Other sites inform layouts and patterns. Never copy a layout one to one, their copy, illustrations or signature moves. The site must look like Qdrant and nobody else.",
        decided: "Design lead, 2026-11-21",
      },
      {
        title: "Images come from the Figma or brand assets",
        text: "Logos, social marks and badges are exported as they are, as SVG, never redrawn or recolored, except customer logos (below). The logo, Qbot and patterns follow their own rules in brand-assets.",
        decided: "Design lead, 2026-11-16; SVG only since 2026-11-26",
        source: "brand-assets/",
      },
      {
        title: "Supporting visuals are code; people and demos can be media",
        text: "Every supporting visual is made in code (design lead, 2026-12-03): icons (Lucide, through Icon), illustrations and diagrams (below), patterns, shaders and canvas or three.js scenes, logos (SVG) and product screens (the product UI library, below). None of them is a PNG, JPG, WebP, GIF or video file, and a raster found in web/ for one of them is rebuilt in code or removed (the unused rocket illustration went first). Media files are only for what code can't make, people and demos: photos of people, like the Stars' portraits, community members' pictures and the leadership and team on About, loaded from qdrant.tech and round through lib/avatar.tsx (initials until there's one, or if it fails to load), and authors' GitHub avatars (below) (2026-12-02); a hero visual may frame portraits in the website's hexagon instead, like the Qdrant Stars proposal (2026-12-03); and a demo shown as it runs, as a video or a screenshot of the real app, like the Demo page's six screenshots from qdrant.tech's img/demos (2026-12-02). Blog post thumbnails are JPGs too: in web/assets/blog, used only on the blog and as a post's hero; a partner post gets the Lightspeed concept's partner card instead, drawn in HTML with both logos (2026-11-26). The thumbnails themselves follow the next rule. review:web lets through only those files; any other raster on a page is flagged.",
        decided: "Design lead, 2026-11-26; photos of people and the Demo page's screenshots 2026-12-02; supporting visuals in code, media for people and demos, and hexagon portraits in a hero 2026-12-03",
        source: "web/visuals",
      },
      {
        title: "Blog thumbnails are Sci-Fi images",
        text: "A post's thumbnail, and its hero on the post, is one of the Sci-Fi imagery's approved images (brand-assets/imagery-scifi, the style images of its indigo, amaranth and teal boards), cut to 2:1 at 1440×720, the ratio of every blog image on qdrant.tech (its cards 700×350, a post's hero 1536×768; 2026-12-15, 16:9 at 1440×810 until then, and 4:3 in a row), in a card, a row and a post's hero alike, with 4px corners (its tray on a post 8px; 2026-12-09) and never recolored, retouched or overlaid with text. Each image keeps its one color, and across the blog the colors follow the Sci-Fi ratio, 60% indigo, 20% amaranth and 20% teal, so indigo is most of the page: the featured post is indigo, and amaranth and teal are spread out, never side by side. A new image comes from the Sci-Fi boards once a designer approves it, never made for the site on its own. They replace the Lightspeed concept's thumbnails.",
        decided: "Design lead, 2026-12-09; 2:1 on 2026-12-15",
        source: "web/content/blog.ts",
      },
      {
        title: "About shows the team in a strip of photos",
        text: "Between About's figures and its leadership, the site's 18 team photos drift in one row like the logo marquee, faded at both ends, still on hover and for reduced motion. They're decorative (empty alt text). Built in Rust, the site's fifth figure, stays out.",
        decided: "Design lead, 2026-12-09",
        source: "web/visuals/photo-strip.tsx",
      },
      {
        title: "A benchmark is plotted as the site plots it",
        text: "A benchmark keeps the site's way of reading its numbers: the filtered search benchmark is a scatter of each engine's RPS against its precision, Qdrant's dot in amaranth, every dot named.",
        decided: "Design lead, 2026-12-09",
        source: "web/sections/benchmark-chart.tsx (scatter)",
      },
      {
        title: "Authors have an avatar",
        text: "Wherever a post names its authors (the blog's posts, a post's header), each author has an avatar before the names: their GitHub picture, round, overlapping when there are several, 24px on cards and 32px on a post. The login is checked, never guessed from the name (the qdrant organization, their commits to Qdrant's repos, or their post's code), and listed in web/content/authors.ts; an author without one shows their initials.",
        decided: "Design lead, 2026-11-26",
        source: "web/lib/authors.tsx",
      },
      {
        title: "Graphics are diagrams, true to the docs",
        text: "What the site used to show as an illustration is drawn as a diagram in the Space signatures' style (the hybrid search fusion is the reference): mono 12px uppercase labels (10px for small labels within an illustration, design lead, 2026-11-30), result chips and every label on a solid background, never see-through, so no line or point shows through their text (design lead, 2026-12-01), icons from Lucide only, drawn by the diagram kit (design lead, 2026-12-01), a label naming a tool that works with Qdrant (Kubernetes, a cloud, a language, a framework) led by that tool's small brandmark in the label's color and Qdrant's own parts by the Qdrant brandmark in amaranth, never a competitor's mark (design lead, 2026-12-01), Qdrant itself in amaranth, the query and every status in the family or a neutral (never amaranth), all in the diagram system's default style, Plated: plates lit from above on the card's plain fill, with no grid behind them (design lead, 2026-12-14; a grid of 1px squares every 16px from 2026-12-01, never round dots), 4px corners, filled chips (design lead, 2026-12-01), connectors in indigo, the one key result marked in amaranth or in another ramp of the palette (above, \"Illustrations and shaders use the palette's other ramps\"), the rest quiet, calm motion that builds up, holds and fades, and the finished state for reduced motion. Every diagram shows how Qdrant really works, checked against the current documentation, and fixes what the old graphic got wrong (for example, RRF uses Qdrant's default k = 2, not 60). Ids and scores can be illustrative; named numbers, versions and limits come from the docs. They live in web/visuals/diagrams, sized by DiagramFrame, and new ones are drawn with the brand's diagram system (diagrams/).",
        decided: "Design lead, 2026-11-26, 2026-11-30 and 2026-12-01",
        source: "diagrams/, web/visuals/diagrams, web/visuals/home.tsx",
      },
      {
        title: "Customer logos come in three versions",
        text: "Every customer logo the site shows is an SVG in web/assets/logos/customers, used through CustomerLogo: color (the brand's colors, for light backgrounds), light (white, for dark backgrounds) and dark (near-black, for light backgrounds), or mono, which takes the text color, so a wall of logos can be one neutral that blends in. The light, dark and mono versions come from one one-color file. The files come from the Brand Design System's Figma (Customer-Logos) and qdrant.tech's own, trimmed to the artwork and minified; never redrawn. A logo without a color file shows its dark version. Missing color files come from the company itself (its press kit, brand page, GitHub or site) or, failing that, a public-domain file on Wikimedia Commons; never from a logo site or Brandfetch, whose terms don't allow keeping its files (design lead, 2026-11-24). Each logo records where its color came from.",
        decided: "Design lead, 2026-11-23 and 2026-11-24",
        source: "web/content/customer-logos.ts",
      },
    ],
  },
]
