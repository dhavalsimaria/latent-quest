# Data model: platform core

## Module (build time, `src/content/schema.ts`)
topic, order, title, summary (max 200), estMinutes 5-45, keyTopics (3+), glossary (3+),
diagrams (1+), hasFormulae, formulae, interviewQA (5-8), quiz (exactly 5), volatileFacts.
Rules: golden datasets have formulae; `correctIndex` in range; quiz ids unique.

## Catalogue module (client)
key (`rag-01`, `ma-01`, `gd-01`), topic, order, title, href, sections (7 or 8), diagrams, quiz ids.

## Progress (`localStorage` key `lq:progress:v1`)
`{ v: 1, events: ProgressEvent[] }`. An event has a deterministic `id`, time `t`, local day `d`,
and optionally `ok` (quiz) or `score` (drill, 8-32). Unknown ids, duplicates and future-dated
events are dropped. XP, level, streak, badges and completion are derived, never stored.

## Diagram
`DiagramSpec` (flow) or widget entry, addressed by id in `src/diagrams/registry.ts`.
