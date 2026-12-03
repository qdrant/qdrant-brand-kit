// qdrant.tech's /stars/ (read 2026-12-02), word for word: the hero and its figures, the 23 Stars with their photos
// (photos of people, loaded from qdrant.tech; design lead, 2026-12-02), place and LinkedIn, the five projects, the six
// perks with the handbook line, the four steps to join (each step's label is its duration) and the closing call to
// action. Icons are the Lucide icons the site draws. The projects' logos (PNGs) aren't used: a project is its name
// until its maker's SVG is in the repo.

import type { Profile } from "./company"
import type { Resource } from "./listings"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const starsHero = {
  kicker: "Qdrant Stars · Ambassador Program",
  title: "The Developers Building And Sharing Great Things With Qdrant.",
  description:
    "Qdrant Stars is our ambassador program for the developers teaching everyone else. Talks, tutorials, workshops, and open‑source: recognized, rewarded, and amplified.",
  primary: {
    label: "Become a Star",
    href: "https://forms.gle/vTuy8Fe9RFdt4SiB9",
  } as Link,
  secondary: {
    label: "View the Handbook",
    href: "https://qdrant.github.io/qdrant-stars-handbook/",
  } as Link,
}

// The hero's three portraits, for its visual.
export const starsPortraits = [
  "https://qdrant.tech/img/stars-program/hero-portrait-1.png",
  "https://qdrant.tech/img/stars-program/hero-portrait-2.png",
  "https://qdrant.tech/img/stars-program/hero-portrait-3.png",
]

export const starsFigures = [
  {
    value: "23",
    label: "Active Stars",
  },
  {
    value: "9",
    label: "Countries",
  },
  {
    value: "10+",
    label: "Talks Given",
  },
  {
    value: "10,000+",
    label: "Developers Reached",
  },
]

