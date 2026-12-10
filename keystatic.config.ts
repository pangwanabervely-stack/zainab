import { collection, config, fields, singleton } from "@keystatic/core";
import { BLOCKS, type Field } from "./src/blocks/spec";

const IMG = { directory: "public/images/content", publicPath: "/images/content/" };

// Build the Keystatic form for a block field from the single block spec (src/blocks/spec.ts).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toField(f: Field): any {
  switch (f.type) {
    case "text": return fields.text({ label: f.label, description: f.help, validation: f.max ? { length: { max: f.max } } : undefined });
    case "textarea": return fields.text({ label: f.label, description: f.help, multiline: true, validation: f.max ? { length: { max: f.max } } : undefined });
    case "html": return fields.text({ label: f.label, multiline: true, description: "Simple HTML: <p>, <h2>, <h3>, <strong>, <em>, <ul><li>, <blockquote>, <a href>." });
    case "url": return fields.text({ label: f.label, description: f.help ?? "Full link (https://…) or a page path (/story)." });
    case "media": return fields.image({ label: f.label, description: f.help, ...IMG });
    case "media-multi": return fields.array(fields.image({ label: "Photo", ...IMG }), { label: f.label, itemLabel: () => "Photo" });
    case "select": return fields.select({ label: f.label, options: f.options ?? [], defaultValue: f.options?.[0]?.value ?? "" });
    case "number": return fields.integer({ label: f.label, description: f.help, defaultValue: 0 });
    case "bool": return fields.checkbox({ label: f.label });
    case "strings": return fields.array(fields.text({ label: "Line" }), { label: f.label, itemLabel: (p) => p.value || "Line" });
    case "list": {
      const sub = Object.fromEntries((f.fields ?? []).map((x) => [x.key, toField(x)]));
      const firstText = (f.fields ?? []).find((x) => x.type === "text" || x.type === "textarea")?.key;
      return fields.array(fields.object(sub), {
        label: f.label,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        itemLabel: (p: any) => String(p.fields?.[firstText ?? ""]?.value ?? "").slice(0, 60) || `New ${f.itemLabel ?? "item"}`,
      });
    }
  }
}

const blockSchemas = Object.fromEntries(
  BLOCKS.map((b) => [b.type, { label: `${b.icon}  ${b.label}`, schema: fields.object(Object.fromEntries(b.fields.map((f) => [f.key, toField(f)]))) }]),
);

const repo = (process.env.NEXT_PUBLIC_GITHUB_REPO ?? "") as `${string}/${string}`;
const prod = process.env.NODE_ENV === "production" && repo.includes("/");

export default config({
  storage: prod ? { kind: "github", repo } : { kind: "local" },
  ui: { brand: { name: "Zainab Ansell" } },
  singletons: {
    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      format: "json",
      schema: {
        name: fields.text({ label: "Her name" }),
        alias: fields.text({ label: "Known as" }),
        since: fields.integer({ label: "Working since (year)" }),
        location: fields.text({ label: "Location" }),
        email: fields.text({ label: "Public email" }),
        phone: fields.text({ label: "Phone (display)" }),
        phoneHref: fields.text({ label: "Phone link", description: "e.g. tel:+255784451000" }),
        social: fields.array(fields.object({ label: fields.text({ label: "Name" }), href: fields.url({ label: "Link" }) }), { label: "Social links", itemLabel: (p) => p.fields.label.value }),
        nav: fields.array(fields.object({ label: fields.text({ label: "Label" }), href: fields.text({ label: "Link", description: "e.g. /story" }) }), { label: "Menu", itemLabel: (p) => p.fields.label.value }),
        bioShort: fields.text({ label: "Short bio (press kit)", multiline: true }),
        bioFacts: fields.array(fields.text({ label: "Fact" }), { label: "Key facts (press kit)", itemLabel: (p) => p.value }),
      },
    }),
  },
  collections: {
    pages: collection({
      label: "Pages",
      path: "content/pages/*",
      slugField: "title",
      format: "json",
      schema: {
        title: fields.slug({ name: { label: "Title" }, slug: { label: "Address", description: "“home” is the front page." } }),
        description: fields.text({ label: "Search / share description", multiline: true, validation: { length: { max: 200 } } }),
        blocks: fields.blocks(blockSchemas, { label: "Page sections" }),
      },
    }),
    awards: collection({
      label: "Awards",
      path: "content/awards/*",
      slugField: "title",
      format: "json",
      schema: {
        title: fields.slug({ name: { label: "Award" } }),
        year: fields.integer({ label: "Year", validation: { isRequired: true } }),
        by: fields.text({ label: "Awarded by" }),
        place: fields.text({ label: "Place and date" }),
        note: fields.text({ label: "Why", multiline: true }),
        source: fields.url({ label: "Source link", description: "Every honour should link to where it was announced." }),
        order: fields.integer({ label: "Order (0 = first)", defaultValue: 0 }),
      },
    }),
    moments: collection({
      label: "Timeline",
      path: "content/moments/*",
      slugField: "title",
      format: "json",
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        when: fields.text({ label: "When", description: "e.g. 1986 or Early years" }),
        body: fields.text({ label: "Text", multiline: true }),
        source: fields.url({ label: "Source link" }),
        order: fields.integer({ label: "Order (0 = first)", defaultValue: 0 }),
      },
    }),
  },
});
