// qdrant.tech's /qdrant-for-startups/ (read 2026-12-02), word for word: the hero, the three benefits, the application
// form (the site's HubSpot form, its fields in content/conversion.ts) and the eight questions. The benefits sit beside
// the form, so their own Apply Now button, which points to the form, isn't used. The hero's illustration
// and the benefits' images aren't used (rasters and illustrations become the website's own visuals).

import { startups, type Faq } from "./conversion"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const startupsHero = {
  title: "Qdrant for Startups",
  description:
    "Qdrant for Startups is committed to being the catalyst for the next generation of AI innovators. Our program is specifically designed to provide AI-focused startups with the right resources to scale. If AI is at the heart of your startup, you're in the right place.",
  primary: { label: "Apply Now", href: "#form" } as Link,
}

export const startupsBenefits = {
  title: "Why join Qdrant for Startups?",
  cards: [
    {
      icon: "BadgePercent",
      title: "Discount for Qdrant Cloud",
      text: "Enjoy a 20% discount on [Qdrant Cloud](https://cloud.qdrant.io/)",
    },
    {
      icon: "MessagesSquare",
      title: "Expert Technical Advice",
      text: "Get access to sessions with experts for personalized technical advice.",
    },
    {
      icon: "Gift",
      title: "Partner Perks",
      text: "Receive exclusive perks from Hugging Face, LlamaIndex, and Airbyte, ensuring you have access to key tools and resources for AI-driven applications.",
    },
  ] as Feature[],
}

export const startupsForm = {
  title: "Apply Now",
  form: startups.form,
}

export const startupsFaq = {
  title: "Program FAQ",
  items: [
    {
      question: "What are the eligibility requirements?",
      answer: "You must meet all of the following:",
      list: [
        "New user of Qdrant Cloud.",
        "Apply via the website form. Do not email submissions.",
        "Pre-seed, Seed, or Series A startups (under five years old) and less than $5M in funding.",
        "Have not previously participated in the Qdrant for Startups program",
        "Building an AI-driven product or services (agencies or devshops are not eligible)",
        "Provide a link to a live, functional website",
        "Billing will be done directly with Qdrant (not through a marketplace)",
      ],
    },
    {
      question: "How can I apply to the Qdrant Startup Program?",
      answer:
        "Apply through our online form by providing details about your startup and plans for using Qdrant. Do not email your submission. Applications are reviewed within 7-10 business days, with selections based on innovation potential and alignment with our capabilities.",
    },
    {
      question: "What criteria are used to select startups for the program?",
      answer:
        "We evaluate applications based on the innovation potential of the tech or AI-driven products or services and their alignment with Qdrant’s capabilities. Startups that demonstrate a clear vision and potential for impactful use of our platform are more likely to be selected.",
    },
    {
      question: "How long is the discount valid, and what are the conditions?",
      answer:
        "The discount is valid for 12 months from the date of acceptance and applies exclusively to our Cloud services billed through Qdrant (via Stripe). Participants must add credit card details to their Qdrant account to utilize the discount. Billing can not be through a marketplace. For details on pricing, please visit qdrant.tech/pricing.",
    },
    {
      question:
        "How can I maximize the co-marketing opportunities offered by the program?",
      answer:
        "Engage actively with our marketing team for features on social media, possible appearances in Discord talks or webinars, and case studies to maximize your startup's visibility and showcase your innovative use of Qdrant.",
    },
    {
      question: "Can existing Qdrant customers apply for the Startup Program?",
      answer:
        "Yes, existing Qdrant customers are eligible to apply for the Startup Program if their cloud account was created within the last 30 days from the date of application. This opportunity is designed to ensure startups at the early stages of using our platform can still benefit from the additional support and resources offered.",
    },
    {
      question: "Can I reapply if my application is initially rejected?",
      answer:
        "Yes, we welcome reapplications from startups whose circumstances have changed or who can provide additional information that might have been overlooked in the initial review. You must wait 2 months to re-apply.",
    },
    {
      question: "Who can I contact for more information about the program?",
      answer:
        "After reading these FAQs in full, if you need more details or assistance, please use the website form to request more information.",
    },
  ] as Faq[],
}