export const starsMembers = {
  title: "Meet The Stars",
  description: "23 Members",
  badge: "Distinguished",
  profiles: [
    {
      name: "M K Pavan Kumar",
      role: "Data Scientist and Lead GenAI",
      location: "India",
      photo: "https://qdrant.tech/img/stars/m-k-pavan-kumar.jpg",
      linkedin:
        "https://www.linkedin.com/in/kameshwara-pavan-kumar-mantha-91678b21/",
      distinguished: true,
    },
    {
      name: "Robert Caulk",
      role: "Founder of Emergent Methods",
      location: "Netherlands",
      photo: "https://qdrant.tech/img/stars/robert-caulk.jpg",
      linkedin: "https://www.linkedin.com/in/rcaulk/",
      distinguished: true,
    },
    {
      name: "Tarun Jain",
      role: "Founding Engineer at Kaivid Labs",
      location: "India",
      photo: "https://qdrant.tech/img/stars/tarun-jain.jpg",
      linkedin: "https://www.linkedin.com/in/jaintarun75/",
      distinguished: true,
    },
    {
      name: "Nicola Procopio",
      role: "Senior Data Scientist @ ACSoftware",
      location: "Italy",
      photo: "https://qdrant.tech/img/stars/nicola-procopio.jpg",
      linkedin: "https://www.linkedin.com/in/nicolaprocopio/",
    },
    {
      name: "Miguel Otero Pedrido",
      role: "Founder @ The Neural Maze",
      location: "Spain",
      photo: "https://qdrant.tech/img/stars/miguel-otero.jpg",
      linkedin: "https://www.linkedin.com/in/migueloteropedrido/",
    },
    {
      name: "Benito Martin",
      role: "Independent Consultant",
      location: "Switzerland",
      photo: "https://qdrant.tech/img/stars/benito-martin.jpg",
    },
    {
      name: "Eduardo Vasquez",
      role: "Data Scientist and MLOps Engineer",
      location: "Belgium",
      photo: "https://qdrant.tech/img/stars/eduardo-vasquez.jpg",
      linkedin: "https://www.linkedin.com/in/eduardo-vasquez-n/",
    },
    {
      name: "Niranjan Akella",
      role: "MLOps R&D @ Genesys",
      location: "India",
      photo: "https://qdrant.tech/img/stars/niranjan-akella.jpg",
      linkedin: "https://www.linkedin.com/in/niranjanakella/",
    },
    {
      name: "Parichay Das",
      role: "Global Solutions Lead @ LTIMindtree",
      location: "India",
      photo: "https://qdrant.tech/img/stars/parichay-das.jpg",
      linkedin: "https://www.linkedin.com/in/parichaydas/",
    },
    {
      name: "Athos Georgiou",
      role: "R&D Technical AI Lead @ CGI",
      location: "United Kingdom",
      photo: "https://qdrant.tech/img/stars/athos-g.jpg",
      linkedin: "https://www.linkedin.com/in/athosg/",
    },
    {
      name: "Saurabh Rai",
      role: "Lead Engineer @ Resume Matcher",
      location: "India",
      photo: "https://qdrant.tech/img/stars/saurabh-rai.jpg",
      linkedin: "https://www.linkedin.com/in/srbhr/",
    },
    {
      name: "Roan Weigert",
      role: "DevRel AI Engineer @ APARAVI",
      location: "United States",
      photo: "https://qdrant.tech/img/stars/roan-weigert.jpg",
      linkedin: "https://www.linkedin.com/in/-roan/",
    },
    {
      name: "Deepak Chawla",
      role: "Founder @ HiDevs",
      location: "India",
      photo: "https://qdrant.tech/img/stars/deepak-chawla.jpg",
    },
    {
      name: "Faraz Gurramkonda",
      role: "AI Software Engineer @ Great Lakes Civil Services",
      location: "United States",
      photo: "https://qdrant.tech/img/stars/faraz-photo.jpg",
      linkedin: "https://www.linkedin.com/in/gfaraz/",
    },
    {
      name: "Pavan Vemuri",
      role: "Director of Product Engineering @ SDVerse",
      location: "United States",
      photo: "https://qdrant.tech/img/stars/pavan-photo.jpg",
      linkedin: "https://www.linkedin.com/in/pavan-vemuri/",
    },
    {
      name: "Mihir Inamdar",
      role: "AI @Sutherland",
      location: "India",
      photo: "https://qdrant.tech/img/stars/mihir-photo.jpg",
      linkedin: "https://www.linkedin.com/in/inamdarmihir/",
    },
    {
      name: "Mohammed Arbi",
      role: "Machine Learning Engineer",
      location: "Tunisia",
      photo: "https://qdrant.tech/img/stars/mohammed-photo.jpg",
      linkedin: "https://www.linkedin.com/in/mohammed-arbi-nsibi-584a43241/",
    },
    {
      name: "Vaibhava Laxmi",
      role: "AI Engineer",
      location: "United States",
      photo: "https://qdrant.tech/img/stars/vaibhava-photo.jpg",
      linkedin: "https://www.linkedin.com/in/vlr-ai/",
    },
    {
      name: "Ian Walker",
      role: "Founder @ Base21.uk",
      location: "United Kingdom",
      photo: "https://qdrant.tech/img/stars/ian-walker-photo.jpg",
      linkedin: "https://www.linkedin.com/in/ian-walker-55b4b1215/",
    },
    {
      name: "Kevin Figueroa",
      role: "Senior Red Teamer",
      location: "United States",
      photo: "https://qdrant.tech/img/stars/kevin-photo.JPG",
      linkedin: "https://www.linkedin.com/in/1kevinfigueroa/",
    },
    {
      name: "Anoop Sharma",
      role: "AI Engineer",
      location: "India",
      photo: "https://qdrant.tech/img/stars/anoop-sharma.png",
      linkedin: "https://www.linkedin.com/in/anoop-sharma-/",
    },
    {
      name: "Srimon Danguria",
      role: "Independent AI Systems Builder",
      location: "India",
      photo: "https://qdrant.tech/img/stars/srimon.png",
      linkedin: "https://www.linkedin.com/in/srimon12/",
    },
    {
      name: "Hafedh Hichri",
      role: "Software Engineer @ Feyn",
      location: "Tunisia",
      photo: "https://qdrant.tech/img/stars/hafedh-hichri.png",
      linkedin: "https://www.linkedin.com/in/hafedh-hichri/",
    },
  ] as Profile[],
}

