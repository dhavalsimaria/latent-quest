# Quickstart: validate gamification

1. `npm test`: XP, idempotency, ranks, streaks, freezes, quests, badges and drill tests pass.
2. `npm run build && npx playwright test tests/e2e/progress.spec.ts`: journey, export and import,
   hostile import, corrupt storage, drill lock.
3. `npm run preview`: finish a module and see the seal; open `/profile`, export, reset, import.
