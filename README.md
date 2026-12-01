# Plaintext Privacy

[plaintextprivacy.org](https://plaintextprivacy.org) is a platform focused on helping everyday people improve their digital privacy and security through easy to follow guides. The primary audience for this content is non-technical organizers, activists, lawyers, and anyone else who gives a shit about their data privacy.

The site is available in English and Spanish (`/es/...`). Spanish is being rolled out one page at a time, and a guide without a Spanish version displays the English one.

Each guide is a checklist of individual settings that are rated by real-world impact (Critical / High / Medium / Low), so readers can prioritize changes that apply to their situation (and will hopefully not get overwhelmed in the process).

---

## What's in this repo

The site is a React + TypeScript app. All guide content lives as plain JSON.

```
scripts/             ← build-time scripts
worker/              ← Cloudflare Worker that adds per-page meta tags to the HTML
src/
  components/        ← React components
  content/           ← text for the home, about, help, resources and SEO pages
                       (English in x.ts, Spanish in x.es.ts)
  data/
    guides/          ← guide content (English)
    guides-es/       ← Spanish guides, same file names as guides/
    index.json       ← the guide list shown on /guides (index.es.json is the Spanish copy)
    resources.json   ← the resources page (resources.es.json is the Spanish copy)
  lib/               ← helpers, including the locale and SEO logic
  pages/             ← top-level routes
  types/
    guide.ts         ← the schema every guide JSON file must follow
```

If you're here to fix a typo, correct an inaccurate setting path, add a source citation, or improve the wording of a guide, everything you need is under `src/data/guides/`. For a Spanish correction, edit the matching file under `src/data/guides-es/` (see [Translations](#translations)).

---

## Contributing

### 1. Fork and clone

```bash
git clone https://github.com/plaintextprivacy/plaintextprivacy.git
cd plaintextprivacy
```

### 2. Use the correct Node version

This project requires **Node 22+**. If you use `nvm`:

```bash
nvm install
nvm use
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create a branch

Never work directly on `main` - see [Branch policy](#branch-policy-important) below.

```bash
git checkout -b fix/android-screen-lock-typo
```

Use a short, descriptive branch name.

### 5. Make your changes

If you're editing a guide, open the relevant file under `src/data/guides/`. Each guide follows the schema defined in `src/types/guide.ts`. a guide is a list of sections, each containing checklist items with a `name`, `path` (the settings menu path), `why` (why it's important), `steps` (how to do it), and an optional `sources` list for citations.

Keep these conventions when editing guide content:

- **Add citations**. If you're adding or changing a factual claim, include a `sources` entry with a working url
- **Settings paths should be verbatim**. `path` and `steps` (like `` `Settings` → `Privacy` ``) should match the menu wording on the device or app being described
- **Risk ratings are deliberate**. A `critical` rating should mean the setting has serious consequences if skipped, not just that you personally think it's important

### 6. Preview your changes locally

```bash
npm run dev
```

Opens the site at `http://localhost:5173`. Navigate to the guide you edited to confirm it renders and reads the way you intended.

### 7. Test before opening a PR

Run these before pushing your branch. The same checks run automatically in CI, so catching issues locally first saves a round trip:

```bash
npm run test
npm run typecheck
npm run format
```

`npm run test` is the one most likely to catch a mistake in a guide edit as it checks that every item has the required fields, and that Spanish guides match their English originals. If it fails, the error message *should* point you to the exact file and field.

You do **not** need to run `npm run generate-pdfs` or `npm run generate-guide-metadata` locally. Both are build-time scripts that run automatically in CI on every merge to `main`. They require either a headless browser (Playwright) or full git history to work correctly, and aren't necessary to preview or validate a normal content edit.

### 8. Open a pull request

Push your branch and open a PR against `main` on GitHub:

```bash
git push origin fix/android-screen-lock-typo
```

Describe what you changed and why. If your change corrects a factual claim, link a source in the PR description even if you've added one to the guide itself. This helps reviewers verify quickly.

---

## Translations

Spanish pages live at `/es/...` and English stays at the unprefixed URL. The language is part of the url, so every Spanish page can be linked, bookmarked and indexed. Help with Spanish is very welcome, whether that's fixing a phrase or translating a whole guide.

***If you update an English guide, make sure to update its corresponding Spanish guide. If you need help with translation, state so in your PR so you can be helped.*** 

### Fixing or improving existing Spanish

- **Guides:** `src/data/guides-es/<slug>.json`
- **Site text** (menus, home, about, help, resources, search-result titles): the `*.es.ts` and `*.es.json` files next to their English versions in `src/content/` and `src/data/`

### Translating a new guide

1. Copy `src/data/guides/<slug>.json` to `src/data/guides-es/<slug>.json` and translate it. Keep the same structure, `id`s, `risk` values and source URLs; only the text changes.
2. Run `npm run test`. The Spanish guide tests check that every section and item matches the English file (same ids, same number of steps, same sources, same backtick names) and point to the exact field that doesn't.
3. That's all the wiring. The guide is picked up automatically for routing, the sitemap and the page's title and description. Until a Spanish file exists, `/es/guides/<slug>` shows the English guide and is marked `noindex` so it can't compete with the English page.

### Style conventions

- Informal "tú", and Latin American Spanish ("computadoras", not "ordenadores").
- **Leave button and menu names in English.** Anything in backticks (`` `Settings` → `Privacy` ``) and the `path` field show the on-screen wording of the English operating system or app, so they stay as they are. Add a Spanish gloss in the sentence around them if it helps.
- Keep brand names, product names and source titles as they are.
- If a technical term needs the English word to be searchable, give the Spanish term first and the English in parentheses, e.g. "llaves de acceso (passkeys)".

### Adding a Spanish page

Pages that have a Spanish twin are listed in `src/lib/spanishRoutes.ts`; add the route there and its `/es/...` twin in `src/App.tsx` together (a test fails if they get out of step). The page's search-result title and description go in `src/content/seoContent.es.ts`.

---

## How meta tags work

The app sets each page's title, description, canonical URL, `hreflang` links and Open Graph tags in the browser, but link-preview bots and some crawlers don't run JavaScript. So a small Cloudflare Worker (`worker/index.ts`) rewrites the `<head>` of the HTML it serves, using the same logic as the app (`getPageMeta` in `src/lib/seo.ts`).

If you add a new top-level page, add its route to `run_worker_first` in `wrangler.jsonc` so the Worker handles it.

---

## Branch policy

**Direct pushes to `main` are not permitted**. All changes must go through a pull request:

1. Create a branch
2. Open a PR against `main`
3. Wait for review and approval from an authorized maintainer (approval is required)
4. Once approved, the branch can be merged into `main`

`main` is protected at the repository level, so a direct push will be rejected. Every PR also runs automated checks (type checking, tests, and a production build) before it can be merged. Any CI failures will result in the PR being rejected until the errors are resolved.

---

## License

This repository uses two separate licenses:

- **Code** (everything except guide content) is licensed under [MIT](./LICENSE.txt). It's free to use, modify, and redistribute.
- **Guide content** (`src/data/guides/`, `src/data/guides-es/`, `src/data/index.json`, `src/data/resources.json`, their Spanish `*.es.json` copies, and similar) is licensed under [CC BY-NC-SA 4.0](./CONTENT-LICENSE.md). It's free to share and adapt with attribution, **but not for commercial use without prior written permission**. See [CONTENT-LICENSE.md](./CONTENT-LICENSE.md) for the full terms and how to request commercial use.

If you're contributing a PR that edits guide content, you're contributing it under those same content-license terms.

---

## Reporting a security issue

Please don't open a public issue for a security vulnerability. See [SECURITY.md](./SECURITY.md) for how to responsibly report vulnerabilities.

---

## Questions

If something in this README is unclear, or you're not sure whether a change you're considering is in scope for this project, open an issue or start a discussion before writing a large PR.