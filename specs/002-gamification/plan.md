# Implementation Plan: Gamification

**Branch**: `002-gamification` | **Spec**: [spec.md](./spec.md)

## Summary
Extend `derive` from 001 into the full XP engine; add `apply`, streak, quest, badge and drill
modules as pure functions; surface them in the header, dashboard, reader, profile and drill pages.

## Technical Context
TypeScript, React islands, nanostores, d3-scale for the XP chart, motion for the stamp. No new
dependencies.

## Constitution Check
| Principle | How | Status |
|---|---|---|
| 0a | Nothing derived is stored; import path reuses the sanitiser; drill storage is schema-checked | Pass |
| 0b | Seals, ruler, plates, ink calendar; no modal, confetti or toast stream | Pass |
| 8 | Reducer, streak, quest and badge tests written first | Pass |
| 9 | No new dependency | Pass |

## Design
- Events: `section:<m>:<s>`, `diagram:<m>:<d>`, `quiz:<m>:q<n>` (with `ok`), `quiz:<m>:pass`,
  `quiz:<m>:perfect`, `boss:<topic>` (with `score`), `quest:<day>`, `feat:rrf-fusion`.
- `src/lib/progress/{derive,apply,streak,quests,badges}.ts`; drill storage in `drill.ts`.
- Rewards are the difference between `derive(before)` and `derive(after)`.
- Pages: `/profile`, `/topics/[topic]/drill`.

## Phase artefacts

[research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md).
Interfaces: the export format in 001 `contracts/interfaces.md`, unchanged.
