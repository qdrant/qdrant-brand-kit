// qdrant.tech's /community/ (read 2026-12-02), word for word: the hero, the six programs, the newsletter, the six
// community posts with their photos (photos of people, loaded from qdrant.tech; design lead, 2026-12-02) and the
// closing call to action. The programs' icons are the Lucide icons the site draws. The hero's image
// (community-hero.png) isn't used: the hero takes a visual of its own when one is approved.

import type { CommunityQuote } from "./company"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const communityHero = {
  title: "Join the Qdrant Community",
  description:
    "Connect with over 30,000 community members, get access to educational resources, and stay up to date on all news and discussions about Qdrant and the vector search space.",
  primary: {
    label: "Join our Discord",
    href: "https://discord.gg/qdrant",
  } as Link,
}

export const communityPrograms = {
  title: "Discover our Programs",
  items: [
    {
      icon: "Award",
      title: "Qdrant Stars",
      text: "Qdrant Stars are our top contributors, organizers, and evangelists. Learn more about how you can become a Star.",
      link: { label: "Learn More", href: "/stars/" },
    },
    {
      icon: "ShoppingBag",
      title: "Merch",
      text: "Get your Qdrant t-shirt, hoodie, and more.",
      link: {
        label: "Shop Now",
        href: "https://www.bystadium.com/us/en/stores/qdrant-swag-for-qdrant-fans-68093/S075175157",
      },
    },
    {
      icon: "Globe",
      title: "Vector Space Talks",
      text: "Tech talks with Qdrant users and industry experts.",
      link: {
        label: "Join Live or Watch On-demand",
        href: "https://www.youtube.com/watch?v=4aUq5VnR_VI&list=PL9IXkWSmb36_eANzd_sKeQ3tXbFiEGEWn&pp=iAQB",
      },
    },
    {
      icon: "Rocket",
      title: "Events",
      text: "Meet us at upcoming hackathons, meetups, webinars and conferences.",
    },
    {
      icon: "BookOpen",
      title: "Contributors Guide",
      text: "Whatever your strengths are, we got you covered. Learn more about how to contribute to Qdrant.",
      link: {
        label: "Learn More",
        href: "https://github.com/qdrant/qdrant/blob/master/docs/CONTRIBUTING.md",
      },
    },
    {
      icon: "Handshake",
      title: "Partners",
      text: "Technology partners and applications that support Qdrant.",
      link: { label: "Learn More", href: "/partners/" },
    },
  ] as Feature[],
}

export const communityNewsletter = {
  title: "Subscribe",
  description:
    "Stay up to date on product news, technical articles, and upcoming educational webinars.",
  placeholder: "Enter your email",
  submit: "Subscribe",
}

export const communityPosts = {
  title: "What Our Community Members Are Saying",
  quotes: [
    {
      name: "Owen Colegrove",
      handle: "@ocolegro",
      quote: "qdrant has been amazing!",
      photo: "https://qdrant.tech/img/customers/owen-colegrove.svg",
    },
    {
      name: "Darren",
      handle: "@darrenangle",
      quote:
        "qdrant is so fast I'm using Rust for all future projects goodnight everyone",
      photo: "https://qdrant.tech/img/customers/darren.svg",
    },
    {
      name: "Greg Schoeninger",
      handle: "@gregschoeninger",
      quote:
        "Indexing millions of embeddings into @qdrant_engine has been the smoothest experience I've had so far with a vector db. Team Rustacian all the way 🦀",
      photo: "https://qdrant.tech/img/customers/greg-schoeninger.svg",
    },
    {
      name: "Ifioravanti",
      handle: "@ivanfioravanti",
      quote:
        "@qdrant_engine is ultra super powerful! Combine it to @LangChainAI and you have a super productivity boost for your AI projects ⏩⏩⏩",
      photo: "https://qdrant.tech/img/customers/ifioravanti.svg",
    },
    {
      name: "sengpt",
      handle: "@sengpt",
      quote: "Qdrant is awesome",
      photo: "https://qdrant.tech/img/customers/sengpt.svg",
    },
    {
      name: "Charlie Greenman",
      handle: "@razroo_chief",
      quote:
        "I am so inspired by Qdrant's performance. It is simply off the charts. How they do such a complex operation in under 100ms is exceptional. I've never witnessed first hand a tool like it.",
      photo: "https://qdrant.tech/img/customers/chalie-greenman.png",
    },
  ] as CommunityQuote[],
}

export const communityCta = {
  title: "Join the Community",
  primary: {
    label: "Join Discord",
    href: "https://discord.com/invite/qdrant",
  } as Link,
}
