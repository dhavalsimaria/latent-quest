# Tasks: Gamification

## Phase 1: Tests first
- [x] T001 Unit tests: apply idempotency, XP, levels, streaks and freezes, quests, badges, stars, forged events (red)

## Phase 2: Engine (US1, US2)
- [x] T002 src/lib/progress: derive, apply, streak, quests, badges
- [x] T003 Extend sanitiser for quiz, quest, boss and feat events
- [x] T004 Store: record through apply; publish rewards

## Phase 3: Surfaces
- [x] T005 Quiz scoring with first-answer XP (US1)
- [x] T006 Reward strip, seal stamp, XP counter (US1)
- [x] T007 Header status, dashboard level, streak strip, quest, zero state (US2)
- [x] T008 Stars on the topic path (US2)
- [x] T009 Boss drill page, config rubrics, timer and notes storage with tests (US3)
- [x] T010 Profile page: chart, seals, stats, export, import, reset (US4)
- [x] T011 E2E: learner journey, export/import round trip, tampered import, corrupt storage

## Story coverage (`/speckit-tasks` validation, after implementation)

US1: T005, T006. US2: T007, T008. US3: T009. US4: T010, T011. Every functional requirement has a
task; the original lines keep their shorter format (paths omitted in places).