export const starsProjects = {
  kicker: "Built by Stars",
  title: "Projects The Community Is Building",
  description:
    "Products, open-source tools, courses, and community programs, all built on Qdrant by the people in the cohort.",
  items: [
    {
      type: "Open Source",
      icon: "Folder",
      title: "Resume Matcher",
      text: "ATS resume optimizer used by 30K+ people, powered by Qdrant retrieval.",
      meta: [
        {
          value: "by Saurabh Rai",
        },
      ],
      href: "https://github.com/srbhr/Resume-Matcher",
    },
    {
      type: "Product",
      icon: "LaptopMinimal",
      title: "AskNews",
      text: "Enriches, indexes, and reports on 1M+ news articles a day on Qdrant.",
      meta: [
        {
          value: "by Robert Caulk",
        },
      ],
      href: "https://asknews.app/",
    },
    {
      type: "Open Source",
      icon: "Folder",
      title: "Realtime Search · Kafka + Qdrant",
      text: "A streaming pipeline that indexes Kafka events into Qdrant for real-time semantic search.",
      meta: [
        {
          value: "by Mohammed Arbi",
        },
      ],
      href: "https://github.com/Goodnight77/Realtime-search-kafka-Qdrant",
    },
    {
      type: "Open Source",
      icon: "Folder",
      title: "QQL",
      text: "A concise query layer for Qdrant that makes composing vector and filter queries feel natural.",
      meta: [
        {
          value: "by Pavan Mantha",
        },
      ],
      href: "https://github.com/pavanjava/qql",
    },
    {
      type: "Learning",
      icon: "BookOpen",
      title: "Qdrant Resources",
      text: "A curated, growing collection of tutorials, examples, and references for building on Qdrant.",
      meta: [
        {
          value: "by Mohammed Arbi",
        },
      ],
      href: "https://github.com/Goodnight77/qdrant-resources",
    },
  ] as Resource[],
}

export const starsPerks = {
  title: "Perks That Take Your Work Further",
  description:
    "Every Star gets the full package on day one. Full reward tiers, eligibility, and submission steps are in the official handbook.",
  action: {
    label: "Open the Handbook",
    href: "https://qdrant.github.io/qdrant-stars-handbook/",
  } as Link,
  items: [
    {
      icon: "Trophy",
      title: "Content Rewards Program",
      text: "Earn rewards for published content about Qdrant, including blog posts, videos, tutorials, and talks. Submit your work, get it reviewed, and collect rewards by tier.",
    },
    {
      icon: "Share2",
      title: "Amplification",
      text: "Your posts, talks, and workshops re-shared across Qdrant's newsletter, blog, social, and conference programs.",
    },
    {
      icon: "Plane",
      title: "Travel & Speaking Support",
      text: "Travel funding for conferences, a co-reviewed CFP, and an intro letter from Qdrant to help you land the slot.",
    },
    {
      icon: "BookOpenText",
      title: "Handbook & Content Library",
      text: "You will be equipped with the assets and knowledge to organize and execute successful talks and events. Get access to our content library with slide decks, templates, and more.",
    },
    {
      icon: "Lightbulb",
      title: "Beta Access & Insight Brief",
      text: "A front-row seat to what ships next, plus a members-only quarterly brief on the roadmap and what's being debated.",
    },
    {
      icon: "Shirt",
      title: "Recognition & Swag",
      text: "A public badge, certificate, a dedicated profile on this page, and curated swag that doesn't look like a giveaway.",
    },
  ] as Feature[],
}

export const starsSteps = {
  kicker: "How to Join",
  title: "Joining Is Simple",
  steps: [
    {
      label: "5 min",
      title: "Apply",
      text: "A short form with links to your work.",
    },
    {
      label: "15-30 days",
      title: "Review",
      text: "DevRel team will review your work and your writing.",
    },
    {
      label: "30 min",
      title: "Chat",
      text: "A 30-minute call with DevRel and the team.",
    },
    {
      label: "Day one",
      title: "Onboard",
      text: "Handbook, library, rewards, and travel fund unlock.",
    },
  ],
}

export const starsCta = {
  title: "Your Work Deserves A Bigger Room",
  description:
    "Apply to join the Stars, or read the handbook to see exactly how the program works.",
  primary: {
    label: "Become A Star",
    href: "https://forms.gle/vTuy8Fe9RFdt4SiB9",
  } as Link,
  secondary: {
    label: "Read The Handbook",
    href: "https://qdrant.github.io/qdrant-stars-handbook/",
  } as Link,
}
