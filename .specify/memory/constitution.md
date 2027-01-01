# Latent Quest Constitution

## Precedence

Principles 0a and 0b restate BRIEF.md section 0. They outrank every other principle, spec, plan
and task. When a conflict appears, 0a and 0b win and the lower item is cut and logged in
REPORT.md.

## Core Principles

### 0a. Security first (NON-NEGOTIABLE)

- Untrusted input (imports, localStorage, URL and hash values) MUST be validated and recomputed,
  never trusted.
- The CSP MUST be strict: no `'unsafe-inline'` or `'unsafe-eval'` for scripts.
- The app MUST make zero third-party requests and contain no HTML-injection sinks.
- Dependencies MUST be minimal, pinned, audited and permissively licensed. No secrets anywhere.
- A security control is never traded for a feature.

### 0b. Taste over volume (NON-NEGOTIABLE)

- One art direction (BRIEF 3A, "the architect's drafting table"); nothing from the ban list.
- Every page type MUST be reviewed from real screenshots. Copy is specific, with no filler.

### 1. Visual-first learning

Every module MUST have at least one interactive diagram, drawn in detail, with a text
alternative.

### 2. Fixed pedagogy

The 8-section order of BRIEF section 4 is mandatory and MUST be enforced at build time.

### 3. Clarity

Full forms on first use per module; a crisp definition for every new term; every formula with
spoken names, a plain-words reading and a worked example.

### 4. Content as data

Lesson content lives in validated collections. Components MUST NOT hard-code lesson text.
Diagrams are specs; only formula widgets are bespoke code.

### 5. Accuracy over volume

No invented statistics or quotes. Fast-changing facts MUST carry an "as of" month.

### 6. Static-first and private

No backend, no tracking. Progress is local and exportable.

### 7. Accessible by default

WCAG 2.1 AA, keyboard-operable diagrams, reduced-motion support.

### 8. Test-first for logic

Pure functions for XP, progress and formulae are tested before implementation, using the worked
examples in BRIEF section 5. The core learner journey has an end-to-end test.

### 9. Simplicity

Every dependency MUST be justified in `plan.md`. No premature backend, auth or CMS.

### 10. Performance budgets

Client JavaScript ships only where interaction exists.

## Constraints

- Stack: BRIEF section 3 (Astro 5 static, React 19 islands, TypeScript strict, Zod content
  collections, Tailwind v4, React Flow, D3 scales, nanostores, Vitest, Playwright).
- No deployment, accounts or remote pushes during the v1 build.

## Development Workflow

- Spec-Driven Development per feature: specify, clarify, plan, checklist, tasks, analyze,
  implement. Implementation starts only when analyze shows no CRITICAL issue.
- One branch per feature, a commit per phase, merged to `main` when the feature is done.
- Quality gates before merge: build, lint, typecheck, test, e2e, `slop:check`, `security:check`,
  `content:check` (those that exist at that point in the build).

## Governance

This constitution supersedes other practice. Amendments are made in this file with a version
bump (semantic: MAJOR for removing or redefining a principle, MINOR for adding one, PATCH for
wording) and a note of the reason. Every plan MUST include a Constitution Check.

**Version**: 1.0.0 | **Ratified**: 2026-12-31 | **Last Amended**: 2026-12-31
