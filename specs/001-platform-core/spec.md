# Feature Specification: Platform core

**Feature**: `001-platform-core` | **Created**: 2026-12-31 | **Status**: Approved
**Input**: BRIEF.md sections 0, 3, 3A, 4, 6, 9, 10, 10A, 11 (feature 001)

## User Scenarios & Testing

### User Story 1 - Read a module built around a diagram (P1)

An engineer opens RAG module 1, reads the fixed sections in order, steps through the two-phase
architecture diagram, and hovers a term to see its definition.

**Independent test**: open `/topics/rag/naive-rag`; all sections render in order; the diagram
steps with buttons and arrow keys; "Read as text" lists the same content.

**Acceptance**
1. **Given** a module missing a required section, **when** the site is built, **then** the build fails.
2. **Given** a keyboard-only user, **when** they Tab into the diagram and press Enter on a node,
   **then** its detail panel opens.

### User Story 2 - Progress survives a reload, safely (P1)

The reader's section reads and diagram exploration are stored on the device and shown as a ruler
per topic. A corrupt or tampered store never crashes the app.

**Acceptance**
1. **Given** corrupt `lq:progress:v1`, **when** a page loads, **then** progress resets with a calm
   message and an offer to download the old blob.
2. **Given** a stored event for an unknown module, **then** it is ignored.

### User Story 3 - Find things (P2)

Glossary page with search and A-Z grouping; command palette (Ctrl/⌘+K); `?` shortcut sheet.

### User Story 4 - Consistent design system (P2)

`/styleguide` shows tokens, type, components, diagram primitives, seals and the ruler in both themes.

### Edge Cases

- localStorage unavailable (private mode, quota): app works, progress not persisted, one notice.
- `prefers-reduced-motion`: no edge animation, still designed states.
- 360 px width: diagram re-lays out vertically; no horizontal page scroll.
- Unknown route: 404 page.

## Requirements

- **FR-001** A STRIDE threat model MUST exist before application code.
- **FR-002** CSP and security headers per BRIEF 10A.1-2 MUST ship in `public/_headers`,
  `vercel.json` and a meta tag.
- **FR-003** Lint MUST forbid HTML-injection sinks outside an allowlist.
- **FR-004** All reads of stored or imported data MUST pass the safe parsing layer (size limit,
  prototype-key stripping, strict schema, recomputation from an event log).
- **FR-005** Theme tokens for light and dark as BRIEF 3A; self-hosted OFL fonts.
- **FR-006** Module content MUST be validated by a Zod schema and a section-order check at build.
- **FR-007** Diagram engine MUST render JSON specs with node detail, step-through, legend, fit,
  keyboard operation, reduced motion and a text alternative; widgets register in one registry.
- **FR-008** Pages: `/`, topic path, module reader, glossary, about, styleguide, 404.
- **FR-009** Topic and module progress bars read from the progress store.
- **FR-010** No request to any other origin at runtime.
- **FR-011** Name, tagline, domain and colours live in `src/config/site.ts`.
- **FR-012** SEO: titles, descriptions, Open Graph, sitemap, robots.txt.

### Key Entities

- **Module**: topic, order, metadata, glossary, diagrams, formulae, interview Q&A, quiz, body.
- **Diagram**: flow spec or widget, addressed by id.
- **Progress event**: deterministic id, timestamp, local day, optional result.

## Success Criteria

- **SC-001** Build fails on any malformed or mis-ordered module.
- **SC-002** Zero cross-origin requests and zero CSP violations in the end-to-end journey.
- **SC-003** Zero serious or critical axe violations on every page type in both themes.
- **SC-004** A learner's RAG M1 progress is identical after reload.
- **SC-005** Target, not a gate: Lighthouse performance of at least 90 for the module reader on a
  mobile profile (BRIEF 10). Not measured in v1; listed in REPORT.md.

## Assumptions

- Static hosting only; no server code.
- Evergreen browsers (current Chromium, Firefox, Safari).

## Clarifications

### Session 2026-12-31 (answered from BRIEF.md)

- Q: How is completion measured when a non-golden module omits "Rules and formulae"? → A: Over the
  sections the module has (7 or 8). "/ 8" in BRIEF 7 assumes all are present; an omitted optional
  section must not block completion (BRIEF 4 marks it optional).
- Q: How are formulae typeset without breaking the CSP? → A: As an author-written Unicode
  `display` string in monospace. `latex` stays in the schema for later. No KaTeX: it needs inline
  styles and an HTML sink (BRIEF 10A.1, 10A.4 win).
- Q: How is Shiki highlighting kept under `style-src` without `'unsafe-inline'`? → A: Its
  css-variables theme, with a build-time transformer that turns token colours into classes.
- Q: Where does `frame-ancestors` go? → A: Headers only; browsers ignore it in meta tags.
- Q: What are "stored totals"? → A: There are none. Only the event log is stored; exports carry
  an informational `xp` and `badges` that import ignores.
- Q (`/speckit-clarify`): Is there a performance target that acceptance depends on? → A: BRIEF 10
  names Lighthouse 90 on the mobile module reader as a target, not a Definition of Done item.
  Recorded as SC-005.
