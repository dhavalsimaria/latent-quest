# Data model: gamification

Stored: only `ProgressEvent` (see 001 data-model). Event ids:
`section:<m>:<s>`, `diagram:<m>:<d>`, `quiz:<m>:q<n>` (`ok`), `quiz:<m>:pass`, `quiz:<m>:perfect`,
`boss:<topic>` (`score` 8-32), `quest:<day>`, `feat:rrf-fusion`.

Derived, never stored: XP, rank, streak and freezes (max 2), quest state, badges, stars 0-3.

Separately stored: drill notes and timer, `lq:boss:v1:<topic>`, validated on read.
