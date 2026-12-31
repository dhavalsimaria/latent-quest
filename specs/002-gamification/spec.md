# Feature Specification: Gamification and progress

**Feature**: `002-gamification` | **Created**: 2026-12-31 | **Status**: Approved
**Input**: BRIEF.md sections 3A, 7, 8, 10A

## User Scenarios & Testing

### User Story 1 - Earn XP and finish a module (P1)
A learner reads, explores and passes the checkpoint; XP counts once per action, the module is
marked complete and a seal stamps in.
**Acceptance**: replaying any action awards nothing; only the first answer to a question earns XP.

### User Story 2 - Keep a rhythm (P2)
Streak with calendar strip and freezes; one daily quest decided by the date; level plates.

### User Story 3 - Boss drill (P2)
When 75% of a topic's other modules are done, run a 45-minute pausable drill with notes, reveal a
reference architecture on submit and self-score 8 criteria from 1 to 4.

### User Story 4 - Own the data (P1)
Profile page: level, 30-day XP chart, seals, stats, export, import with validation, reset with
confirmation. A round trip restores the same progress; a tampered file cannot inflate anything.

### Edge Cases
- Activity before and after local midnight; missed days with and without a freeze; clock changes.
- Imported boss or quest events whose conditions are not met are dropped.
- Reduced motion: seals appear without movement; the XP counter does not animate.

## Requirements
- **FR-001** A pure idempotent reducer `apply(state, event) -> {state, rewards}`.
- **FR-002** XP table, completion rule and level thresholds exactly as BRIEF 7.
- **FR-003** Streak over local days; one freeze per 7-day streak, at most 2.
- **FR-004** Deterministic daily quest worth +30.
- **FR-005** At least 15 badges with locked hints; stars 0-3 per module.
- **FR-006** Boss drill with unlock rule, timer, notes, reference reveal and rubric.
- **FR-007** Profile with export, import, reset.
- **FR-008** Quiet inline XP counter; at most one celebration per action; no modals or toast stream.
- **FR-009** Drill notes and timer are untrusted stored data and are validated on read.

## Success Criteria
- **SC-001** Unit tests cover idempotency, thresholds, streak boundaries, freezes and completion.
- **SC-002** Export then import reproduces the same XP, seals and completion.

## Clarifications

### Session 2026-12-31 (answered from BRIEF.md)
- Q: Does "perfect 5/5" need the first attempt? → A: No. Only per-answer XP is first-attempt; the
  table says so for answers alone. The bonus is paid once.
- Q: Does a freeze-covered day add to the streak? → A: No. The streak counts active days; a freeze
  only stops a missed day from ending it.
- Q: Can a boss drill be resubmitted for more XP? → A: No. One event per topic (deterministic id).
- Q: Which events can an import forge? → A: None that are impossible: quest events must meet that
  day's quest, boss events must meet the unlock rule (BRIEF 10A.5).
- Q: What does "Polymath (all three topics)" require? → A: All three topics complete.
- Q (`/speckit-clarify`): What happens to activity recorded while the device clock was wrong? → A:
  Events stamped in the future are dropped when progress is read (BRIEF 10A.5: stored data is
  recomputed, never trusted). Past-dated events count on their recorded local day.
