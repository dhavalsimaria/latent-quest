# Interfaces

The app has no network API. Its external interfaces:

## Progress export file (also the import input)
JSON, at most 256 KB: the progress state, plus `xp` and `badges` for information only, which
import ignores. Strict schema: unknown keys rejected; `__proto__`, `constructor`, `prototype`
dropped. Source: `src/lib/safe/`.

## Routes
`/`, `/topics/<topic>`, `/topics/<topic>/<module>`, `/topics/<topic>/drill`, `/glossary`,
`/profile`, `/about`, `/styleguide`, `/topics/golden-dataset/formulas`, `/404`.
No query parameter changes behaviour.

## Authoring
Module frontmatter and body order: see README.md, "Authoring".
