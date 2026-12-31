# Checklist: security and requirement quality (001)

Purpose: test the requirements, not the code. Reviewed 2026-12-31 against spec.md and plan.md.

- [x] CHK001 Every untrusted input source is named (import, storage, query, hash). [FR-004]
- [x] CHK002 The CSP directives and headers are specified exactly, by reference to BRIEF 10A. [FR-002]
- [x] CHK003 The behaviour on corrupt storage is defined, including the user message. [Story 2]
- [x] CHK004 The HTML-sink ban states where exceptions are recorded. [FR-003]
- [x] CHK005 Build-failure conditions for content are measurable. [SC-001]
- [x] CHK006 Accessibility is stated as a pass/fail criterion per page type. [SC-003]
- [x] CHK007 Narrow-screen and reduced-motion behaviour are specified. [Edge cases]
- [x] CHK008 Storage-unavailable behaviour is specified. [Edge cases]
- [x] CHK009 No requirement needs a third-party origin. [FR-010]
- [x] CHK010 Licence exceptions are written down with a reason. [plan: Complexity Tracking]
