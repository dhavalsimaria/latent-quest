# Conventions for this repository

`BRIEF.md` is the source of truth. Its section 0 outranks everything: no generic-looking UI or
filler copy, and no security control traded for a feature (cut the feature and log it in
`REPORT.md`). Principles: `.specify/memory/constitution.md`. Specs: `specs/`.

## Before calling work done

`npm run build`, `lint`, `typecheck`, `test`, `npx playwright test`, `security:check`,
`slop:check`, `content:check`. All must exit 0.

## Rules

- No backend, accounts, analytics or third-party requests.
- No `innerHTML`, `set:html`, `dangerouslySetInnerHTML`, `eval` or string-built code.
- No `style` attributes in server-rendered markup; the CSP forbids them.
- Imports and `localStorage` go through `src/lib/safe/`. Store events only; derive totals.
- Test pure logic and security behaviour before writing it.
- Exact dependency versions; justify each new one in the feature plan.
- Name, domain and colours come from `src/config/site.ts`.
- After changing island scripts run `node scripts/csp.mjs --write` and read the diff.
- Content is MDX in `src/content/modules/`; how to author is in `README.md`.
- Never state an invented statistic or quote. Date fast-changing facts.
