# Threat model: Latent Quest v1

Method: STRIDE. Last reviewed: 2026-12-31. Keep this file in step with the code.

## System

A static site. The browser downloads HTML, CSS, JS and fonts from one origin. There is no
server code, account, cookie or third-party request. Learner state lives in `localStorage`.

## Assets

| Asset | Why it matters |
|---|---|
| Learner progress | Weeks of a learner's work; only copy is on their device |
| Site integrity | A tampered build would run script in every visitor's browser |
| Reputation | A security-teaching site with a basic injection bug loses its point |

## Trust boundaries

1. Browser ↔ static host
2. Imported file ↔ app
3. `localStorage` ↔ app (any script on the origin, extensions, or the user can edit it)
4. URL, query and hash ↔ app
5. npm registry ↔ build
6. Contributor ↔ repository and CI

## Threats and controls

| ID | STRIDE | Threat | Control | Where verified |
|---|---|---|---|---|
| T1 | Spoofing | Look-alike or framed copy of the site | HSTS, `frame-ancestors 'none'`, `X-Frame-Options: DENY` | `scripts/security-check.mjs` |
| T2 | Tampering | Network attacker alters assets | HTTPS only, HSTS, `upgrade-insecure-requests` | header check |
| T3 | Tampering | Forged progress file claims impossible results | No stored totals; XP, badges and completion recomputed from an event log filtered against the catalogue | `tests/unit/safe.test.ts` |
| T4 | Tampering | Corrupt or hostile `localStorage` value | Progress: same parse, schema and sanitise path as import, reset to empty, blob kept for download. Drill notes (`lq:boss:v1:*`): validated and rendered as text | `tests/unit/safe.test.ts`, E2E |
| T5 | Elevation | Script injection through imported strings or URL values | No HTML sinks (lint + grep), text-only rendering, strict CSP without `unsafe-inline` | lint tests, E2E |
| T6 | Elevation | Prototype pollution through JSON | Reviver drops `__proto__`, `constructor`, `prototype`; strict schema | `tests/unit/safe.test.ts` |
| T7 | Denial of service | Huge or deeply nested import freezes the tab | 256 KB limit before parsing; bounded arrays and strings; parse errors caught | `tests/unit/safe.test.ts` |
| T8 | Information disclosure | Third party learns what a visitor reads | Zero third-party requests; self-hosted fonts; no analytics | E2E origin test |
| T9 | Information disclosure | Secret committed or shipped | No secrets exist; `secretlint` in pre-commit and CI | `security:check` |
| T10 | Tampering | Malicious or vulnerable dependency | Exact pins, lockfile, `npm ci`, `npm audit`, licence check, SBOM, Dependabot | `security:check`, CI |
| T11 | Elevation | Compromised CI action or token | Actions pinned to commit SHAs, `contents: read`, no `pull_request_target` | `security:check` |
| T12 | Repudiation | Learner disputes their score | Accepted: scores are private and local; nothing is ranked or sold | n/a |
| T13 | Spoofing | Open redirect or user-controlled link | No redirects; `href`/`src` never built from input; external links get `rel="noopener noreferrer"` | content rules |

## Accepted risks

- A learner can edit their own progress to any *possible* state. It affects only themselves.
  Leaderboards would change this: see `future-backend.md`.
- Other software on the device (extensions, shared browser profile) can read progress.
- `frame-ancestors` and HSTS take effect only when the host sends headers; a local preview from
  another server relies on the meta CSP alone.
