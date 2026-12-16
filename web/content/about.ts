// /about-us/ (read 2026-11-21, again 2026-12-02), word for word: the story with its three team photos, its closing line,
// the vision and mission, the company's figures, the team photo strip, the leadership with their photos, the investors,
// "Join our team", the engineering culture quotes and the Brand Resources band. Photos of people stay photos, loaded
// from qdrant.tech (design lead, 2026-12-02). The page has no H1 on the site: "Our story" is promoted to it. The story
// lost its own section on 2026-12-05 (design lead): the About page tells it with the library's other sections, a hero,
// feature rows beside the photos and a grid for the vision and mission.

import type { Person } from "./company"
import type { Quote } from "./conversion"
import type { Link } from "./site"

// About: the stats row. Updated 2026-12-15 (responsiveness check PR): qdrant.tech/about-us/ still showed 250+ million
// downloads, 29K stars and 9k members, older than the live home. Downloads: 440+ million, the sum of the public
// registries on Dec 4, 2026 that the home's counter starts from (visuals/home-relaunch.tsx, DownloadsCounter), rounded
// down. Stars: 36,054 on the GitHub API on Dec 15, 2026, rounded down. Members: the live home's "60k+ Community Members"
// (content/site.ts, still marked to check there). Employees unchanged: no newer source.
export const aboutStats = [
  { value: "440+", label: "Million Downloads" },
  { value: "36K+", label: "GitHub Stars", href: "https://github.com/qdrant/qdrant" },
  { value: "60k+", label: "Community Members", href: "/community/" },
  { value: "100+", label: "employees" },
]

// "Built in Rust", the site's fifth figure card, links to why Qdrant is written in Rust.
export const aboutRust = { value: "Built in Rust", href: "/blog/why-rust/" }

// The photo strip between the figures and the leadership: 18 team photos, in the site's order.
export const aboutPhotos = [
    "https://qdrant.tech/img/carousel/qdrant-people-1.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-2.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-3.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-4.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-5.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-6.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-7.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-8.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-9.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-10.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-11.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-12.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-13.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-14.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-15.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-16.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-17.jpg",
    "https://qdrant.tech/img/carousel/qdrant-people-18.jpg",
]

// About: "Leadership".
export const leadership = {
  title: "Leadership",
  people: [
    { name: "André Zayarni", role: "CEO & Co-Founder", photo: "https://qdrant.tech/img/leadership/andre-zayarni.png" },
    { name: "Andrey Vasnetsov", role: "CTO & Co-Founder", photo: "https://qdrant.tech/img/leadership/andrey-vasnetsov.png" },
    { name: "David Stockton", role: "VP of Engineering", photo: "https://qdrant.tech/img/leadership/david-stockton.png" },
    { name: "Bastian Hofmann", role: "Head of Product", photo: "https://qdrant.tech/img/leadership/bastian-hofmann.png" },
    { name: "Dominik Alberts", role: "Finance", photo: "https://qdrant.tech/img/leadership/dominik-alberts.png" },
    { name: "Manuel Meyer", role: "COO", photo: "https://qdrant.tech/img/leadership/manuel-meyer.png" },
    { name: "Randy Petkoff", role: "Sales", photo: "https://qdrant.tech/img/leadership/randy-petkoff.png" },
    { name: "Neil Kanungo", role: "Head of Growth & DevRel", photo: "https://qdrant.tech/img/leadership/neil-kanungo.png" },
  ] as (Person & { photo?: string })[],
}

// About: "Our Investors". The site shows logos only (alt "Logo"); the names come from their file names
// (avp, bosch-ventures, spark-capital, unusual-ventures, ibb-ventures, 42cap). The funding line is the site's three
// links under them.
export const investors = {
  title: "Our Investors",
  names: ["AVP", "Bosch Ventures", "Spark Capital", "Unusual Ventures", "IBB Ventures", "42CAP"],
  // Their SVG logos from qdrant.tech, in web/assets/logos/investors and content/brand-logos.ts (design lead,
  // 2026-12-02: logos in SVG), in the order of names. IBB Ventures' circles merge into one shape in one color, and
  // 42CAP's file wraps a raster image, so those two keep their names as text.
  logos: ["investors/avp", "investors/bosch-ventures", "investors/spark-capital", "investors/unusual-ventures", undefined, undefined] as (string | undefined)[],
  links: [
    { label: "We're Celebrating Series B", href: "/blog/series-b-announcement/" },
    { label: "Read Our Series A Story", href: "/blog/series-a-funding-round/" },
    { label: "Read About Our Seed Funding", href: "/blog/seed-round/" },
  ] as Link[],
}

