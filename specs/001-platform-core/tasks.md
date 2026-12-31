# Tasks: Platform core

Order: security baseline, then design system, then shell and content. Tests precede logic.

## Phase 1: Setup
- [x] T001 package.json with pinned deps, lockfile, tsconfig, astro.config, vitest config

## Phase 2: Security baseline (blocking)
- [x] T002 docs/security/threat-model.md (STRIDE)
- [x] T003 public/_headers, vercel.json, public/.well-known/security.txt, SECURITY.md, docs/security/future-backend.md
- [x] T004 Tests: safe parsing and storage (tests/unit/safe.test.ts) - red first
- [x] T005 src/lib/safe/ (bounded JSON parse, strict schema, sanitised event log)
- [x] T006 eslint.config.js with sink bans and security plugins
- [x] T007 scripts: security-check, licence-check, sink grep, header check, secretlint config, pre-commit hook
- [x] T008 .github/workflows/ci.yml (SHA-pinned) and .github/dependabot.yml

## Phase 3: Design system
- [x] T009 src/config/site.ts, tokens and type in src/styles/global.css, fonts
- [x] T010 Layout, header, footer, theme toggle, ruler, seal, plate components
- [x] T011 /styleguide
- [x] T012 scripts/slop-check with allowlist

## Phase 4: Content pipeline and reader (US1)
- [x] T013 Tests: section order rules; progress events and topic progress - red first
- [x] T014 src/content.config.ts, content rules, build hook, content:check
- [x] T015 Section components, glossary term component, Shiki class transformer
- [x] T016 Module reader page with section nav and interview toggle
- [x] T017 Diagram DSL, FlowDiagram, registry
- [x] T018 RAG module 1 with its two-phase diagram (end-to-end proof)

## Phase 5: Progress, discovery (US2, US3)
- [x] T019 src/lib/progress store, section tracking, rulers
- [x] T020 Dashboard, topic path, about, 404, robots.txt, sitemap
- [x] T021 Glossary with search, command palette, shortcut sheet
- [x] T022 scripts/serve.mjs, CSP hash sync, smoke E2E (no violations, no cross-origin)

## Story coverage (`/speckit-tasks` validation, after implementation)

US1 reading a module: T013-T018. US2 safe progress: T004-T005, T019. US3 finding things: T021.
US4 design system: T009-T012. Tasks keep their original form: most carry no `[US]` label and some
no file path, which the command's format asks for. SC-005 (Lighthouse target) has no task and was
not measured.
