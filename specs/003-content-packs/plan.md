# Implementation Plan: Content packs

**Branch**: `003-content-packs` | **Spec**: [spec.md](./spec.md)

## Summary
Formula functions first (tests from BRIEF 5), then widgets on a shared frame, flow specs per topic,
then the 37 MDX modules, then the formula sheet.

## Technical Context
Plain SVG with d3-scale/d3-shape in React widgets; flow specs as data. No new dependencies.

## Constitution Check
| Principle | How | Status |
|---|---|---|
| 1-4 Pedagogy and content as data | MDX + schema + build rules; no lesson text in components | Pass |
| 5 Accuracy | Illustrative numbers only; volatile facts dated; review list in REPORT.md | Pass |
| 8 Test-first | `tests/unit/formulae.test.ts` before `src/lib/formulae` | Pass |
| 0a | Widget inputs are bounded range controls; no new sinks or dependencies | Pass |

## Structure
`src/lib/formulae/{stats,retrieval,agents}.ts`, `src/diagrams/widgets/*.tsx`,
`src/diagrams/specs/{rag,multi-agent,golden}.ts`, `src/content/modules/<topic>/NN-slug.mdx`.

## Answer length (FR-006, SC-004)

`scripts/content-rules.ts` counts the words of each `interviewQA[].a` and reports any outside 150
to 220. `content:check` and the build already fail on content-rule problems. Test first in
`tests/unit/content-rules.test.ts`. No new dependency, no rendering change.

## Phase artefacts

[research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md).
No external interface is added, so there is no `contracts/`.
