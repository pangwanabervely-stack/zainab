// Single source of truth for every block type. Client-safe (no server imports):
// the editor builds its forms from this, the server sanitises and renders from it.

export type FieldType = "text" | "textarea" | "html" | "media" | "media-multi" | "select" | "number" | "bool" | "url" | "list" | "strings";

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  help?: string;
  max?: number;
  options?: { value: string; label: string }[];
  fields?: Field[]; // for "list": the fields of each item
  itemLabel?: string; // for "list": noun for the add button
};

export type BlockSpec = {
  type: string;
  label: string;
  icon: string;
  description: string;
  group: "Sections" | "Content" | "Data" | "Layout";
  fields: Field[];
  defaults: () => Record<string, unknown>;
};

const t = (key: string, label: string, extra: Partial<Field> = {}): Field => ({ key, label, type: "text", ...extra });
const ta = (key: string, label: string, extra: Partial<Field> = {}): Field => ({ key, label, type: "textarea", ...extra });
const url = (key: string, label: string, extra: Partial<Field> = {}): Field => ({ key, label, type: "url", ...extra });
const imageFraming: Field = {
  key: "imagePosition", label: "Photo framing", type: "select",
  options: [
    { value: "50% 0%", label: "Top" },
    { value: "50% 25%", label: "Upper" },
    { value: "50% 40%", label: "Center" },
    { value: "50% 65%", label: "Lower" },
    { value: "50% 100%", label: "Bottom" },
  ],
};

