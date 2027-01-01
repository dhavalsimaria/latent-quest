# Latent Quest

Visual lessons on applied-AI architecture: RAG, multi-agent systems and golden datasets.
A static site with no backend, accounts, analytics or third-party requests. Progress stays in
the browser. `BRIEF.md` is the source of truth for what it should be.

## Local development

Needs Node 22.12 or later.

```bash
npm ci
npm run dev
```

`npm run dev` is for editing. To check behaviour and headers, build and serve the output:

```bash
npm run build
npm run preview
```

The preview is plain http on 127.0.0.1, so it serves the security policy without
`upgrade-insecure-requests`: Safari would otherwise request styles and scripts over https. The
built files and deploy configs keep the directive.

## Scripts

| Script | What it does |
|---|---|
| `build` | Static build into `dist/`, CSP check, CycloneDX SBOM |
| `lint`, `format` | ESLint and Prettier |
| `typecheck` | `astro check` and `tsc` |
| `test` | Vitest unit and security tests |
| `e2e` | Playwright journeys, axe, layout and zero-request tests (build first) |
| `content:check` | Module counts and the content rules |
| `slop:check` | Banned words, gradients, emoji, off-token colours |
| `security:check` | Security lint, audit, licences, secrets, headers, injection sinks |
| `screenshots` | Captures every page type into `docs/screenshots/` (build first) |

For Playwright on a new machine, run `npx playwright install chromium` once.

After changing an island script or inline style, the CSP hashes change. Refresh the header files,
then review the diff:

```bash
node scripts/csp.mjs --write
```

## Authoring

### Add a module

1. Create `src/content/modules/<topic>/NN-slug.mdx`. The frontmatter shape is in
   `src/content/schema.ts`; copy a neighbouring module.
2. Keep the body in this order: `<Problem>`, `<MentalModel>`, `<DiagramBlock id="…">`,
   `<Formulae />` (required for golden datasets), `<TradeOffs>`, `<FailureModes>`,
   `<InterviewQA />`, `<Checkpoint />`.
3. Write the full form of an abbreviation at first use.
4. Put fast-changing claims in `volatileFacts` with an `asOf` month.
   Write each interview answer in 150 to 220 words, about 60 to 90 seconds spoken.
5. Run `npm run content:check` and `npm run slop:check`.

Progress is stored against module order, diagram id and quiz id. Renumbering or renaming any of
these drops the matching progress for existing learners.

### Add a diagram

Add a `flow(...)` call to a file in `src/diagrams/specs/`. The helper in `src/diagrams/dsl.ts`
takes nodes on a grid, edges as `from>to|label` and walkthrough steps. List the id in the
module's `diagrams` and place `<DiagramBlock id="…">` in its body.

### Add a widget

1. Put the calculation in `src/lib/formulae/` with a test in `tests/unit/`.
2. Add the React component in `src/diagrams/widgets/`. Call `onInput` and `onPreset`, which
   drive the "explored" XP. No `style` attributes and no HTML sinks.
3. Register it in `src/diagrams/widgets/index.ts`.

### Add a topic

A topic is part of the progress model, so it touches code:

1. `TOPIC_IDS` in `src/lib/progress/types.ts`, and the topic enum in `src/content/schema.ts`.
2. `src/config/topics.ts` (title, blurb, sheet letter) and `src/config/drills.ts`.
3. The key prefix in `moduleKey` (`src/lib/catalogue.ts`).
4. Expected counts in `scripts/content-check.ts`, and any topic badges in
   `src/lib/progress/`.

## Deployment

Nothing is deployed yet. Both hosts serve `dist/` with the security headers in this repository.

- **Cloudflare Pages**: build command `npm run build`, output `dist`. `public/_headers` is
  copied into the output.
- **Vercel**: `vercel.json` sets the install command, build command, output and headers.

Before the first deploy: set the real domain in `src/config/site.ts`, replace the placeholder
contact in `public/.well-known/security.txt` and `SECURITY.md`, and check the headers on the
live site.

## Rename the app

Edit `src/config/site.ts` (name, slug, domain, URL, tagline, colours). Then update by hand the
files that cannot import it: `package.json` (`name`), `public/.well-known/security.txt` and
`SECURITY.md`.

## More

- `REPORT.md`: what was built, test results, known gaps.
- `SECURITY.md`, `docs/security/`: reporting, threat model, what a backend would need.
- `docs/design-review.md`: screenshot review log.
