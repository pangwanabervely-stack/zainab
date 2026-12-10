// All copy lives here so her team can edit it without touching components.
// Every fact is taken from her CV, her website, or her own blog (zainabansell.blogspot.com).
// Where a fact comes from a post, `source` links to it. Add new entries only with a source.

export const BLOG = "https://zainabansell.blogspot.com";

export const person = {
  name: "Zainab Ansell",
  alias: "Mama Zara",
  since: 1986,
  location: "Tanzania",
  email: "press@zainabansell.com",
  phone: "+255 784 451 000",
  phoneHref: "tel:+255784451000",
  quote: {
    text: "Tourism should create unforgettable experiences while generating long-term positive impact for communities and future generations.",
    by: "Zainab Ansell",
  },
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/profile", label: "Profile" },
  { href: "/impact", label: "Impact" },
  { href: "/story", label: "Story" },
  { href: "/recognition", label: "Recognition" },
  { href: "/notes", label: "News & Stories" },
  { href: "/contact", label: "Contact" },
];

export const social = [
  { label: "LinkedIn", href: "https://tz.linkedin.com/in/zainab-ansell-19634b83" },
  { label: "Instagram", href: "https://www.instagram.com/zainabansell/" },
  { label: "X", href: "https://x.com/zainabansell" },
  { label: "Facebook", href: "https://web.facebook.com/people/ZainabAnsell/61579720120428/" },
  { label: "YouTube", href: "https://www.youtube.com/@mamazara255" },
  { label: "Blog", href: BLOG },
];

export type Award = {
  year: number;
  title: string;
  by: string;
  place?: string;
  note: string;
  source: string;
};

// Newest first. Each entry is documented in a post on her blog.
export const awards: Award[] = [
  {
    year: 2026,
    title: "Certificate of Honor",
    by: "100 Africa Most Influential Persons Awards 2026",
    place: "Kigali, Rwanda · 25 September 2026",
    note: "For her leadership, influence and long contribution to Africa’s development through tourism, entrepreneurship and community empowerment.",
    source: `${BLOG}/2026/09/zainab-ansell-honoured-at-100-africa.html`,
  },
  {
    year: 2026,
    title: "Tourism Legend Award 2025–2026",
    by: "Malkia wa Arusha Awards 2026",
    place: "Arusha, Tanzania · July 2026",
    note: "For four decades of contribution to Tanzania’s tourism industry, conservation, community development and women’s empowerment.",
    source: `${BLOG}/2026/07/zainab-ansell-honoured-with-tourism.html`,
  },
  {
    year: 2025,
    title: "Tourism & Travel Excellence Award 2025",
    by: "East Africa Business & Women Awards",
    note: "For outstanding contribution to the tourism and travel sector, sustainable tourism and community empowerment.",
    source: `${BLOG}/2025/12/zainab-ansell-honored-with-2025-east.html`,
  },
  {
    year: 2025,
    title: "Women Champion for East African Trade",
    by: "25th East African Community MSMEs Trade Fair",
    place: "Nairobi, Kenya",
    note: "For leadership in tourism, regional trade and sustainable development across East Africa.",
    source: `${BLOG}/2025/11/zainab-ansell-named-women-champion-for.html`,
  },
  {
    year: 2025,
    title: "Global Humanitarian & Tourism Leadership Award",
    by: "Canada Legacy",
    note: "For decades of dedication to sustainable tourism, community empowerment and leadership.",
    source: `${BLOG}/2025/09/zainab-ansell-honored-with-global.html`,
  },
  {
    year: 2025,
    title: "Top Women Excellence Award",
    by: "Tanzania Women Chamber of Commerce",
    note: "For business achievement, transformative leadership and contribution to Tanzania’s economic and social development.",
    source: `${BLOG}/2025/03/zainab-ansell-winner-of-top-women.html`,
  },
  {
    year: 2025,
    title: "Women in Business Award for Excellence in Tourism",
    by: "Women Management in Africa",
    note: "For leadership, entrepreneurial spirit and dedication to sustainable tourism development.",
    source: `${BLOG}/2025/01/zainab-ansell-awarded-prestigious-women.html`,
  },
  {
    year: 2024,
    title: "No. 3, Large Taxpayer Category, Kilimanjaro Region",
    by: "Tanzania Revenue Authority",
    note: "Recognised on Taxpayers’ Appreciation Day for tax compliance in the 2023/24 financial year.",
    source: `${BLOG}/2025/04/a-trailblazer-in-tourism-and.html`,
  },
];

export const stats = [
  { value: String(person.since), label: "Building in Tanzania since" },
  { value: "3,000+", label: "guides and staff (company estimate)" },
  { value: "20+", label: "honours and awards" },
  { value: "3", label: "board roles" },
];

export type Moment = { when: string; title: string; body: string; source?: string };

