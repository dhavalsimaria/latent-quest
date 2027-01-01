# Security policy

## Reporting a vulnerability

Email **security@latentquest.dev** (placeholder: the owner must replace it with a monitored
address before launch). Please include the steps to reproduce and the browser used. Do not open a
public issue for a vulnerability.

Expect an acknowledgement within 3 working days and a status update within 10.

## Scope

The static site and this repository. There is no server, account system or user database.

## Controls

See `docs/security/threat-model.md`. Run `npm run security:check` before every release.
