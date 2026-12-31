# Tasks: Content packs

## Phase 1: Logic (tests first)
- [x] T001 tests/unit/formulae.test.ts with BRIEF 5 worked examples (red)
- [x] T002 src/lib/formulae (green)

## Phase 2: Widgets
- [x] T003 Widget frame and RAG widgets: chunker, HNSW, RRF, precision/recall, cost funnel (US1)
- [x] T004 Multi-agent widgets: patterns, compounding, trifecta, pass@k, waterfall, token multiplication (US2)
- [x] T005 Golden widgets: kappa, margin, z-curve, Wilson, non-inferiority, PSI, tenant sample, k-anonymity, erasure (US3)

## Phase 3: Drawings and lessons
- [x] T006 RAG flow specs and modules 2-12 (US1)
- [x] T007 Multi-agent flow specs and modules 1-13 (US2)
- [x] T008 Golden flow specs and modules 1-12, formula sheet page (US3)

## Phase 4: Proof
- [x] T009 content:check 12/13/12/37; E2E tightened to 1 of 12
- [x] T010 Axe on every page type in both themes; screenshot review rounds in docs/design-review.md
- [x] T011 README.md, CLAUDE.md, REPORT.md

## Phase 5: Speakable interview answers (FR-006, SC-004)

- [ ] T012 [US1] Failing test for the 150 to 220 word rule in tests/unit/content-rules.test.ts
- [ ] T013 [US1] Add the rule for `InterviewQA.a` (data-model.md) in scripts/content-rules.ts; fixtures in tests/unit/fixtures.ts
- [ ] T014 [P] [US1] Lengthen answers in src/content/modules/rag/*.mdx to meet data-model.md `InterviewQA.a`
- [ ] T015 [P] [US2] Lengthen answers in src/content/modules/multi-agent/*.mdx to meet data-model.md `InterviewQA.a`
- [ ] T016 [P] [US3] Lengthen answers in src/content/modules/golden-dataset/*.mdx to meet data-model.md `InterviewQA.a`
- [ ] T017 Update REPORT.md and README.md; run every quality gate

Order: T012, T013, then T014 to T016, then T017.