export const timeline: Moment[] = [
  {
    when: "1980s",
    title: "A ticketing desk at Air Tanzania",
    body: "She works as a reservation and ticketing agent at the then Air Tanzania Corporation, learning how travel really works.",
    source: `${BLOG}/2026/06/zainab-ansell-and-40-years-of-zara.html`,
  },
  {
    when: "1986",
    title: "She leaves a secure job to start her own",
    body: "She founds Zara International Travel Agency, later Zara Tanzania Adventures, in an industry that was young and largely led by men. Licences, accreditation and doubt all stood in the way. “It was a test of endurance,” she says.",
    source: `${BLOG}/2026/04/kilimanjaros-quiet-trailblazer-how.html`,
  },
  {
    when: "1995",
    title: "Hospitality, built to give back",
    body: "She establishes Zara Tanzania Wild Camps, eco-conscious accommodation designed to create jobs for the communities around it.",
    source: `${BLOG}/2026/06/zainab-ansell-and-40-years-of-zara.html`,
  },
  {
    when: "2009",
    title: "Giving back, formally",
    body: "She founds Zara Tanzania Charity to support Maasai communities near the Ngorongoro Conservation Area, with education and women’s empowerment at its core.",
    source: `${BLOG}/2026/04/kilimanjaros-quiet-trailblazer-how.html`,
  },
  {
    when: "2025",
    title: "A year of recognition",
    body: "Five honours in a single year, from the Tanzania Women Chamber of Commerce to the East African Community trade fair in Nairobi.",
  },
  {
    when: "2026",
    title: "Forty years",
    body: "Named a Tourism Legend in Arusha and honoured among Africa’s most influential persons in Kigali, as the company she started in 1986 turns forty.",
    source: `${BLOG}/2026/07/zainab-ansell-honoured-with-tourism.html`,
  },
];

export type Chapter = { slug: string; kicker: string; title: string; body: string; source?: string };

// Photos: drop a file in /public/images named chapter-<slug>.jpg
export const chapters: Chapter[] = [
  {
    slug: "opportunity",
    kicker: "Opportunity",
    title: "She left a secure job to build jobs for others",
    body: "In 1986 she left a ticketing desk at Air Tanzania and started a travel agency. It grew into one of Tanzania’s best-known tourism brands and a source of employment across the region.",
    source: `${BLOG}/2026/06/zainab-ansell-and-40-years-of-zara.html`,
  },
  {
    slug: "women",
    kicker: "Women",
    title: "A path through a male-dominated industry",
    body: "She built her career where few women led, and has made mentorship and empowerment part of it. In 2025 the Tanzania Women Chamber of Commerce gave her its Top Women Excellence Award.",
    source: `${BLOG}/2025/03/zainab-ansell-winner-of-top-women.html`,
  },
  {
    slug: "education",
    kicker: "Education",
    title: "Strengthening a future, not changing a culture",
    body: "In 2009 she began supporting Maasai communities near Ngorongoro, with education at the centre. “We are not destroying your culture,” she says. “We are strengthening your future.”",
    source: `${BLOG}/2023/01/a-new-mini-van-for-ngorongoro-maasai.html`,
  },
  {
    slug: "land",
    kicker: "The land",
    title: "Sustainability as a responsibility, not a slogan",
    body: "On Earth Day 2026 she planted trees alongside her team, not from a boardroom but on the ground. Responsible travel has shaped her work from the start.",
    source: `${BLOG}/2026/05/earth-day-in-action-how-ms-zainab.html`,
  },
];

export const voice = [
  { text: "When you have a dream, follow it. Don’t give up.", ctx: "On her guiding principle" },
  { text: "It’s not only business. It’s about helping the community.", ctx: "On what tourism is for" },
  { text: "It was a test of endurance.", ctx: "On starting in 1986" },
];

export const tags = [
  "Sustainable tourism",
  "Women empowerment",
  "Hospitality investment",
  "Mentorship",
  "International partnerships",
];

export const roles = [
  "Board Member, Global Sustainable Tourism Council (GSTC), September 2026 to September 2029",
  "Chairperson, Board of Trustees, Association of Women in Tourism Tanzania (AWOTTA), since January 2022",
  "Board Member, Tourism Academy Advisory Board",
  "Former Board Member, Ngorongoro Board (three years)",
  "Tourism industry mentor and public speaker",
];

export const bio = {
  short:
    "Zainab Ansell, known as Mama Zara, is one of East Africa’s pioneering tourism and hospitality leaders. In 1986 she left a ticketing job at Air Tanzania to found a travel agency that became Zara Tanzania Adventures. Over four decades she has built a respected tourism ecosystem and championed women’s empowerment, education and responsible travel across Tanzania.",
  facts: [
    "Based in Tanzania. Languages: English and Swahili.",
    "Founded Zara Tanzania Adventures (1986), Zara Tanzania Wild Camps (1995) and Zara Tanzania Charity (2009).",
    "Tourism Legend Award 2025–2026 and Certificate of Honor, 100 Africa Most Influential Persons 2026.",
    "Board Member, Global Sustainable Tourism Council (September 2026 to September 2029); Chairperson, Board of Trustees, Association of Women in Tourism Tanzania (AWOTTA), since January 2022; Board Member, Tourism Academy Advisory Board; former Board Member, Ngorongoro Board (three years); tourism mentor and public speaker.",
  ],
};
