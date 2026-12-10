import { bio, chapters, person, roles, stats, voice } from "./site";

const P = "/images/profile/";
const chapterImage: Record<string, string> = { opportunity: P + "safari-kilimanjaro.jpg", women: P + "mama-smile.jpg", education: P + "children.jpg", land: P + "zara-lodge.jpg" };
import type { Block } from "@/blocks/types";

// Default page layouts. `npm run content:seed` writes these into /content/pages as Keystatic entries;
// after that the files (and the /keystatic editor) are the source of truth.
let n = 0;
const b = (type: string, data: Record<string, unknown>): Block => ({ id: `${type}-${++n}`, type, data });

const cardItems = chapters.map((c) => ({ kicker: c.kicker, title: c.title, body: c.body, image: chapterImage[c.slug] ?? null, source: c.source ?? "" }));

export type PageDef = { slug: string; title: string; description: string; blocks: Block[] };

export const defaultPages: PageDef[] = [
  {
    slug: "home", title: "Home",
    description: "Zainab Ansell, known as Mama Zara: tourism pioneer, mentor and champion of women in Tanzania since 1986.",
    blocks: [
      b("hero", { eyebrow: `${person.location} · Since ${person.since}`, title: "Four decades of leadership in tourism and community development.", text: `${person.name}, known as ${person.alias}, left a ticketing desk in 1986 and became one of East Africa’s pioneering tourism leaders, opening doors for people, especially women.`, primaryLabel: "Read her story", primaryHref: "/story", secondaryLabel: "Recognition", secondaryHref: "/recognition", image: P + "portrait-hero-2026.jpg" }),
      b("stats", { items: stats }),
      b("latestStories", { title: "Latest", skip: 0, count: 4 }),
      b("topics", { title: "Explore", items: [
        { label: "Impact", sub: "What she changed for people", href: "/impact", image: P + "tents.jpg", keyword: "" },
        { label: "Story", sub: "Forty years, in moments", href: "/story", image: P + "portrait-hero-2026.jpg", keyword: "" },
        { label: "Recognition", sub: "Honoured across Africa", href: "/recognition", image: P + "award-ceremony.jpg", keyword: "" },
        { label: "News & Stories", sub: "Stories about her", href: "/notes", image: null, keyword: "" },
      ] }),
      b("quote", { text: person.quote.text, by: person.quote.by, tone: "teal" }),
      b("cards", { kicker: "Impact", title: "What a career looks like when it is built around people.", linkHref: "/impact", linkLabel: "All impact", items: cardItems }),
      b("awards", { kicker: "Recognition", title: "Honoured at home and across Africa.", limit: 3, linkHref: "/recognition", linkLabel: "All honours" }),
      b("cta", { kicker: "Press & speaking", title: "Invite her to speak, or request an interview.", buttonLabel: "Get in touch", buttonHref: "/contact" }),
    ],
  },
  {
    slug: "profile", title: "Profile",
    description: "The Mama Zara profile 2026: Zainab Ansell, Founder and CEO of an integrated tourism ecosystem in Tanzania. Impact, 40 years of growth and partnership opportunities.",
    blocks: [
      b("showcase", { eyebrow: "Profile 2026", title: "Zainab Ansell", text: "A visionary leader in African tourism. Building Tanzania through adventure, hospitality and community impact.", image: P + "portrait-hero-2026.jpg", align: "left" }),
      b("split", { kicker: "Founder and CEO", title: "Tourism that creates experiences, and leaves something behind.", side: "left", image: P + "portrait-hero-2026.jpg", caption: "Zainab Ansell, known as Mama Zara", html: "<p>Zainab Ansell is a Tanzanian entrepreneur and one of the pioneering leaders in East African tourism. Over the years, she has built a fully integrated tourism ecosystem, transforming a small operation into a respected platform connecting adventure travel, hospitality, and community development.</p><p>Her philosophy is clear: tourism should not only create unforgettable experiences, but also deliver lasting impact for people, communities, and the nation.</p><p>From pioneering Kilimanjaro tourism to building one of Tanzania’s most integrated tourism ecosystems, she has dedicated more than four decades to creating employment, supporting communities, and showcasing Tanzania to the world.</p><p>Her vision extends beyond tourism. Through hospitality development and community investment, she has created a model where business success directly supports social impact and sustainable growth.</p>" }),
      b("pillars", { kicker: "The Zainab ecosystem", title: "One ecosystem. One vision.", intro: "Her ecosystem is built on the belief that tourism can be a catalyst for sustainable development. Through the seamless integration of tour operations, hospitality assets, and community initiatives, it delivers exceptional guest experiences, generates employment, supports local communities, and drives long-term growth.", loop: "Tourism drives hospitality, and hospitality supports community impact, creating a sustainable cycle of growth.", items: [
        { kicker: "Tour operations", title: "Zara Tanzania Adventures", body: "A well-established and trusted Tanzanian tour operator. It creates exceptional travel experiences.", points: ["Kilimanjaro expeditions", "Wildlife safaris", "End-to-end travel logistics", "Experienced, professional mountain and safari guides"], image: P + "safari-kilimanjaro.jpg", href: "https://zaratanzaniaadventures.com/" },
        { kicker: "Accommodation & assets", title: "Zara Tanzania Wild Camps", body: "It develops and manages hospitality assets that enhance Tanzania’s tourism offering. It hosts and accommodates guests.", points: ["Safari camps in prime locations", "Lodges and boutique accommodations", "Villas and unique stay experiences", "Comfort, authenticity and a strong connection to nature and culture"], image: P + "zara-lodge.jpg", href: "https://tanzaniawildcamps.com/" },
        { kicker: "Community impact", title: "Zara Tanzania Charity", body: "The social impact arm of the ecosystem. It gives back to communities, so that tourism contributes to real and measurable impact.", points: ["Education support and school initiatives", "Women empowerment programmes", "Community outreach and development"], image: P + "children.jpg", href: "https://zaratanzaniacharity.org/" },
      ] }),
      b("counters", { kicker: "Impact & achievements", title: "Estimated cumulative impact over 40 years.", note: "Figures are company estimates from the Mama Zara Profile 2026.", groups: [
        { title: "Guests", items: [{ value: "500,000+", label: "International guests served" }, { value: "120,000+", label: "Kilimanjaro climbers" }, { value: "350,000+", label: "Safari guests hosted" }] },
        { title: "Employment impact", items: [{ value: "1,500+", label: "Direct employees" }, { value: "3,000+", label: "Guides & support staff" }, { value: "10,000+", label: "Local families supported" }] },
        { title: "Hospitality impact", items: [{ value: "10+", label: "Lodges & camps" }, { value: "500+", label: "Rooms & safari tents" }, { value: "100+", label: "Countries reached" }] },
        { title: "Community impact", items: [{ value: "50+", label: "Schools supported" }, { value: "25,000+", label: "Children assisted" }, { value: "100,000+", label: "Trees planted" }, { value: "100+", label: "Community projects completed" }] },
      ] }),
      b("quote", { text: person.quote.text, by: person.quote.by, tone: "dark" }),
      b("milestones", { kicker: "40 years of growth", title: "From one desk to an ecosystem.", image: P + "wildebeest.jpg", items: [
        { year: "1986", title: "Founded" }, { year: "1990", title: "First Kilimanjaro expedition" }, { year: "1995", title: "Zara Tanzania Wild Camps launched" },
        { year: "2000", title: "Expansion to Serengeti" }, { year: "2009", title: "Charity established" }, { year: "2020", title: "500,000 guests milestone" }, { year: "2026", title: "40 years of excellence" },
      ] }),
      b("gallery", { images: [P + "award-ceremony.jpg", P + "trophy.jpg", P + "tents.jpg", P + "award-celebration.jpg", P + "children.jpg", P + "wildebeest.jpg"], caption: "Honours, camps and communities." }),
      b("accordion", { kicker: "Partnership opportunities", title: "Ways to build with her.", items: [
        { title: "Investment partnerships", text: "Equity participation, joint ventures, and co-development of new tourism and hospitality assets across Tanzania." },
        { title: "Tourism boards & travel agencies", text: "Strategic alliances for destination marketing, package development, and international distribution networks." },
        { title: "Development partners", text: "CSR collaborations, sustainability projects, and community development initiatives with measurable social impact." },
        { title: "Media & marketing partners", text: "Storytelling partnerships, brand amplification, content creation, and global media exposure opportunities." },
        { title: "Conservation & environmental", text: "Wildlife conservation programmes, reforestation initiatives, and sustainable tourism certification partnerships." },
      ] }),
      b("list", { kicker: "Why partner with her", title: "Four decades of trust, built to scale.", items: [
        "Proven 40+ year track record with over 500,000 international guests served across 100+ countries.",
        "Fully integrated ecosystem covering tour operations, hospitality, and community development under one leadership.",
        "Deep local expertise with bilingual management and 1,500+ direct employees rooted in Tanzanian communities.",
        "Significant social and environmental impact aligned with global ESG goals and sustainable development.",
        "Access to exclusive, high-end African tourism assets across Serengeti, Ngorongoro, and Kilimanjaro.",
        "Strong brand recognition and trusted reputation built over four decades of consistent service excellence.",
        "Scalable growth model with proven expansion from single operation to multi-entity ecosystem.",
      ] }),
      b("cta", { kicker: "Partner with her", title: "Start a conversation about partnership, press or speaking.", buttonLabel: "Get in touch", buttonHref: "/contact" }),
    ],
  },
  {
    slug: "impact", title: "Impact",
    description: "Opportunity, women, education and the land: what Zainab Ansell’s career has changed for people in Tanzania.",
    blocks: [
      b("cards", { kicker: "Impact", title: "What a career looks like when it is built around people.", linkHref: "", linkLabel: "", items: cardItems }),
      b("quoteGrid", { kicker: "In her words", title: "Three things she says often.", items: voice.map((v) => ({ text: v.text, context: v.ctx })) }),
    ],
  },
  {
    slug: "story", title: "Story",
    description: "How Zainab Ansell left a ticketing desk at Air Tanzania in 1986 and became one of East Africa’s tourism pioneers.",
    blocks: [
      b("heading", { kicker: "The Story", title: "She left the security of a job to build something that did not exist.", linkHref: "", linkLabel: "" }),
      b("richText", { width: "narrow", html: `<p>Before 1986, ${person.name} worked as a reservation and ticketing agent at Air Tanzania. Then she saw what Tanzania’s tourism could become, and left to start her own travel agency.</p><p>Four decades on, she is known as Mama Zara: a tourism and hospitality leader, a mentor, and one of the most respected women in African tourism.</p><p><a href="/profile">Read her full profile</a> · <a href="/recognition">Honours</a></p>` }),
      b("timeline", { kicker: "Timeline", title: "Forty years, in moments." }),
      b("quote", { text: "When you have a dream, follow it. Don’t give up.", by: "Zainab Ansell", tone: "dark" }),
    ],
  },
  {
    slug: "recognition", title: "Recognition",
    description: "Awards and honours received by Zainab Ansell, with the story behind each, plus her board and leadership roles.",
    blocks: [
      b("awards", { kicker: "Recognition", title: "Honoured at home and across Africa.", limit: 0, linkHref: "", linkLabel: "" }),
      b("list", { kicker: "Leadership", title: "Leadership beyond her own work.", items: roles }),
    ],
  },
  {
    slug: "notes", title: "News & Stories",
    description: "Stories, profiles and award announcements about Zainab Ansell, from her blog.",
    blocks: [b("storyGrid", { kicker: "News & Stories", title: "Stories about her, as they are published." })],
  },
  {
    slug: "contact", title: "Contact",
    description: "Press, speaking and partnership enquiries for Zainab Ansell, with a short bio and key facts.",
    blocks: [
      b("contactForm", { kicker: "Contact", title: "Press, speaking and partnership enquiries.", intro: "" }),
      b("pressKit", { kicker: "Press kit", title: "Everything you need to write about her." }),
    ],
  },
];

export const defaultSettings = {
  name: person.name, alias: person.alias, since: person.since, location: person.location,
  email: person.email, phone: person.phone, phoneHref: person.phoneHref,
  bioShort: bio.short, bioFacts: bio.facts,
};
