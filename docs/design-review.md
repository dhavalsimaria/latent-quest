# Design review log

Method: `node scripts/screenshots.mjs` captures every page type at 390, 834 and 1440 px in light
and dark (`docs/screenshots/`). Every widget and drawing was also captured on its own. Captures
were opened and judged against BRIEF section 3A.

## Earlier passes (platform build)
| Finding | Fix |
|---|---|
| Module dot row collapsed to nothing | Dots are block elements |
| Dimmed diagram nodes unreadable | Dim opacity raised |
| Small diagrams on narrow columns; lane labels overlapped | Orientation chosen by frame shape; shorter labels |
| Sticky lesson rail too tall | Compact one-line rail |
| Captions set in capitals | Caption style of its own |

## Round 1 (all 37 modules in place)
| Finding | Fix |
|---|---|
| Keyboard-help dialog showed open on every page (a new style reused its class name) | Renamed the style; E2E test asserts dialogs stay closed |
| Lessons scrolled sideways at 390 and 834 px (hidden rail labels and tooltips) | Labels contained; tooltips out of layout until used; E2E test over every page |
| Connectors looped around boxes | Handles on all four sides; edges leave by the facing side |
| Edge labels missing on rotated drawings, then clipped | Labels always shown; wider column gap; two labels shortened |
| Grader ladder and sourcing pipeline shrank until unreadable | Re-laid out |
| Per-tenant bars almost flat | Height scale raised |
| Progress dots touched the Continue button | Spacing added |
| Drill "Back to the path" did not look like a link | Underlined |
| Phone header took three rows | Shorter theme button, tighter gaps |
| Wide drawings unreadable on phones | Each walkthrough step zooms to the boxes it describes |
| Phone diagram frame mostly empty | Shorter frame |

## Round 2 (re-capture after the fixes)
Opened all 14 page types at 390, 834 and 1440 px in both themes, plus every widget and drawing
(1440 light and 390 dark).

| Finding | Fix |
|---|---|
| 30-day chart text huge on desktop, tiny on phone | Chart width capped; text size set per width |
| Topic description touched the ruler | Spacing added |

Round 1 fixes confirmed on re-capture: no dialog on load, no sideways scroll, edge labels visible,
grader ladder and tenant bars readable, drill link underlined.

## Still open (accepted for v1)
- Phone header takes two rows.
- Large drawings on a phone are an overview until a step is pressed or the reader zooms.
- Some connectors in the densest drawings run close together or cross.
- Text inside several widget charts is small on narrow screens.
- On the threat-model drawing the sandbox and trusted-system zone boxes overlap slightly.

## After lengthening the interview answers

Opened every answer on the chunking lesson at 390 px and 1440 px (light). The 150 to 180 word
answers keep a comfortable measure and line spacing, and the rules between them keep questions
apart. On a phone one answer nearly fills the screen; answers are closed by default, so this is
accepted. No layout change. Other widths, dark theme and other lessons were not re-captured.

## Round 3 (full re-capture after the content change)
Re-captured all 12 page types plus the reader drawing at 390, 834 and 1440 px in light and dark,
and opened them as side-by-side sheets. Long pages such as the glossary and formula sheet were
judged on layout at reduced size, not line by line.

| Finding | Fix |
|---|---|
| Rank fusion bars covered their own labels on a phone | Label column widened |
| Cost bars covered labels on two lessons; "budget" clipped | Label columns widened |
| "100%" axis label clipped on two charts | Left margin widened |
| Lethal trifecta labels collided and clipped on a phone | State moved to a second line |
| Tenant chart caption clipped | Caption shortened |

`tests/e2e/charts.spec.ts` now fails if chart text on a phone is clipped or collides. The changed
charts were re-captured and opened at 390 px light and 1440 px dark.

Still open: on a phone the zoom buttons can sit over a box in a drawing. They stay because they
are the single-finger alternative to pinching.