// About: "Join our team", the careers link under the investors.
export const joinTeam = {
  title: "Join our team",
  description: "Take a look at our open roles.",
  action: { label: "Get Started", href: "https://qdrant.to/jobs" },
}

// "Our Engineering Culture": six engineers, each with their team and a quote.
export const engineeringCulture = {
  title: "Our Engineering Culture",
  quotes: [
    { name: "Georgios Stefos", role: "Cloud Features Team", quote: "The engineering team at Qdrant is all about teamwork and problem-solving—there’s always someone willing to step up and help out, no matter the issue." },
    { name: "Arthur Koziel", role: "Cloud Resilience Team", quote: "The engineering culture at Qdrant encourages me to own my work, explore the latest technologies, and continuously improve our systems." },
    { name: "Moustafa Nawar", role: "Cloud Resilience Team", quote: "I value the open and transparent communication we have, great leadership, and none of this micromanagement garbage. Our team understands the importance of ownership." },
    { name: "Dominic Page", role: "Customer Support Team", quote: "I love our engineering culture—the technology is cutting-edge, and we have a great mix of transparency and accountability, which fosters personal growth down here on Earth while our service is reaching for the stars." },
    { name: "Nikhil Varma", role: "Cloud Features Team", quote: "People here are Trusting and Supportive—trusting you to do your job without micromanagement and supportive in guiding you through any challenges as a team." },
    { name: "Mikheil Lomidze", role: "Cloud Features Team", quote: "If you ever wonder what a software engineer’s haven looks like, imagine a place where amazing people come together to build an extraordinary product using the coolest technologies." },
  ] as Quote[],
}

// The band at the page's end, linking to Brand Resources.
export const brandResourcesBand = {
  title: "Brand Resources",
  primary: { label: "View Brand Resources", href: "/brand-resources/" } as Link,
}

// About: "Our story", its three passages (each beside a team photo on the site), the closing line, and the
// vision and mission.
export const ourStory = {
  title: "Our story",
  description:
    "In 2021, André Zayarni and Andrey Vasnetsov collaborated on a project aimed at leveraging vector similarity search to build a matching engine for unstructured data objects.",
  chapters: [
    {
      text: [
        "After exploring available options, including libraries like FAISS, it became clear that none of them met the requirements of features and scalability.",
      ],
      media: "Qdrant Team",
      photo: "https://qdrant.tech/img/about-us/team-1x.jpg",
    },
    {
      text: [
        "As a result, Andrey decided to develop his own vision for a production-ready vector search engine from scratch.",
        "The first version was published on GitHub, quickly attracting significant interest from developers. The overwhelming feedback and questions from developers and startups confirmed that there was a shared need for such a tool.",
      ],
      media: "Team",
      photo: "https://qdrant.tech/img/about-us/team2-1x.jpg",
    },
    {
      text: [
        "As the project gained traction, the decision was made to formally establish Qdrant and continue developing the vector search engine into its current form.",
        "Today, Qdrant is the backbone of the most ambitious AI applications, powering everything from groundbreaking startups to enterprise-scale deployments with the best open-source vector search and enterprise-ready solutions.",
      ],
      media: "Team",
      photo: "https://qdrant.tech/img/about-us/team3-1x.jpg",
    },
  ],
  statement:
    "Our team has grown to 100+ experts across 20+ countries, but our mission remains unchanged: building the most scalable, high-performance vector search engine to fuel the future of AI and machine learning.",
  vision: {
    title: "Our Vision",
    text: "To build the most efficient, scalable vector search engine, available as open source and managed cloud services, giving engineers explicit control over how they index, search, and retrieve high-dimensional data.",
  },
  mission: {
    title: "Our Mission",
    text: "To deliver cutting-edge vector search software, available as open-source and scalable cloud services, empowering developers and businesses to unlock the full potential of high-dimensional data.",
  },
}
