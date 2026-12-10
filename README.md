# Zainab Ansell — website

Next.js 16 (App Router, Cache Components), React 19, TypeScript. **No database.**

- **Stories** come live from her Blogspot feed (`src/lib/blog.ts`), cached hourly, rendered as on-site article pages.
- **Everything else** (pages, awards, timeline, settings) is JSON in `/content`, edited in the browser with **Keystatic** at `/keystatic`, or by hand.
- **Contact form** emails her via Resend.

## Run it
```bash
npm install
npm run dev          # http://localhost:3000   editor: /keystatic (local mode, writes to /content)
npm run build && npm start
```

## Content
| What | Where | Edit in |
|---|---|---|
| Pages (Home, Profile, Impact, Story, Recognition, Notes, Contact + new ones) | `content/pages/*.json` | Keystatic → Pages (sections are blocks: hero, photo, ecosystem pillars, impact numbers, milestones…) |
| Awards / Timeline | `content/awards`, `content/moments` | Keystatic |
| Name, menu, social, press bio | `content/settings.json` | Keystatic → Site settings |
| Photos | `public/images/**` | Upload inside Keystatic (goes to `public/images/content`) |

New block type: describe it once in `src/blocks/spec.ts` (the Keystatic form is generated from it), render it in `src/blocks/render.tsx`.
`npm run content:seed` creates the *starting* content from `src/content/*`. After launch, `/content` (and `src/i18n/content`) is the source of truth: do not run it with `--force`, which would overwrite edited pages with the seed copy.

## Deploy on Vercel
1. Import the repo. Set env vars (see `.env.example`): `SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `REVALIDATE_SECRET`.
2. **Editor in production (optional):** create a GitHub App for Keystatic, set `NEXT_PUBLIC_GITHUB_REPO` (`owner/name`), `KEYSTATIC_GITHUB_CLIENT_ID/SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`. Edits are commits, so Vercel redeploys. Without these, `/keystatic` is closed in production.
3. New Blogspot post live immediately: `GET /api/revalidate?secret=…`. Otherwise it appears within the hour.

## Interaction layer
`src/app/lux.css` (hover/press/scroll motion, reduced-motion safe) and `src/components/Interactions.tsx` (haptic taps via Vibration API and iOS switch trick, cursor glow, magnetic buttons, tilt, scroll progress). Counters: `CountUp.tsx`.


## Languages

The site runs in English, Kiswahili, Français, العربية (right-to-left) and 中文 under `/en`, `/sw`, `/fr`, `/ar` and `/zh`.

- **Detection:** `src/proxy.ts` sends a visitor without a language prefix to the saved choice (cookie `NEXT_LOCALE`), otherwise the browser's `Accept-Language`, otherwise English. The header menu switches language and saves the choice.
- **Interface text** (buttons, labels, errors): `src/i18n/dict.ts`.
- **Page content:** English stays in `/content`. Translations live in `src/i18n/content/<locale>.json` as `"path": "text"` pairs; any string without a translation falls back to English. After editing English text, list the current keys with `node scripts/i18n-extract.mjs` and update the other languages.
- **Stories (Notes)** come from the blog and stay in English; translated pages show a short notice.
- **Adding a language:** add it to `LOCALES`/`LANGS` in `src/i18n/config.ts`, a dictionary in `dict.ts`, a content file in `src/i18n/content/` (plus its entry in `src/lib/content.ts`), and check right-to-left or font needs in `lux.css`.

## Translations: read before editing English text
Each `src/i18n/content/<locale>.json` entry **replaces** the English string at the same path. If you change English wording in `/content`, the other four languages keep showing the old translation until its key is updated too (run `node scripts/i18n-extract.mjs` to list the keys). Re-ordering list items (e.g. timeline entries) shifts the numeric part of the keys, so move the matching translation keys as well.
