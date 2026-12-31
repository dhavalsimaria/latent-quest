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
- [ ] T009 src/config/site.ts, tokens and type in src/styles/global.css, fonts
- [ ] T010 Layout, header, footer, theme toggle, ruler, seal, plate components
- [ ] T011 /styleguide
- [ ] T012 scripts/slop-check with allowlist

## Phase 4: Content pipeline and reader (US1)
- [ ] T013 Tests: section order rules; progress events and topic progress - red first
- [ ] T014 src/content.config.ts, content rules, build hook, content:check
- [ ] T015 Section components, glossary term component, Shiki class transformer
- [ ] T016 Module reader page with section nav and interview toggle
- [ ] T017 Diagram DSL, FlowDiagram, registry
- [ ] T018 RAG module 1 with its two-phase diagram (end-to-end proof)

## Phase 5: Progress, discovery (US2, US3)
- [ ] T019 src/lib/progress store, section tracking, rulers
- [ ] T020 Dashboard, topic path, about, 404, robots.txt, sitemap
- [ ] T021 Glossary with search, command palette, shortcut sheet
- [ ] T022 scripts/serve.mjs, CSP hash sync, smoke E2E (no violations, no cross-origin)
