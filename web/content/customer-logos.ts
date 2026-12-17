// The website's customer logos (design lead, 2026-11-23): every customer qdrant.tech shows, plus the ones in the Brand Design
// System's Figma (Customer-Logos, node 17146:33059). Files in web/assets/logos/customers: `<id>.svg` in color and
// `<id>-mono.svg`, a one-color mask (the logo white, the parts cut out of it black) that CustomerLogo paints in any
// color (lib/customer-logo.tsx). Both are trimmed to the artwork and minified with SVGO. `width` and `height` are
// the one-color file's proportions; `color` is there only when a color file exists. `source` is where the files came
// from: the Figma (its Light and Dark variants) or qdrant.tech's own (github.com/qdrant/landing_page, read
// 2026-11-23). Miriad is in the Figma only as a bitmap, so it isn't here yet.
//
// Color files for logos the site had only in one color (2026-11-24) come from the company itself, never from a logo
// site or Brandfetch (whose terms don't allow keeping its files): its press kit, brand page, GitHub or own site, or
// else a public-domain file on Wikimedia Commons. `colorFrom` is where, read on 2026-11-24. `rebrand` marks a
// company whose current logo differs from the one qdrant.tech shows: both files are then its current logo. Left
// without color: Apple (its logo needs a license), Johnson & Johnson (no vector of the stacked logo, editorial-only
// terms), Disney+ (no official vector), CrewAI (no official file of this logo), Agrivero (its file is for dark
// backgrounds), and BCG X, Meesho and Workato (nothing official found).

// Added 2026-12-07 for the home relaunch logo refresh (Manuel, via Neil): Poshmark's wordmark from its own site's
// header SVG, Chewy's from the public-domain file on Wikimedia Commons (its blue box dropped, the wordmark kept in its
// blue). `source: "Company"` marks one-color files cut from those, not from the Figma or qdrant.tech.
//
// Added 2026-12-16 for the customer stories' cards: Bloop's logo (its mark and wordmark) from its own GitHub, the
// one-color LogoFull component in github.com/BloopAI/bloop (client/src/icons/LogoFull.tsx, Apache-2.0), its paths
// taken as they are and trimmed to the artwork. qdrant.tech shows it only as a PNG, and Bloop has no vector in color.

export type CustomerLogoData = {
  id: string
  name: string
  width: number
  height: number
  bytes: number
  source: "Figma" | "qdrant.tech" | "Company"
  color?: { width: number; height: number; bytes: number }
  colorFrom?: { kind: "Press kit" | "Brand page" | "GitHub" | "Company site" | "Wikimedia Commons"; url: string }
  rebrand?: boolean
  // A hand trim on the optical size (design lead, 2026-12-16), for a wordmark that still reads louder than the rest at
  // its measured size: all capitals or tall, heavy letters that fill their box, which the ink measure can't see.
  scale?: number
}

