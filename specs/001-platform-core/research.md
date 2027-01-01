# Research: platform core

No open NEEDS CLARIFICATION items. Recorded after implementation.

| Decision | Rationale | Alternatives considered |
|---|---|---|
| Astro 7, not the brief's 5 | Advisories fixed only in later majors; BRIEF 10A outranks 3 | Astro 5 with accepted criticals (rejected) |
| Meta CSP from Astro plus headers checked by `scripts/csp.mjs` | Hashes stay in step with the build | `'unsafe-inline'` (forbidden) |
| Event log as the only stored state | A tampered file cannot inflate totals | Storing XP and badges (rejected) |
| Unicode formula display, no KaTeX | KaTeX needs inline styles and an HTML sink | KaTeX, MathML |
| Shiki css-variables theme turned into classes | No `style` attributes | Prism; disabling CSP |
