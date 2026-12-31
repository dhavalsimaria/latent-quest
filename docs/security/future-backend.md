# Before accounts or leaderboards ship

v1 trusts nothing but also has nothing to protect server-side. The moment a score is shared or
an account exists, all of the following are required first.

1. **Verification standard**: OWASP ASVS (Application Security Verification Standard) Level 2,
   assessed and recorded.
2. **Authentication**: a managed identity provider (no home-grown passwords), MFA available,
   short-lived sessions in `HttpOnly`, `Secure`, `SameSite` cookies.
3. **Server-side recomputation**: the client sends events, never totals. The server replays them
   with the same pure reducer against its own catalogue. Quiz answers are checked server-side and
   answer keys stop shipping to the client.
4. **Rate limiting** on authentication, sync and submission endpoints, per account and per IP.
5. **Leaderboard anti-cheat**: server timestamps, plausibility limits (XP per minute, section
   dwell time), one attempt record per question, anomaly review, the right to reset a score.
6. **Authorisation**: row-level rules so a user reads and writes only their own rows; tested.
7. **Privacy**: lawful basis, retention period, export and erasure, breach process, a privacy notice.
8. **Operations**: secrets in a manager, audit log, dependency and container scanning, backups.
9. **CSP and threat model**: `connect-src` widened only to the named API; threat model redone.