export const BLOCKS: BlockSpec[] = [
  {
    type: "hero", label: "Hero", icon: "◩", group: "Sections",
    description: "Big opening section with headline, text, buttons and a photo.",
    fields: [
      t("eyebrow", "Small label above title"),
      t("title", "Headline", { max: 160, help: "Put *stars* around a word to make it italic gold." }),
      ta("text", "Intro text", { max: 600 }),
      t("primaryLabel", "Main button label"), url("primaryHref", "Main button link"),
      t("secondaryLabel", "Second button label"), url("secondaryHref", "Second button link"),
      { key: "image", label: "Photo", type: "media", help: "Leave empty to use the newest story photo from the blog." },
      t("statValue", "Staff figure in the small tile (e.g. 1,500+)"),
    ],
    defaults: () => ({ eyebrow: "Tanzania", title: "A headline that says it all.", text: "", primaryLabel: "", primaryHref: "", secondaryLabel: "", secondaryHref: "", image: null, statValue: "1,500+" }),
  },
  {
    type: "stats", label: "Key numbers", icon: "①", group: "Sections",
    description: "A row of big numbers with captions.",
    fields: [{ key: "items", label: "Numbers", type: "list", itemLabel: "number", fields: [t("value", "Value", { max: 12 }), t("label", "Caption", { max: 60 })] }],
    defaults: () => ({ items: [{ value: "40", label: "years of leadership" }] }),
  },
  {
    type: "heading", label: "Section heading", icon: "H", group: "Content",
    description: "A label and a headline that opens a section.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 140 }), url("linkHref", "Link (optional)"), t("linkLabel", "Link text")],
    defaults: () => ({ kicker: "", title: "New section", linkHref: "", linkLabel: "" }),
  },
  {
    type: "richText", label: "Text", icon: "¶", group: "Content",
    description: "Formatted text: headings, lists, links, quotes.",
    fields: [{ key: "html", label: "Text", type: "html" }, { key: "width", label: "Width", type: "select", options: [{ value: "narrow", label: "Narrow (reading)" }, { value: "wide", label: "Wide" }] }],
    defaults: () => ({ html: "<p>Write something…</p>", width: "narrow" }),
  },
  {
    type: "image", label: "Image", icon: "▣", group: "Content",
    description: "One photo with an optional caption.",
    fields: [{ key: "image", label: "Photo", type: "media" }, t("caption", "Caption"), { key: "ratio", label: "Shape", type: "select", options: [{ value: "wide", label: "Wide (16:9)" }, { value: "classic", label: "Classic (3:2)" }, { value: "square", label: "Square" }, { value: "tall", label: "Tall (3:4)" }] }],
    defaults: () => ({ image: null, caption: "", ratio: "wide" }),
  },
  {
    type: "gallery", label: "Gallery", icon: "▦", group: "Content",
    description: "A grid of photos.",
    fields: [{ key: "images", label: "Photos", type: "media-multi" }, { key: "alts", label: "Alternative text (same order as photos)", type: "strings" }, t("caption", "Caption")],
    defaults: () => ({ images: [], caption: "" }),
  },
  {
    type: "quote", label: "Big quote", icon: "❝", group: "Content",
    description: "A full-width pull quote.",
    fields: [ta("text", "Quote", { max: 400 }), t("by", "Said by"), { key: "tone", label: "Colour", type: "select", options: [{ value: "teal", label: "Teal" }, { value: "dark", label: "Dark" }] }],
    defaults: () => ({ text: "A quote worth remembering.", by: "Zainab Ansell", tone: "teal" }),
  },
  {
    type: "quoteGrid", label: "Quotes in a row", icon: "❞", group: "Content",
    description: "Three short sayings side by side.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), { key: "items", label: "Sayings", type: "list", itemLabel: "saying", fields: [ta("text", "Quote", { max: 200 }), t("context", "Context")] }],
    defaults: () => ({ kicker: "In her words", title: "", items: [{ text: "", context: "" }] }),
  },
  {
    type: "cards", label: "Feature cards", icon: "▤", group: "Sections",
    description: "Photo cards. The first one is shown large.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), url("linkHref", "Link (optional)"), t("linkLabel", "Link text"),
      { key: "items", label: "Cards", type: "list", itemLabel: "card", fields: [t("kicker", "Label"), t("title", "Title", { max: 120 }), ta("body", "Text", { max: 500 }), { key: "image", label: "Photo", type: "media" }, imageFraming, url("source", "Source link")] }],
    defaults: () => ({ kicker: "", title: "", linkHref: "", linkLabel: "", items: [{ kicker: "", title: "New card", body: "", image: null, source: "" }] }),
  },
  {
    type: "topics", label: "Photo tiles", icon: "▥", group: "Sections",
    description: "Tall photo tiles that link to other pages.",
    fields: [t("title", "Heading"), { key: "items", label: "Tiles", type: "list", itemLabel: "tile", fields: [t("label", "Title"), t("sub", "Caption"), url("href", "Link"), { key: "image", label: "Photo", type: "media" }, t("keyword", "Or auto-pick a blog photo containing", { help: "Used only when no photo is chosen." })] }],
    defaults: () => ({ title: "Explore", items: [{ label: "Story", sub: "", href: "/story", image: null, keyword: "" }] }),
  },
  {
    type: "showcase", label: "Cinematic photo", icon: "◐", group: "Sections",
    description: "Full-width photo with a title card. Slow parallax on scroll.",
    fields: [t("eyebrow", "Small label"), t("title", "Headline", { max: 140 }), ta("text", "Text", { max: 500 }), { key: "image", label: "Photo", type: "media" },
      { key: "align", label: "Text position", type: "select", options: [{ value: "left", label: "Left" }, { value: "right", label: "Right" }, { value: "center", label: "Centre" }] }],
    defaults: () => ({ eyebrow: "", title: "A headline", text: "", image: null, align: "left" }),
  },
  {
    type: "split", label: "Portrait + story", icon: "◧", group: "Sections",
    description: "A framed photo beside a long-form text. The photo stays in view as you read.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 160 }), { key: "html", label: "Text", type: "html" }, { key: "image", label: "Photo", type: "media" }, t("caption", "Photo caption"),
      { key: "side", label: "Photo side", type: "select", options: [{ value: "left", label: "Left" }, { value: "right", label: "Right" }] }],
    defaults: () => ({ kicker: "", title: "", html: "<p>Write something…</p>", image: null, caption: "", side: "left" }),
  },
  {
    type: "pillars", label: "Ecosystem pillars", icon: "⬡", group: "Sections",
    description: "Three or more connected organisations or ideas, each with a photo and key points.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 160 }), ta("intro", "Intro", { max: 600 }), t("loop", "Cycle line", { help: "One line shown under the pillars, e.g. how they feed each other." }),
      { key: "items", label: "Pillars", type: "list", itemLabel: "pillar", fields: [t("kicker", "Role"), t("title", "Name", { max: 80 }), ta("body", "Text", { max: 400 }), { key: "points", label: "Key points", type: "strings" }, { key: "image", label: "Photo", type: "media" }, imageFraming, url("href", "Official website")] }],
    defaults: () => ({ kicker: "", title: "", intro: "", loop: "", items: [{ kicker: "", title: "New pillar", body: "", points: [], image: null, href: "" }] }),
  },
  {
    type: "counters", label: "Impact numbers", icon: "∑", group: "Sections",
    description: "Groups of big numbers that count up as they scroll into view.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 160 }), t("note", "Footnote"),
      { key: "groups", label: "Groups", type: "list", itemLabel: "group", fields: [t("title", "Group name"), { key: "items", label: "Numbers", type: "list", itemLabel: "number", fields: [t("value", "Value", { max: 14, help: "e.g. 500,000+" }), t("label", "Caption", { max: 60 })] }] }],
    defaults: () => ({ kicker: "Impact", title: "", note: "", groups: [{ title: "", items: [{ value: "100+", label: "Example" }] }] }),
  },
  {
    type: "milestones", label: "Milestones", icon: "◉", group: "Sections",
    description: "A glowing vertical timeline on a dark background.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 120 }), { key: "image", label: "Background photo (optional)", type: "media" },
      { key: "items", label: "Milestones", type: "list", itemLabel: "milestone", fields: [t("year", "Year", { max: 12 }), t("title", "What happened", { max: 100 })] }],
    defaults: () => ({ kicker: "", title: "40 years of growth", image: null, items: [{ year: "1986", title: "Founded" }] }),
  },
  {
    type: "accordion", label: "Expandable list", icon: "⌄", group: "Content",
    description: "Headings that open to reveal text.",
    fields: [t("kicker", "Small label"), t("title", "Heading", { max: 140 }), ta("intro", "Intro", { max: 400 }),
      { key: "items", label: "Items", type: "list", itemLabel: "item", fields: [t("title", "Title", { max: 100 }), ta("text", "Text", { max: 600 })] }],
    defaults: () => ({ kicker: "", title: "", intro: "", items: [{ title: "Item", text: "" }] }),
  },
  {
    type: "awards", label: "Awards list", icon: "★", group: "Data",
    description: "Her honours, from the Awards list.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), { key: "limit", label: "How many to show (0 = all)", type: "number" }, url("linkHref", "Link (optional)"), t("linkLabel", "Link text")],
    defaults: () => ({ kicker: "Recognition", title: "Honoured at home and across Africa.", limit: 0, linkHref: "", linkLabel: "" }),
  },
  {
    type: "timeline", label: "Timeline", icon: "⏱", group: "Data",
    description: "Moments in her life, from the Timeline list.",
    fields: [t("kicker", "Small label"), t("title", "Heading")],
    defaults: () => ({ kicker: "Timeline", title: "Forty years, in moments." }),
  },
  {
    type: "latestStories", label: "Latest stories", icon: "☰", group: "Data",
    description: "Newest stories from her blog: one large, others beside it.",
    fields: [t("title", "Heading"), { key: "skip", label: "Skip the newest N stories", type: "number", help: "Use 1 when the hero already features the newest." }, { key: "count", label: "How many to show", type: "number" }],
    defaults: () => ({ title: "Latest", skip: 0, count: 4 }),
  },
  {
    type: "storyGrid", label: "All stories", icon: "▦", group: "Data",
    description: "Every story from her blog as a grid.",
    fields: [t("kicker", "Small label"), t("title", "Heading")],
    defaults: () => ({ kicker: "News & Stories", title: "Stories about her, as they are published." }),
  },
  {
    type: "list", label: "Simple list", icon: "≣", group: "Content",
    description: "A tidy two-column list of lines.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), { key: "items", label: "Lines", type: "strings" }],
    defaults: () => ({ kicker: "", title: "", items: [""] }),
  },
  {
    type: "video", label: "Video", icon: "▶", group: "Content",
    description: "A YouTube video.",
    fields: [url("url", "YouTube link"), t("caption", "Caption")],
    defaults: () => ({ url: "", caption: "" }),
  },
  {
    type: "cta", label: "Call to action", icon: "→", group: "Sections",
    description: "A heading with one or two buttons.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), t("buttonLabel", "Button text"), url("buttonHref", "Button link"), t("secondaryLabel", "Second button text"), url("secondaryHref", "Second button link")],
    defaults: () => ({ kicker: "Contact", title: "Press, speaking and partnership enquiries.", buttonLabel: "Get in touch", buttonHref: "/contact", secondaryLabel: "", secondaryHref: "" }),
  },
  {
    type: "contactForm", label: "Contact form", icon: "✉", group: "Sections",
    description: "Messages are emailed to her.",
    fields: [t("kicker", "Small label"), t("title", "Heading"), t("intro", "Intro text")],
    defaults: () => ({ kicker: "Contact", title: "Press, speaking and partnership enquiries.", intro: "" }),
  },
  {
    type: "pressKit", label: "Press kit", icon: "⬇", group: "Sections",
    description: "Short bio and key facts from Settings, with links to her profile and story.",
    fields: [t("kicker", "Small label"), t("title", "Heading")],
    defaults: () => ({ kicker: "Press kit", title: "Everything you need to write about her." }),
  },
  {
    type: "divider", label: "Space", icon: "—", group: "Layout",
    description: "Empty space or a thin line between sections.",
    fields: [{ key: "style", label: "Style", type: "select", options: [{ value: "space", label: "Space" }, { value: "line", label: "Line" }] }],
    defaults: () => ({ style: "space" }),
  },
];

export const BLOCK_MAP = Object.fromEntries(BLOCKS.map((b) => [b.type, b])) as Record<string, BlockSpec>;

export function blockSummary(type: string, data: Record<string, unknown>): string {
  const spec = BLOCK_MAP[type];
  if (!spec) return "";
  for (const k of ["title", "text", "label", "caption", "html", "url"]) {
    const v = data[k];
    if (typeof v === "string" && v.trim()) return v.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
  }
  return spec.description;
}
