# Quickstart: validate the platform

Needs Node 22.12+.

1. `npm ci && npm run build`: build succeeds and reports CSP headers in step.
2. `npm test`: unit and security tests pass.
3. `npx playwright test`: journeys, axe, zero cross-origin requests, zero CSP violations.
4. `npm run security:check`, `slop:check`, `content:check`: all exit 0.
5. `npm run preview`, open `/topics/rag/naive-rag`: eight-section order, diagram steps with
   buttons and arrow keys, "Read as text" matches.
