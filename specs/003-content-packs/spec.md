# Feature Specification: Content packs

**Feature**: `003-content-packs` | **Created**: 2026-12-31 | **Status**: Approved
**Input**: BRIEF.md sections 3A, 4, 5, 6, 13

## User Scenarios & Testing

### User Story 1 - Study RAG (P1)
Twelve modules in the fixed order, with their drawings and widgets.

### User Story 2 - Study multi-agent architecture (P2)
Thirteen modules.

### User Story 3 - Study golden datasets (P2)
Twelve modules, each with formulae (spoken names, plain words, worked example) and a printable
formula sheet.

**Acceptance (all)**: `content:check` prints 12 / 13 / 12 / 37 and passes; every widget defaults
to the worked numbers of BRIEF 5 and reproduces them.

### Edge Cases
- Widget inputs at the limits (n = 0 is not allowed; p = 0 or 1; empty slices) show a defined
  result, never `NaN`.
- A widget on a 360 px screen stacks its controls above its drawing.

## Requirements
- **FR-001** 37 modules exactly as listed in BRIEF 5, with the listed key topics and diagram.
- **FR-002** Every widget of BRIEF 5, registered by id, calculation logic pure and unit-tested.
- **FR-003** Full forms on first use; glossary entries; spoken formula names; one letter, one meaning.
- **FR-004** No invented statistics or quotes; fast-changing facts carry "as of" months.
- **FR-005** Printable formula sheet.
- **FR-006** Every interview model answer can be said aloud in about 60 to 90 seconds (BRIEF 4).

## Success Criteria
- **SC-001** `content:check` exits 0 with total 37.
- **SC-002** Unit tests reproduce every worked example of BRIEF 5.
- **SC-004** No interview answer falls outside the spoken-length band of the clarification below.
- **SC-003** Axe: no serious or critical violations on any page type, both themes.

## Clarifications

### Session 2026-12-31 (answered from BRIEF.md)
- Q: What does the "as of" month reflect when facts cannot be re-checked online during the build?
  → A: The month of writing, with REPORT.md flagging every volatile fact for expert review.
- Q: Are numbers in examples real measurements? → A: No. They are labelled or evidently
  illustrative; BRIEF 4 forbids invented statistics presented as fact.
- Q: Is a sheet like the trace waterfall or trifecta a widget? → A: Yes where it needs custom
  drawing; it then follows the widget explored rule (two inputs and a preset).
- Q (`/speckit-clarify`): How is "about 60-90 seconds" measured? → A: By word count at a spoken pace
  of roughly 150 words a minute: every model answer has 150 to 220 words. Answers were about 106
  words (about 45 seconds), so all 186 are lengthened with more substance, not padding.
