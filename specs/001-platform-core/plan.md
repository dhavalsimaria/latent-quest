# Implementation Plan: Platform core

**Branch**: `001-platform-core` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Static Astro site with React islands for diagrams and progress. Security baseline first (threat
model, headers, CSP, lint rules, safe storage), then design system and `/styleguide`, then content
pipeline, reader, diagram engine, glossary and progress.

## Technical Context

- **Language**: TypeScript (strict). **Target**: static `dist/`. **Storage**: localStorage only.
- **Testing**: Vitest (logic, security), Playwright + axe (journeys) against `scripts/serve.mjs`,
  which serves `dist/` with the real `public/_headers`.
- **Scale**: 37 modules, about 70 pages.

## Constitution Check

| Principle | How the plan meets it | Status |
|---|---|---|
| 0a Security | CSP + headers, event-log recomputation, lint bans, pinned deps | Pass |
| 0b Taste | Tokens only, `/styleguide` first, `slop:check`, screenshot review | Pass |
| 1-3 Pedagogy | Schema + section-order check fail the build | Pass |
| 4 Content as data | MDX collections; diagram specs in `src/diagrams/` | Pass |
| 6 Static/private | No server, no analytics | Pass |
| 7 Accessibility | Text alternative per diagram, axe in E2E | Pass |
| 8 Test-first | `tests/unit` written before `src/lib` | Pass |
| 9-10 Simplicity/perf | Deps below; vanilla scripts for prose behaviour | Pass |

## Phase artefacts

[research.md](./research.md), [data-model.md](./data-model.md),
[contracts/interfaces.md](./contracts/interfaces.md), [quickstart.md](./quickstart.md).
Constitution Check re-evaluated after design: no new violations.

## Dependencies (all pinned exactly)

| Package | Why it is needed |
|---|---|
| astro, @astrojs/react, @astrojs/mdx, @astrojs/sitemap | Framework, islands, MDX bodies, sitemap (BRIEF 3, 10) |
| react, react-dom | Islands |
| @xyflow/react | Node diagrams |
| d3-scale, d3-shape | Widget charts |
| motion | Seal stamp spring (BRIEF 3) |
| nanostores, @nanostores/react, @nanostores/persistent | Shared island state |
| tailwindcss, @tailwindcss/vite | Styling |
| zod | Strict validation of stored and imported data |
| @fontsource-variable/fraunces, @fontsource/ibm-plex-sans, @fontsource/ibm-plex-mono | Self-hosted OFL fonts |
| dev: typescript, @astrojs/check, @types/* | Type checking |
| dev: vitest, @playwright/test, @axe-core/playwright | Tests |
| dev: eslint, typescript-eslint, eslint-plugin-{astro,security,no-unsanitized} | Security lint |
| dev: prettier, prettier-plugin-astro | Format |
| dev: secretlint, preset-recommend | Secret scan |
| dev: yaml | Frontmatter parsing in content checks |

SBOM uses the built-in `npm sbom` (no dependency). No KaTeX, icon library or UI kit.

## Key design decisions

1. **Event log, derived everything.** `derive(events)` yields XP, levels, streaks, badges and
   completion; nothing derived is stored.
2. **CSP**: Astro's built-in CSP emits hashed meta policies.
   `scripts/csp.mjs` collects the same hashes from `dist/` and verifies the header files match;
   `--write` refreshes them.
3. **No SSR style attributes.** Interactive islands render `client:only`; bars are SVG
   attributes; an E2E test fails on any violation.
4. **Diagram DSL** uses grid positions; narrow screens transpose columns and rows.
5. **Section order** is checked by `scripts/content-rules.ts`, run by the build and by
   `content:check`.

## Project Structure

```text
src/config/site.ts        name, tagline, domain, colours
src/content/modules/<topic>/NN-slug.mdx
src/content.config.ts     Zod schema
src/lib/                  progress/, safe/, formulae/, catalogue.ts
src/diagrams/             registry.ts, specs/, widgets/, FlowDiagram.tsx
src/components/, src/layouts/, src/pages/, src/styles/, src/scripts/
scripts/                  checks, serve, csp, screenshots
tests/unit, tests/e2e
docs/security/, docs/design-review.md, docs/screenshots/
```

## Complexity Tracking

| Item | Why | Simpler alternative rejected because |
|---|---|---|
| MPL-2.0 build/test tools (lightningcss via Tailwind, axe-core) | Mandated by BRIEF 3 | No permissive equivalent of the mandated stack; never shipped to users |

## Deviations from the brief

- BRIEF section 3 fixes Astro 5. The critical and high advisories found by `npm audit` are fixed
  only in later majors, and section 10A outranks section 3, so the build uses Astro 7.5.7 with
  @astrojs/react 7, @astrojs/mdx 8, Zod 4 and Vitest 5.
- `sharp` is replaced by a local stub (`stubs/sharp`): no images are processed.
- `package.json` overrides pin patched `css-select`, `css-what`, `domutils` and a single
  `playwright-core`.
- Licence exceptions for MPL-2.0 and similar build tools: `security/licence-exceptions.json`.
