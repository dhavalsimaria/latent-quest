# Research: gamification

No open NEEDS CLARIFICATION items. Recorded after implementation.

| Decision | Rationale | Alternatives considered |
|---|---|---|
| Rewards are the difference of two `derive` results | Idempotent by construction | Awarding XP at call sites (can double count) |
| Deterministic event ids | Replays and imports cannot pay twice | Random ids |
| No new dependency | BRIEF 12, principle 9 | A game or confetti library |