export const customerLogos: CustomerLogoData[] = [
  { id: "agrivero", name: "Agrivero", width: 44, height: 44, bytes: 2528, source: "qdrant.tech" },
  { id: "and-ai", name: "&AI", width: 68.01, height: 32.39, bytes: 1068, source: "Figma", color: { width: 68, height: 32.38, bytes: 1049 }, scale: 0.7 },
  { id: "aleph-alpha", name: "Aleph Alpha", width: 234.28, height: 56, bytes: 1966, source: "Figma", color: { width: 234.28, height: 56, bytes: 1966 } },
  { id: "alhena", name: "Alhena", width: 176, height: 48.58, bytes: 2975, source: "Figma", color: { width: 176, height: 48.58, bytes: 2986 } },
  { id: "alphasense", name: "AlphaSense", width: 132.41, height: 22.61, bytes: 3401, source: "qdrant.tech", color: { width: 132.41, height: 22.61, bytes: 3431 }, colorFrom: { kind: "Brand page", url: "https://www.alpha-sense.com/brand/" }, rebrand: true },
  { id: "anima-health", name: "Anima", width: 157.2, height: 40.9, bytes: 2810, source: "Figma", color: { width: 157.2, height: 40.9, bytes: 3047 } },
  { id: "apple", name: "Apple", width: 93.56, height: 32.01, bytes: 1571, source: "qdrant.tech" },
  { id: "aracor", name: "Aracor", width: 143.27, height: 31.87, bytes: 1736, source: "Figma", color: { width: 143.27, height: 31.87, bytes: 1769 }, scale: 0.8 },
  { id: "bayer", name: "Bayer", width: 62.01, height: 62, bytes: 1967, source: "Figma", color: { width: 62.01, height: 62, bytes: 2000 } },
  { id: "bazaarvoice", name: "Bazaarvoice", width: 76, height: 61.84, bytes: 2684, source: "Figma", color: { width: 76, height: 61.84, bytes: 2687 } },
  { id: "bcg-x", name: "BCG X", width: 75.76, height: 20.01, bytes: 1354, source: "qdrant.tech" },
  { id: "bloop", name: "Bloop", width: 82.47, height: 28, bytes: 932, source: "Company" },
  { id: "bosch-digital", name: "Bosch Digital", width: 168.01, height: 39.04, bytes: 1687, source: "Figma", color: { width: 168.01, height: 39.04, bytes: 1707 } },
  { id: "camel-ai", name: "CAMEL-AI", width: 148, height: 23.58, bytes: 3244, source: "qdrant.tech", color: { width: 432, height: 68, bytes: 3510 }, colorFrom: { kind: "Brand page", url: "https://www.camel-ai.org/branding" } },
  { id: "canva", name: "Canva", width: 149.65, height: 48, bytes: 2310, source: "Figma", color: { width: 149.65, height: 48, bytes: 2310 } },
  { id: "cb-insights", name: "CB Insights", width: 142.23, height: 16, bytes: 1956, source: "qdrant.tech", color: { width: 127, height: 14, bytes: 2558 }, colorFrom: { kind: "Company site", url: "https://www.cbinsights.com/" } },
  { id: "cognee", name: "cognee", width: 136, height: 34.33, bytes: 2770, source: "qdrant.tech", color: { width: 7304.83, height: 1842.88, bytes: 4652 }, colorFrom: { kind: "GitHub", url: "https://github.com/topoteretes/cognee/blob/main/cognee-frontend/public/cognee-logo-black.svg" } },
  { id: "chewy", name: "Chewy", width: 423.67, height: 127.18, bytes: 2405, source: "Company", color: { width: 423.67, height: 127.18, bytes: 2408 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Chewy_pet_food_logo.svg" } },
  { id: "cognizant", name: "Cognizant", width: 120, height: 21.49, bytes: 1489, source: "qdrant.tech", color: { width: 118.94, height: 21.3, bytes: 2587 } },
  { id: "cohere", name: "Cohere", width: 124, height: 21, bytes: 2616, source: "qdrant.tech", color: { width: 1918, height: 320, bytes: 3287 }, colorFrom: { kind: "Press kit", url: "https://cohere.com/newsroom" } },
  { id: "convosearch", name: "ConvoSearch", width: 225, height: 36.85, bytes: 5533, source: "Figma", color: { width: 225, height: 36.85, bytes: 5542 } },
  { id: "cosmos", name: "Cosmos", width: 184, height: 29.74, bytes: 2029, source: "Figma", color: { width: 184, height: 29.74, bytes: 2029 } },
  { id: "crewai", name: "CrewAI", width: 106.01, height: 28.02, bytes: 4056, source: "qdrant.tech" },
  { id: "dailymotion", name: "Dailymotion", width: 180, height: 27.66, bytes: 1915, source: "Figma", color: { width: 180, height: 27.66, bytes: 1918 } },
  { id: "data-graphs", name: "Data Graphs", width: 246, height: 48.13, bytes: 4657, source: "Figma", color: { width: 246, height: 48.13, bytes: 5070 } },
  { id: "deeplearning-ai", name: "DeepLearning.AI", width: 175.02, height: 21.88, bytes: 4133, source: "qdrant.tech", color: { width: 175.02, height: 21.88, bytes: 4145 } },
  { id: "deepset", name: "deepset", width: 140.01, height: 36.01, bytes: 3321, source: "qdrant.tech", color: { width: 140, height: 36, bytes: 3108 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Deepset.svg" } },
  { id: "deloitte", name: "Deloitte", width: 96.28, height: 18, bytes: 1859, source: "qdrant.tech", color: { width: 885.82, height: 165.17, bytes: 1933 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Logo_of_Deloitte.svg" } },
  { id: "discord", name: "Discord", width: 211.16, height: 40.01, bytes: 3055, source: "Figma", color: { width: 211.16, height: 40.01, bytes: 3058 } },
  { id: "disney", name: "Disney", width: 95.72, height: 52, bytes: 5274, source: "qdrant.tech" },
  { id: "doordash", name: "DoorDash", width: 267.91, height: 32, bytes: 2348, source: "Figma", color: { width: 267.91, height: 32, bytes: 2342 } },
  { id: "dragonfruit", name: "Dragonfruit", width: 300, height: 41.48, bytes: 1830, source: "Figma", color: { width: 300, height: 41.48, bytes: 2075 } },
  { id: "dust", name: "Dust", width: 112, height: 28, bytes: 278, source: "Figma", color: { width: 112, height: 28, bytes: 532 } },
  { id: "fandom", name: "Fandom", width: 159.97, height: 40.65, bytes: 2556, source: "Figma", color: { width: 159.97, height: 40.65, bytes: 2700 } },
  { id: "faz", name: "FAZ", width: 261.01, height: 35.88, bytes: 7549, source: "Figma", color: { width: 261.01, height: 35.88, bytes: 7549 } },
  { id: "fieldy", name: "Fieldy", width: 144, height: 32.01, bytes: 3064, source: "Figma", color: { width: 144, height: 32.01, bytes: 3064 } },
  { id: "flipkart", name: "Flipkart", width: 158.01, height: 42.51, bytes: 3307, source: "Figma", color: { width: 158.01, height: 42.51, bytes: 3310 } },
  { id: "garden", name: "Garden", width: 178, height: 39.82, bytes: 3735, source: "Figma", color: { width: 178, height: 39.82, bytes: 3738 } },
  { id: "gitbook", name: "GitBook", width: 111.35, height: 21.71, bytes: 2653, source: "qdrant.tech", color: { width: 111.35, height: 21.71, bytes: 2656 }, colorFrom: { kind: "Company site", url: "https://www.gitbook.com/" }, rebrand: true },
  { id: "glassdollar", name: "GlassDollar", width: 224.01, height: 38.15, bytes: 3654, source: "Figma", color: { width: 224.01, height: 38.15, bytes: 3692 } },
  { id: "glg", name: "GLG", width: 89.85, height: 36, bytes: 733, source: "Figma", color: { width: 89.85, height: 36, bytes: 736 } },
  { id: "gooddata", name: "GoodData", width: 208, height: 45.72, bytes: 2819, source: "Figma", color: { width: 208, height: 45.72, bytes: 2819 } },
  { id: "goperfect", name: "GoPerfect", width: 164.01, height: 36.12, bytes: 2685, source: "Figma", color: { width: 164.01, height: 36.12, bytes: 2688 } },
  { id: "hewlett-packard-enterprise", name: "Hewlett Packard Enterprise", width: 120, height: 50.12, bytes: 5153, source: "qdrant.tech", color: { width: 177.69, height: 69, bytes: 4653 }, colorFrom: { kind: "GitHub", url: "https://github.com/hpe-design/logos" } },
  { id: "himalayas", name: "Himalayas", width: 211.73, height: 32, bytes: 1989, source: "qdrant.tech", color: { width: 211.73, height: 32, bytes: 2020 } },
  { id: "hrs-group", name: "HRS Group", width: 109.89, height: 31, bytes: 1445, source: "qdrant.tech", color: { width: 109.89, height: 31, bytes: 1473 }, colorFrom: { kind: "Brand page", url: "https://corporate.hrs.com/" }, rebrand: true },
  { id: "hubspot", name: "HubSpot", width: 153, height: 43.4, bytes: 1503, source: "Figma", color: { width: 153, height: 43.4, bytes: 1506 } },
  { id: "hugging-face", name: "Hugging Face", width: 152.01, height: 33.6, bytes: 7790, source: "qdrant.tech", color: { width: 865.11, height: 191.2, bytes: 16785 }, colorFrom: { kind: "Press kit", url: "https://huggingface.co/brand" } },
  { id: "iris-agent", name: "IrisAgent", width: 172.01, height: 39.51, bytes: 3092, source: "Figma", color: { width: 172.01, height: 39.51, bytes: 3310 } },
  { id: "johnson-and-johnson", name: "Johnson & Johnson", width: 96.8, height: 36.01, bytes: 3429, source: "qdrant.tech" },
  { id: "kairos", name: "Kairos", width: 166.01, height: 30.16, bytes: 1980, source: "Figma", color: { width: 166.01, height: 30.16, bytes: 2097 }, scale: 0.8 },
  { id: "kakao", name: "Kakao", width: 132.01, height: 40.26, bytes: 919, source: "Figma", color: { width: 132.01, height: 40.26, bytes: 922 }, scale: 0.75 },
  { id: "kaufland", name: "Kaufland", width: 315.69, height: 87.11, bytes: 1800, source: "qdrant.tech", color: { width: 315.69, height: 87.11, bytes: 1810 }, colorFrom: { kind: "Brand page", url: "https://unternehmen.kaufland.de/presse" }, rebrand: true },
  { id: "kern-ai", name: "Kern AI", width: 172, height: 46.18, bytes: 1417, source: "Figma", color: { width: 172, height: 46.18, bytes: 1853 } },
  { id: "langchain", name: "LangChain", width: 2999.96, height: 553.28, bytes: 3100, source: "qdrant.tech", color: { width: 2999.96, height: 553.28, bytes: 3100 }, colorFrom: { kind: "Press kit", url: "https://www.langchain.com/brand-assets" }, rebrand: true },
  { id: "lawme-ai", name: "LawMe", width: 152, height: 51.39, bytes: 2423, source: "Figma", color: { width: 152, height: 51.39, bytes: 2459 } },
  { id: "lettria", name: "Lettria", width: 173.42, height: 48, bytes: 1334, source: "Figma", color: { width: 173.42, height: 48, bytes: 1601 } },
  { id: "llamaindex", name: "LlamaIndex", width: 160, height: 27.35, bytes: 2928, source: "qdrant.tech", color: { width: 656.38, height: 109.21, bytes: 3320 }, colorFrom: { kind: "Press kit", url: "https://www.llamaindex.ai/brand" } },
  { id: "lyzr", name: "Lyzr", width: 128, height: 50.79, bytes: 2885, source: "Figma", color: { width: 128, height: 50.79, bytes: 2885 } },
  { id: "meesho", name: "Meesho", width: 104.41, height: 22.01, bytes: 2799, source: "qdrant.tech" },
  { id: "mem0", name: "Mem0", width: 3600, height: 890, bytes: 7136, source: "qdrant.tech", color: { width: 3600, height: 890, bytes: 7139 }, colorFrom: { kind: "GitHub", url: "https://github.com/mem0ai/mem0/tree/main/docs/logo" }, rebrand: true },
  { id: "merck", name: "Merck", width: 109.64, height: 32.01, bytes: 832, source: "qdrant.tech", color: { width: 54.28, height: 15.84, bytes: 933 }, colorFrom: { kind: "Brand page", url: "https://www.merck.com/media/media-library/" } },
  { id: "microsoft", name: "Microsoft", width: 120, height: 25.6, bytes: 2364, source: "qdrant.tech", color: { width: 337.6, height: 72, bytes: 2549 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Microsoft_logo_(2012).svg" } },
  { id: "mistral-ai", name: "Mistral AI", width: 91.06, height: 16.05, bytes: 1860, source: "qdrant.tech", color: { width: 91.06, height: 16.05, bytes: 2015 }, colorFrom: { kind: "Brand page", url: "https://mistral.ai/brand" }, rebrand: true },
  { id: "mixpeek", name: "Mixpeek", width: 201, height: 48.93, bytes: 2724, source: "Figma", color: { width: 201, height: 48.02, bytes: 4041 } },
  { id: "moonsift", name: "Moonsift", width: 155.99, height: 29.33, bytes: 3572, source: "qdrant.tech" },
  { id: "mozilla", name: "Mozilla", width: 703.5, height: 147.1, bytes: 919, source: "qdrant.tech", color: { width: 703.5, height: 147.1, bytes: 907 }, colorFrom: { kind: "Brand page", url: "https://brand.mozilla.com/document/235" }, rebrand: true },
  { id: "my-askai", name: "My AskAI", width: 163.01, height: 32.01, bytes: 3244, source: "Figma", color: { width: 163.01, height: 32.01, bytes: 3251 } },
  { id: "n8n", name: "n8n", width: 480, height: 96, bytes: 1975, source: "qdrant.tech", color: { width: 480, height: 96, bytes: 1984 }, colorFrom: { kind: "Brand page", url: "https://guidelines.n8n.design/logo" }, rebrand: true },
  { id: "neo4j", name: "Neo4j", width: 92.01, height: 29.88, bytes: 1675, source: "qdrant.tech", color: { width: 648.96, height: 210.7, bytes: 1745 }, colorFrom: { kind: "Company site", url: "https://neo4j.com/newsroom/" } },
  { id: "nyris", name: "nyris", width: 152, height: 39.37, bytes: 1769, source: "Figma", color: { width: 152, height: 39.37, bytes: 1772 }, scale: 0.8 },
  { id: "openai", name: "OpenAI", width: 88, height: 23.68, bytes: 1021, source: "qdrant.tech", color: { width: 269.66, height: 72.52, bytes: 1117 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:OpenAI_logo_2025_(wordmark).svg" } },
  { id: "opentable", name: "OpenTable", width: 239, height: 53.41, bytes: 3470, source: "Figma", color: { width: 239, height: 53.41, bytes: 3504 } },
  { id: "pariti", name: "Pariti", width: 152, height: 44.08, bytes: 2735, source: "Figma", color: { width: 152, height: 44.08, bytes: 3606 } },
  { id: "pathwork", name: "Pathwork", width: 188, height: 31.43, bytes: 1849, source: "Figma", color: { width: 188, height: 31.43, bytes: 1852 } },
  { id: "pento-ai", name: "Pento", width: 186.01, height: 40.51, bytes: 2983, source: "Figma", color: { width: 186.01, height: 40.51, bytes: 3013 } },
  { id: "perplexity", name: "Perplexity", width: 199.76, height: 48, bytes: 3059, source: "Figma", color: { width: 199.1, height: 48, bytes: 2998 } },
  { id: "pienso", name: "Pienso", width: 230.5, height: 52.91, bytes: 2681, source: "qdrant.tech", color: { width: 230.5, height: 52.91, bytes: 2689 } },
  { id: "poliscope", name: "Poliscope", width: 252.31, height: 53.6, bytes: 503, source: "qdrant.tech", color: { width: 252.31, height: 53.6, bytes: 887 } },
  { id: "poshmark", name: "Poshmark", width: 105.71, height: 13, bytes: 1632, source: "Company", color: { width: 105.71, height: 13, bytes: 1635 }, colorFrom: { kind: "Company site", url: "https://poshmark.com" } },
  { id: "qa-tech", name: "QA.tech", width: 148.01, height: 35.24, bytes: 4072, source: "Figma", color: { width: 148.01, height: 35.24, bytes: 4075 }, scale: 0.8 },
  { id: "qovery", name: "Qovery", width: 205, height: 55.69, bytes: 1789, source: "Figma", color: { width: 205, height: 55.69, bytes: 2284 } },
  { id: "quora", name: "Quora", width: 86.72, height: 24.01, bytes: 1726, source: "qdrant.tech", color: { width: 200, height: 55.36, bytes: 1863 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Quora_logo_2015.svg" } },
  { id: "roche", name: "Roche", width: 118.15, height: 64, bytes: 2290, source: "Figma", color: { width: 118.15, height: 64, bytes: 2293 } },
  { id: "sapu", name: "SAPU Bioscience", width: 164.18, height: 40, bytes: 3052, source: "Figma", color: { width: 164.18, height: 40, bytes: 3063 } },
  { id: "sayone", name: "SayOne", width: 176.01, height: 29.88, bytes: 2738, source: "Figma", color: { width: 176.02, height: 29.88, bytes: 4428 }, scale: 0.8 },
  { id: "servicenow", name: "ServiceNow", width: 216, height: 31.54, bytes: 2487, source: "Figma", color: { width: 216, height: 31.54, bytes: 2722 } },
  { id: "shakudo", name: "Shakudo", width: 212.79, height: 54.1, bytes: 2065, source: "qdrant.tech", color: { width: 212.79, height: 54.1, bytes: 2053 } },
  { id: "softbank", name: "SoftBank", width: 120, height: 17.58, bytes: 3520, source: "qdrant.tech", color: { width: 137.95, height: 20.36, bytes: 3426 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Softbank_logo.svg" } },
  { id: "spoon-os", name: "SpoonOS", width: 280.01, height: 40.15, bytes: 3543, source: "Figma", color: { width: 280.01, height: 40.14, bytes: 3617 } },
  { id: "sprinklr", name: "Sprinklr", width: 209.01, height: 45.48, bytes: 2020, source: "Figma", color: { width: 209, height: 45.48, bytes: 2124 } },
  { id: "sunnyhealth-ai", name: "SunnyHealth AI", width: 275.88, height: 52.92, bytes: 8906, source: "Figma", color: { width: 275.88, height: 52.92, bytes: 9075 } },
  { id: "superlinked", name: "Superlinked", width: 160, height: 36.9, bytes: 2504, source: "qdrant.tech", color: { width: 160, height: 36.88, bytes: 2458 }, colorFrom: { kind: "GitHub", url: "https://github.com/superlinked/superlinked" } },
  { id: "tavus", name: "Tavus", width: 160, height: 31.5, bytes: 1044, source: "Figma", color: { width: 160, height: 31.5, bytes: 1047 } },
  { id: "telekom", name: "Telekom", width: 187, height: 41.54, bytes: 4842, source: "Figma", color: { width: 187, height: 41.54, bytes: 4965 } },
  { id: "thoughtworks", name: "Thoughtworks", width: 120.01, height: 19.23, bytes: 3703, source: "qdrant.tech", color: { width: 408.82, height: 65.49, bytes: 4782 }, colorFrom: { kind: "Company site", url: "https://www.thoughtworks.com/about-us/news/media-resources" } },
  { id: "tripadvisor", name: "Tripadvisor", width: 200, height: 30.13, bytes: 2292, source: "Figma", color: { width: 200, height: 30.13, bytes: 2295 } },
  { id: "trustgraph", name: "TrustGraph", width: 231.68, height: 46.96, bytes: 5355, source: "Figma", color: { width: 231.68, height: 46.96, bytes: 5367 } },
  { id: "twelve-labs", name: "Twelve Labs", width: 168, height: 33.8, bytes: 5415, source: "qdrant.tech", color: { width: 730, height: 146.6, bytes: 5195 }, colorFrom: { kind: "Press kit", url: "https://www.twelvelabs.io/press" } },
  { id: "visua", name: "VISUA", width: 156, height: 30.23, bytes: 921, source: "Figma", color: { width: 156, height: 30.23, bytes: 1206 } },
  { id: "vivendi", name: "Vivendi", width: 104.68, height: 22.02, bytes: 1314, source: "qdrant.tech", color: { width: 171.33, height: 36.67, bytes: 1286 }, colorFrom: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Vivendi_logo.svg" } },
  { id: "voiceflow", name: "Voiceflow", width: 200, height: 36.41, bytes: 3548, source: "Figma", color: { width: 200, height: 36.41, bytes: 3548 } },
  { id: "workato", name: "Workato", width: 143.81, height: 22.01, bytes: 1745, source: "qdrant.tech" },
  { id: "x", name: "X", width: 31.02, height: 28.01, bytes: 249, source: "qdrant.tech", color: { width: 1200, height: 1226.37, bytes: 338 }, colorFrom: { kind: "Press kit", url: "https://about.x.com/en/who-we-are/brand-toolkit" } },
  { id: "xaver", name: "Xaver", width: 136, height: 29.86, bytes: 1360, source: "Figma", color: { width: 136, height: 29.86, bytes: 1363 }, scale: 0.8 },
  { id: "zepto", name: "Zepto", width: 122.78, height: 40.02, bytes: 1589, source: "Figma", color: { width: 122.78, height: 40.02, bytes: 1592 } },
  { id: "zscaler", name: "Zscaler", width: 191.43, height: 40, bytes: 2394, source: "Figma", color: { width: 191.43, height: 40, bytes: 2397 } },
]
