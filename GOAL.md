Build v1 of the learning web app in BRIEF.md (repo root) with GitHub Spec Kit; BRIEF.md is the single source of truth. Read it in full first. Section 0 is STRICT and outranks everything: no AI slop (refreshing, engaging UX), creative premium taste (section 3A), security as the top concern (section 10A).

Process (Spec-Driven Development, in order):
1. Verify Spec Kit (`specify check`), init with the Claude integration, run /speckit.constitution seeded from BRIEF section 12.
2. For 001-platform-core, 002-gamification, 003-content-packs in order: /speckit.specify, /speckit.clarify, /speckit.plan, /speckit.checklist, /speckit.tasks, /speckit.analyze, /speckit.implement. Answer clarify questions from BRIEF.md and record them. Implement only after /speckit.analyze shows no CRITICAL issues. Commit per phase; merge each feature branch to main when done.
3. In 001, build the threat model and security baseline first, then the design system and /styleguide, then the rest.
4. Write tests for pure logic and security behaviour before the code.

Constraints:
- Stack from BRIEF section 3. No backend, accounts, analytics or third-party requests.
- 8-section module order (BRIEF section 4) enforced at build time; full forms, crisp definitions, spoken formula names.
- Nothing from the ban list in BRIEF 3A. No invented statistics or quotes.
- Never weaken a security control to ship a feature; cut the feature and log it.
- Do not deploy, create accounts or push to a remote. Ask me only for a decision BRIEF.md cannot answer that is expensive to undo.

The goal is met only when ALL of these are shown in this session's output, from commands run after the last code change:
a) `npm run build`, `npm run lint`, `npm run typecheck` each exit 0.
b) `npm test` exits 0, covering XP idempotency, levels, streaks and freezes, completion rules, every formula against BRIEF section 5 worked examples, and the import/localStorage security tests in BRIEF 10A.
c) `npx playwright test` exits 0: the learner journey in BRIEF 13 item 4 (RAG M1 done, bar shows 1/12, persists after reload), export/import round-trip, zero serious/critical axe violations on all page types in both themes, zero cross-origin requests and zero CSP violations.
d) `npm run security:check` exits 0 (security lint, `npm audit --audit-level=high` 0 high/critical, licences, secret scan, required headers and CSP present, no injection sinks outside the allowlist).
e) `npm run slop:check` exits 0.
f) `npm run content:check` exits 0 and prints RAG 12, Multi-agent 13, Golden dataset 12, total 37, all modules passing the BRIEF 13 item 5 rules.
g) Every BRIEF section 5 widget is in src/diagrams/registry.ts (print the ids).
h) Screenshots of every page type at 390, 834 and 1440 px in light and dark were opened and critiqued against BRIEF 3A, issues fixed and re-captured, with at least two rounds logged in docs/design-review.md.
i) specs/001-*, 002-*, 003-* each have spec.md, plan.md, tasks.md and a checklist; a grep count of "- [ ]" in the tasks files is 0; .specify/memory/constitution.md exists.
j) README.md, CLAUDE.md, REPORT.md, SECURITY.md, public/.well-known/security.txt, docs/security/threat-model.md and docs/security/future-backend.md exist as BRIEF 10A and 13 describe; REPORT.md lists known gaps and content needing expert review.
k) `git status` is clean on main.

Or stop after 250 turns and write REPORT.md with what is done and what remains.
