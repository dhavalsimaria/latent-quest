# BRIEF — Latent Quest

> The product brief for Claude Code. Read this file in full before any `/speckit.*` command.
> It is the single source of truth for the constitution, the specs and the clarifications.
> **Name:** display name "Latent Quest" (two words, both capitalised); slug, repo and package name `latent-quest`; working domain `latentquest.dev` (placeholder until a domain is bought). Keep all three in one config value (`src/config/site.ts`), and never hard-code them elsewhere, so a rename stays a one-file change if the domain isn't available.

---

## 0. Non-negotiables (STRICT — these outrank every other section)

1. **No AI slop.** The app must not look, read or feel machine-generated. The UX must be refreshing and engaging. Section 3A defines the art direction and a ban list; `npm run slop:check` enforces the measurable parts.
2. **Creative, intelligent, premium taste.** Every screen should look like a small, opinionated studio designed it: one clear art direction, restrained colour, real typography, purposeful motion, specific copy. When in doubt, remove rather than add.
3. **Security is the top engineering concern.** Section 10A defines the threat model and controls. A security control is never traded away for speed or a feature; if one blocks a feature, cut the feature and record it in REPORT.md.

If any later section conflicts with these three, these win.

---

## 1. Vision

A free, visual-first web app where software engineers learn applied-AI architecture topics the way a Technical Architect needs to know them: **why it exists, how it works, what it trades off, how it fails, and how to answer it in an interview.**

The differentiators:
1. **Interactive diagrams before paragraphs.** Every module is built around at least one diagram the learner *operates*: step through a flow, click a box to see what it does, drag a slider and watch a formula's result change.
2. **One fixed teaching structure** for every module (section 4), so learners always know where they are.
3. **Gamification that rewards understanding**, not clicking: XP for interacting with diagrams and passing checkpoint quizzes, levels, streaks, badges, and a per-topic progress bar.

Audience: backend/full-stack engineers (2-12 years) moving toward Staff, Architect or AI-engineering roles, and interview candidates. Many work in FinTech, so real examples should include payments, AML (Anti-Money Laundering) and banking where they fit, alongside well-known companies (Google, Netflix, Razorpay, Swiggy, Flipkart).

## 2. Scope for v1 (this build)

In scope:
- Three topics, all modules listed in section 5: **RAG (12 modules), Multi-agent architecture (13 modules), Golden datasets (12 modules)** = 37 modules.
- Dashboard, topic path page, module reader, glossary, profile/badges page.
- Progress bar per topic (and per module), XP, levels, daily streak, badges, checkpoint quizzes, topic "boss" drill.
- Light and dark theme. Responsive down to 360 px wide.
- Static site, deploy-ready (no deployment, no accounts, no backend).

Out of scope for v1 (design so they can be added later without rework):
- User accounts, cloud sync, leaderboards (later: Supabase or similar).
- Payments, CMS (Content Management System), comments.
- More topics: show these as locked "Coming soon" cards on the dashboard: *Evals and Observability*, *AI Security*, *Auth and Identity*, *System Design*.

## 3. Tech stack (decided — do not re-litigate in `/speckit.plan`, just justify)

| Concern | Choice | Why |
|---|---|---|
| Framework | **Astro 5** (static output) with **React 19 islands** | Content-heavy site with islands of interactivity; ships near-zero JS for prose |
| Language | TypeScript, `strict: true` | |
| Content | **Astro Content Collections** with **Zod** schemas, MDX (Markdown + JSX) for module bodies | Build fails on malformed content |
| Styling | Tailwind CSS v4 + CSS variables for theme tokens | |
| Node diagrams | **React Flow** (`@xyflow/react`) driven by a JSON diagram spec | Pan/zoom, clickable nodes, step-through animation |
| Formula widgets / charts | Plain SVG + D3 scales (`d3-scale`, `d3-shape`) in React | Small, precise, testable |
| Animation | `motion` (Framer Motion), respecting `prefers-reduced-motion` | |
| State across islands | `nanostores` + `@nanostores/persistent` (localStorage) | Shared state between independent islands |
| Code blocks | Astro's built-in Shiki highlighting | |
| Unit tests | Vitest | |
| E2E + accessibility | Playwright + `@axe-core/playwright` | |
| Lint/format | ESLint + Prettier | |
| Hosting target | Cloudflare Pages or Vercel (static `dist/`) | Free tier, custom domain later |

## 3A. Design direction and taste (STRICT)

### Art direction: "The architect's drafting table"
The app should feel like a beautifully kept engineering notebook crossed with a modern technical publication. It should not look like a SaaS landing template.

- **Surfaces**: Light theme is warm drafting paper (off-white, e.g. `#F6F3EC`) with a faint 8 px drafting grid that appears only behind diagrams. Dark theme is deep blueprint ink (e.g. `#0E1622`), not pure black and not purple. Both themes are designed deliberately; neither is an inverted copy of the other.
- **Colour**: Use ink neutrals plus **one** signal accent (vermilion/drafting orange, e.g. `#E4572E`) for focus, progress and "you are here". Diagram semantics (data, control, guard, store) use a small, muted, colour-blind-safe set of 4 hues, always paired with a second cue (line style or shape). No other colours.
- **Typography** (self-hosted, OFL-licensed): an editorial serif for headings (e.g. Fraunces or Newsreader), a precise grotesk for body (e.g. IBM Plex Sans or Geist), and a monospace for labels, formulae variables, XP numbers and annotations (e.g. JetBrains Mono or IBM Plex Mono). Use a real type scale (e.g. 1.25 ratio), 60-72 character line length, hanging punctuation where supported, tabular numbers for all stats.
- **Diagrams as the hero**: drawn like technical blueprints, with hairline strokes, dimension-line style annotations, small mono callouts, and edges that "ink in" (stroke-dashoffset) when a step plays. The diagram is the most beautiful thing on every page.
- **Gamification with taste**: rewards borrow from the architect's world, not from mobile games. Badges are **embossed seals/stamps** that press in with a short spring when earned. The progress bar is a **drafting scale/ruler** with tick marks per module. Levels are **drawing ranks** with roman-numeral plates. The streak is an ink mark per day on a small calendar strip. XP counts up with tabular mono digits. Confetti is replaced by a single, satisfying "stamp" moment plus a soft paper-grain burst; at most one celebration per action.
- **Motion**: purposeful only, 120-320 ms, custom easing (e.g. `cubic-bezier(0.2, 0.8, 0.2, 1)`), springs for stamps only. Nothing loops idly. `prefers-reduced-motion` gets a fully designed still version.
- **Layout**: an editorial grid with asymmetric layouts, generous whitespace and a sticky margin column for definitions and glossary notes (like footnotes in a good book). Mobile is designed on its own, not merely stacked.
- **Delight details** (pick ~6, do them well): keyboard shortcuts with a `?` cheat-sheet; a command palette (`⌘K`/`Ctrl+K`) to jump to any module or term; hovering a term highlights where it appears in the diagram; "Explain it like an interview" toggle that collapses a section to its 60-second answer; a "you are here" marker on the topic path; a beautiful empty/zero state for a new learner; a printable formula sheet with print CSS.
- **Copy voice**: a senior architect who respects the reader: plain, specific, confident, occasionally dry and witty. Concrete numbers and named systems instead of adjectives.

### Ban list (anything here is a defect)
- Purple-to-blue or rainbow gradients, mesh/aurora backgrounds, glassmorphism, neon glow, heavy drop shadows, 3D blobs.
- Sparkle ✨ icons, robot/brain/circuit-board imagery, stock illustrations, AI-generated images, emoji used as UI icons.
- The template hero ("Unlock the power of AI", "Master X today"), the row of three identical icon cards, fake testimonials, fake user counts, fake logos.
- Words in UI copy or lesson text: *unlock, unleash, elevate, supercharge, seamless(ly), delve, embark, journey, game-changer, cutting-edge, revolutionize, harness, in today's fast-paced world, it's important to note, dive deep/deep dive, tapestry, realm, robust* (in marketing sense), *leverage* (as a verb).
- Filler content: lorem ipsum, "Coming soon" body text inside modules, generic examples with no numbers or named systems, every list exactly three bullets.
- Default-looking UI kits (unstyled shadcn defaults, Bootstrap look), Inter-only typography, everything centred, `rounded-2xl` on everything.
- Toasts for every action, modals for things that could be inline, cartoon trophies, slot-machine/loot-box mechanics, guilt-trip streak notifications.

### How taste is enforced
- `/styleguide` route: tokens, type scale, colour, components, diagram primitives, badge seals, progress ruler, in both themes. It is built first (feature 001) and everything else uses it.
- `npm run slop:check`: scans `src/` content and UI strings for the banned words and phrases (case-insensitive, whole-word), flags gradient utilities, `backdrop-blur`, emoji in components, and colours outside the token set. Exits non-zero on any hit (allowlist file for true positives, each with a reason).
- Visual review loop: Playwright captures screenshots of dashboard, topic path, a module reader (with diagram mid-step), glossary, profile and styleguide at 390 px, 834 px and 1440 px, in light and dark, into `docs/screenshots/`. Claude must **open and look at every screenshot**, critique it against this section (hierarchy, spacing rhythm, typography, contrast, alignment, anything on the ban list), fix the issues, re-capture, and log each round in `docs/design-review.md` (at least two rounds).

## 4. The fixed module structure (the pedagogy — enforced by schema)

Every module renders these sections **in this order**. A section may be short, never missing (except where marked optional).

1. **Problem** — the real pain this solves, with one concrete scenario (prefer FinTech or a named company).
2. **Mental model** — one analogy or framing that makes it click, in plain words.
3. **Diagram** — at least one interactive diagram (section 6). Detailed renderings: boxes, lanes, colour, labelled flows — never bare line-and-dot sketches. Every diagram has a "Read as text" toggle that gives the same content as an ordered description.
4. **Rules and formulae** — *required for Golden dataset modules; optional elsewhere.* For every formula: the formula; every variable with **how it is spoken aloud** (e.g. `SE(Δ)` = "standard error of delta", `p̂` = "p-hat"), what it means and its role; the whole formula once in plain words; a worked example. Key formulae get an interactive widget (sliders, presets, live readouts). One letter = one meaning within a module.
5. **Trade-offs** — a comparison table (option, when it wins, when it loses, cost) plus "when to revisit this decision".
6. **Failure and attack modes** — what breaks in production and how an attacker abuses it; each with detection and mitigation.
7. **Interview Q&A** — 5-8 questions, tagged `basic | intermediate | architect`, with a model answer that can be said aloud in about 60-90 seconds.
8. **Checkpoint quiz** — 5 multiple-choice questions, one correct option each, an explanation for each, plausible distractors. Pass mark 70% (4/5).

Cross-cutting content rules:
- **Full forms on first use in every module**: "HNSW (Hierarchical Navigable Small World)", "BM25 (Best Matching 25)", "HITL (Human-in-the-Loop)". The glossary entry is linked on hover/focus.
- **Crisp definitions**: each new term gets a one- or two-sentence definition when introduced ("What is precision? The share of retrieved items that are relevant."). These also feed the global glossary.
- **Code snippets** where they help (Python for AI/data, TypeScript or Java where natural), short and runnable-looking, with a one-line caption.
- **Real-life use case** box in every module.
- **Accuracy**: no invented statistics, benchmarks or quotes. Anything that changes fast (framework versions, protocol revisions, OWASP lists) goes in a `volatileFacts` list in frontmatter with an "as of" month, and renders as a small "Check before your interview — as of <month>" note.
- Estimated reading time per module: 15-30 minutes.

### Content schema (Zod, in `src/content.config.ts`)

```ts
// Sketch — refine in /speckit.plan, keep the shape
const module = z.object({
  topic: z.enum(['rag', 'multi-agent', 'golden-dataset']),
  order: z.number().int().positive(),
  title: z.string(),
  summary: z.string().max(200),
  estMinutes: z.number().int().min(5).max(45),
  keyTopics: z.array(z.string()).min(3),
  glossary: z.array(z.object({
    term: z.string(), fullForm: z.string().optional(), definition: z.string(),
  })).min(3),
  diagrams: z.array(z.string()).min(1),          // ids of diagram specs or widget ids
  hasFormulae: z.boolean(),
  formulae: z.array(z.object({
    id: z.string(), latex: z.string(), spoken: z.string(), plainWords: z.string(),
    variables: z.array(z.object({ symbol: z.string(), spoken: z.string(), meaning: z.string(), example: z.string() })),
    widget: z.string().optional(),
  })).default([]),
  interviewQA: z.array(z.object({
    q: z.string(), a: z.string(), level: z.enum(['basic', 'intermediate', 'architect']),
  })).min(5),
  quiz: z.array(z.object({
    id: z.string(), prompt: z.string(), options: z.array(z.string()).min(3).max(5),
    correctIndex: z.number().int(), explanation: z.string(),
  })).length(5),
  volatileFacts: z.array(z.object({ fact: z.string(), asOf: z.string() })).default([]),
});
// Refinements: golden-dataset modules must have hasFormulae=true and formulae.length>=1;
// correctIndex < options.length; quiz ids unique.
```

The MDX body uses section components so order is checkable: `<Problem>`, `<MentalModel>`, `<DiagramBlock id="…">`, `<Formulae>`, `<TradeOffs>`, `<FailureModes>`, `<InterviewQA>`, `<Checkpoint>`. A build-time check (script or remark plugin) fails the build if a module's sections are missing or out of order.

## 5. Topics and modules

Content lives in `src/content/modules/<topic>/<NN>-<slug>.mdx`.

### Topic 1 — RAG (Retrieval-Augmented Generation)
| # | Module | Key topics | Primary diagram |
|---|---|---|---|
| 1 | Naive RAG | Core loop, embeddings, vector search, RAG vs fine-tuning vs long-context | Two-phase architecture: ingestion and query pipelines meeting at the vector database (step-through) |
| 2 | Chunking and preprocessing | Fixed, recursive, semantic, structure-aware chunking; parent-document ("small-to-big") | **Widget**: chunk-size and overlap sliders over a sample policy document, chunks highlighted, token counts live |
| 3 | Embeddings and vector databases | pgvector, Pinecone, Weaviate, Milvus, Qdrant; HNSW, IVF (Inverted File index) | **Widget**: HNSW layers — step through greedy search from top layer to bottom |
| 4 | Retrieval mechanics | Dense vs sparse (BM25), hybrid search, re-ranking with cross-encoders, MMR (Maximal Marginal Relevance) | Hybrid pipeline (dense + sparse → RRF → cross-encoder) + **Widget**: RRF (Reciprocal Rank Fusion) calculator, score = Σ 1/(k + rank), k slider |
| 5 | Advanced RAG patterns | HyDE (Hypothetical Document Embeddings), multi-query, Self-RAG, CRAG (Corrective RAG), Agentic RAG with LangGraph | CRAG self-correction loop with branch choices |
| 6 | GraphRAG | Knowledge graphs + retrieval, entity/relationship reasoning | Entity graph revealing a hidden shared owner across two accounts (click to expand hops) |
| 7 | Multi-modal RAG | Images, tables, charts, audio; ColPali, late interaction, layout-aware chunking | Parse-and-describe path vs native visual path, converging at query time |
| 8 | Evaluation | RAGAS, faithfulness, context precision/recall, golden datasets, human-in-the-loop | Evaluation map + **Widget**: pick retrieved docs, see precision@k and recall@k live |
| 9 | Observability | LangSmith tracing, production monitoring, drift and regression detection | Observability loop: traced request → telemetry → monitors → failures promoted to golden set |
| 10 | Enterprise deployment | Multi-tenant isolation, PII (Personally Identifiable Information) redaction, compliance-grade architecture | Enterprise request path: gateway → PII redaction → isolated retrieval → LLM → output guard + audit log |
| 11 | Performance and cost | Semantic caching, quantization, batching, model routing, token economics | **Widget**: cost funnel — cache hit-rate and routing sliders → cost per 1,000 queries |
| 12 | System design drill (boss) | Timed "design a RAG system for X" | Reference architecture: multi-tenant compliance copilot (async ingestion lane + sync query lane) |

### Topic 2 — Multi-agent architecture
| # | Module | Key topics | Primary diagram |
|---|---|---|---|
| 1 | Agent fundamentals and why multi-agent | Agent loop, tools, single vs multi-agent, when *not* to go multi | Agent loop; single agent vs supervisor (AML investigation example) |
| 2 | Orchestration patterns | Supervisor, hierarchical, sequential, parallel fan-out/fan-in, router, swarm/handoff, debate/critic | **Widget**: pattern explorer — switch pattern, animate message flow, see latency/cost badges |
| 3 | State, memory and context engineering | Shared vs private state, reducers, checkpointing, short/long-term memory, compaction | Checkpoint timeline: resume, time travel, fork |
| 4 | Tools and protocols | Function calling, tool design, MCP (Model Context Protocol), A2A (Agent-to-Agent protocol), tool gateway | MCP host-client-server architecture; MCP vs A2A boundaries |
| 5 | Frameworks | LangGraph, CrewAI, Microsoft Agent Framework, OpenAI Agents SDK, Claude Agent SDK, build vs buy | Framework landscape map (control vs batteries included) |
| 6 | Planning, reasoning and reliability | ReAct, plan-and-execute, reflection, retries, circuit breakers, idempotency, sagas, HITL | **Widget**: error compounding — per-step success p and steps n → end-to-end success pⁿ |
| 7 | Security and guardrails | Prompt injection, lethal trifecta, Rule of Two, OWASP (Open Worldwide Application Security Project) Agentic Top 10, least agency, sandboxing | Threat model with trust zones; trifecta Venn (toggle capabilities) |
| 8 | Evaluation | Outcome vs trajectory vs component evals, pass@k vs pass^k, graders, simulated users, CI (Continuous Integration) gates | **Widget**: pass@k vs pass^k chart with p and k sliders |
| 9 | Observability | Distributed tracing across agents (LangSmith, OpenTelemetry), loop detection, cost attribution | Trace waterfall across agents with a detected loop highlighted |
| 10 | Performance and cost | Token multiplication, parallelism, caching, model routing, budgets, kill switches | **Widget**: token multiplication — agents × rounds × context → tokens and cost per task |
| 11 | Deployment | Durable execution (Temporal-style), queues (Kafka), async workers, Kubernetes, multi-tenancy, versioning | Durable workflow with crash-and-resume step-through |
| 12 | Enterprise reference architectures | AML investigation, SDLC (Software Development Life Cycle) agents, support copilots; GDPR, PSD2, AMLD6 | AML investigation multi-agent reference architecture |
| 13 | System design drill (boss) | Timed "design a multi-agent system for X" | Drill canvas with rubric |

### Topic 3 — Golden datasets
| # | Module | Key topics | Primary diagram |
|---|---|---|---|
| 1 | Foundations | What a golden dataset is; golden vs training/validation/test vs benchmark | Golden dataset in the evaluation loop |
| 2 | Anatomy of a record | Input, expected output, reference context, grading spec, metadata, slice tags; task types | Exploded record: click each field |
| 3 | Sourcing and building | Production logs, SME (Subject Matter Expert) authoring, synthetic, adversarial, cold start | Sourcing and curation pipeline |
| 4 | Labeling quality | Guidelines, Cohen's kappa, adjudication, label noise, LLM-assisted labeling | Labeling loop + **Widget**: Cohen's kappa calculator (2×2 agreement table) |
| 5 | Coverage and sampling | Stratified sampling, slices, edge cases, statistical power, confidence intervals | **Widget**: margin of error vs n (z, p, n sliders) + **Widget**: z-score bell curve (presets 90/95/99%) |
| 6 | Metrics and graders | Exact match, rules, LLM-as-judge calibration, per-slice metrics, critical-field recall | Grader ladder (cheap/strict → costly/flexible) |
| 7 | Versioning, splits and governance | Dev vs held-out split, contamination, lineage, DVC (Data Version Control), ownership | Versioned dataset and splits with run record |
| 8 | Regression gates and the flywheel | CI gates, Wilson floors, paired non-inferiority, MDE (Minimum Detectable Effect), repeat runs | **Widget**: Wilson lower bound + paired non-inferiority calculator; gate-suite flywheel |
| 9 | Drift and maintenance | Input/concept/label/model drift, PSI (Population Stability Index), saturation, stale rate | **Widget**: PSI calculator with distribution sliders |
| 10 | Enterprise concerns | Multi-tenant models, PII vault, k-anonymity, residency, RBAC (Role-Based Access Control), GDPR erasure | **Widgets**: per-tenant sample size; k-anonymity grid; erasure time budget |
| 11 | FinTech reference design | Golden datasets for AML alerts, cash-insight numeric grounding, contract extraction | AML alert golden-set architecture |
| 12 | System design drill (boss) + formula cheat sheet | Timed "design the evaluation dataset strategy for X"; all formulae on one page | Drill canvas with rubric; printable formula sheet |

### Worked examples — use these exact numbers as widget defaults AND as unit-test fixtures
- Wilson lower bound: 130/139 correct → point estimate 93.5%, 95% lower bound ≈ 88.2% (fails a 90% floor).
- Paired non-inferiority: n=556, b=12 regressions, c=20 fixes → Δ = (c−b)/n = +1.44 points, SE ≈ 1.02, one-sided lower bound ≈ −0.23 → pass at a 1-point margin. With b=25, c=15 → Δ = −1.80, lower bound ≈ −3.67 → fail.
- PSI: payment mix SEPA credit transfer 40→25%, card 30→30%, SWIFT 20→20%, SEPA Instant 10→25% → contributions 0.0705 + 0 + 0 + 0.1374 → PSI ≈ 0.208 (moderate, 0.10-0.25).
- Per-tenant sample size n_t = ⌈z²·p(1−p)/E²⌉: z=1.96, p=0.90, E=0.10 → 35; E=0.05 → 139; 20 tenants → 700 vs 2,780 cases.
- Erasure budget: locate 3 + purge 2 + derived 5 + verify 4 = 14 days; buffer vs 30-day limit = 16 days.
- z-scores: 95% two-sided 1.96; one-sided 95% 1.645; 99% two-sided 2.576.
- Error compounding: 0.95¹⁰ ≈ 0.599.
- pass^k = p^k; pass@k = 1 − (1 − p)^k (independent trials).
- RRF: score(d) = Σ_lists 1/(k + rank_d), default k = 60.

## 6. Diagram system ("diagrams as data")

Two kinds, both registered by id in `src/diagrams/registry.ts`:

1. **Flow diagrams** — a JSON/TS spec rendered by one generic `<FlowDiagram>` React Flow component:
   ```ts
   type DiagramSpec = {
     id: string; title: string; description: string;      // description = "Read as text" fallback
     lanes?: { id: string; label: string; color: Token }[];
     nodes: { id: string; label: string; kind: 'service'|'store'|'model'|'queue'|'actor'|'guard'|'external';
              lane?: string; x: number; y: number; detail: string; glossaryTerm?: string }[];
     edges: { id: string; from: string; to: string; label?: string; style?: 'sync'|'async'|'data'|'control' }[];
     steps?: { id: string; title: string; highlight: string[]; narration: string }[];  // step-through
   };
   ```
   Behaviour: click/Enter on a node opens a detail panel; Prev/Next/Play step-through highlights nodes and edges with narration; legend; fit-to-view; keyboard navigation (Tab through nodes, arrow keys for steps); `prefers-reduced-motion` disables edge animation.
2. **Widgets** — hand-built React components for formulae and simulations (sliders, presets, live readouts). Pure calculation logic lives in `src/lib/formulae/*.ts` with unit tests using the worked examples in section 5.

Interaction completion: a diagram counts as "explored" when the learner reaches the last step (flow) or changes at least two inputs and views a preset (widget). This fires an XP event.

## 7. Gamification and progress

All state is local (`localStorage` via nanostores, key `lq:progress:v1`, with a schema version and a migration function). The XP engine is a **pure, idempotent reducer**: `apply(state, event) → { state, rewards[] }`. Each event has a deterministic id (e.g. `quiz:rag-04:pass`), so replaying an event never double-awards.

| Event | XP |
|---|---|
| Section read (scrolled into view ≥ 5 s, once per section) | +5 |
| Diagram explored | +20 |
| Quiz answer correct (first attempt only counts) | +10 each |
| Quiz perfect 5/5 | +25 bonus |
| Module complete | +50 |
| Boss drill submitted (self-scored rubric) | +100, plus score/32 × 100 |
| Daily quest done | +30 |

- **Module complete** = all sections seen + every diagram in the module explored + checkpoint quiz ≥ 70%.
- **Topic progress bar** = completed modules / total modules (also shows "x of y" and a per-module dot row: not started / in progress / done). Visible on the dashboard card, the topic page header, and a slim bar in the module reader. Module-level bar = sections seen / 8.
- **Levels** (cumulative XP): 0 Prompt Apprentice · 300 Context Crafter · 800 Retrieval Ranger · 1,600 Agent Wrangler · 3,000 Eval Sentinel · 5,000 AI Architect. Each rank has a roman-numeral plate. A level-up shows the new plate in place, with no blocking modal.
- **Streak**: consecutive local days with ≥ 1 XP event. Earn one streak freeze per 7-day streak (max 2). Show it as ink marks on a small calendar strip plus a count in the header. No flame icon and no guilt-trip copy.
- **Daily quest**: one rotating quest per day, deterministic from the date (e.g. "Explore 2 diagrams", "Pass a quiz with 5/5", "Read a Rules and formulae section").
- **Badges** (at least 15), e.g.: First Retrieval (RAG M1), Chunk Norris (RAG M2), Fusion Reactor (RRF widget hits the target ranking), Supervisor (multi-agent M2), Trifecta Breaker (MA M7 quiz 5/5), Kappa Keeper (GD M4), Gatekeeper (GD M8), Drift Hunter (GD M9), Topic Master ×3, Polymath (all three topics), Streak 7, Streak 30, Perfectionist (10 perfect quizzes), Architect's Eye (all diagrams in a topic explored), Boss Slayer (any boss drill ≥ 24/32).
- **Topic path page**: modules shown as a vertical "path" with stars (0-3 per module: complete, quiz perfect, all diagrams). No hard locks — every module is open — but "Recommended next" is highlighted. The boss drill unlocks when ≥ 75% of the topic's other modules are complete.
- **Boss drill**: a scenario prompt, a 45-minute timer (pausable), a notes area, a reference architecture revealed after submit, and a self-score rubric of 8 criteria × 1-4 = 32. Rubric criteria per topic are in section 8.
- **Profile page**: level, XP history chart (last 30 days), badges (earned + locked with hint), stats, **Export progress (JSON)** and **Import progress** with validation, and Reset (with confirm).
- Celebrations follow section 3A: a seal "stamps" in on module complete or badge earned, the ruler fills to the next tick, and XP counts up in mono digits. No confetti and no toast stream; XP gains show as one quiet inline counter near the action. A designed still version is used under `prefers-reduced-motion`.

## 8. Boss drill rubrics (score each 1-4)

Shared shape: 1 Requirements and scoping · 2 Estimation · 3 Architecture soundness · 4 Depth and trade-offs · 5 Security and compliance · 6 Evaluation and observability · 7 Cost and latency · 8 Communication and prioritization. Topic-specific prompts under each criterion:
- RAG: cost of a wrong answer, freshness; tenant isolation, ACLs (Access Control Lists), PII, residency; golden set, regression gate; caching and routing.
- Multi-agent: autonomy level; orchestration justified; least privilege per agent, injection defence, HITL; trajectory + outcome evals, loop detection; budget per agent, kill switches.
- Golden dataset: what decisions the dataset gates; dataset size, labeling cost, confidence-interval width; sourcing, versioning, CI pipeline; grader calibration, slices, leakage; labeling budget, refresh cadence.

## 9. Pages and routes

- `/` Dashboard: hero, level + XP bar, streak, daily quest, three topic cards with progress bars and "Continue" button, locked "Coming soon" cards.
- `/topics/[topic]` Topic path page.
- `/topics/[topic]/[module]` Module reader: left section nav with ticks, sticky slim progress bar, content, checkpoint quiz, "Next module" CTA.
- `/glossary` All terms from all modules, searchable, grouped A-Z, full forms shown, linking back to the module.
- `/profile` Badges, stats, export/import/reset.
- `/about` What this is, how progress is stored (locally, nothing sent anywhere), credits.
- 404 page.

## 10. Non-functional requirements

- Accessibility: WCAG 2.1 AA. Diagrams keyboard-operable, visible focus, "Read as text" alternative, colour never the only signal, contrast checked in both themes. Zero serious/critical axe violations on every page type.
- Performance: prose pages ship no JS except islands; Lighthouse performance ≥ 90 on the module reader (mobile) as a target.
- Privacy: no analytics, cookies or third-party requests in v1. Fonts self-hosted.
- SEO: per-page title/description, Open Graph tags, sitemap, `robots.txt`.
- Rename-safe: app name, tagline, domain and colours in `src/config/site.ts`.

## 10A. Security (STRICT — top engineering concern)

v1 is a static site with no backend, but it still processes untrusted input (imported progress files, localStorage, URL parameters), ships third-party code (npm packages), and will be public. Secure it as if it already had users.

### Threat model
Write `docs/security/threat-model.md` first, using STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege). Cover the assets (learner progress, site integrity, reputation), the trust boundaries (browser ↔ static host, imported file ↔ app, localStorage ↔ app, npm registry ↔ build), the threats, and the control that addresses each. Keep it in sync with the code.

### Required controls
1. **Content Security Policy (CSP)**, strict, sent both as headers (`public/_headers` for Cloudflare Pages and `vercel.json`) and as a `<meta>` tag for local preview: `default-src 'self'; script-src 'self'` (hashes only if Astro emits inline scripts, using Astro's built-in CSP support if the installed version has it; never `'unsafe-inline'` or `'unsafe-eval'` for scripts); `style-src 'self'` (hashes allowed if needed); `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'none'`; `frame-ancestors 'none'`; `upgrade-insecure-requests`.
2. **Security headers**: `Strict-Transport-Security: max-age=63072000; includeSubDomains`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `X-Frame-Options: DENY`; `Cross-Origin-Opener-Policy: same-origin`; `Cross-Origin-Resource-Policy: same-origin`; `Permissions-Policy` denying camera, microphone, geolocation, payment, usb, interest-cohort and similar.
3. **Zero third-party requests at runtime**: no CDNs, analytics, external fonts or embeds. Enforced by a Playwright test that fails on any request to a non-same origin, and on any `securitypolicyviolation` event.
4. **No HTML injection sinks**: no `dangerouslySetInnerHTML`, `innerHTML`, `set:html`, `eval`, `new Function` or `document.write`, except in an explicitly allowlisted, reviewed file. Enforced by ESLint (`eslint-plugin-security`, `eslint-plugin-no-unsanitized`, plus `no-restricted-syntax` rules). Only author-controlled MDX is rendered as HTML.
5. **Untrusted input handling** (progress import, localStorage reads, URL/query parameters, hash fragments):
   - Size limit for imports (256 KB), JSON only, parsed with a reviver that drops `__proto__`, `constructor` and `prototype` keys.
   - Validated with a **strict** Zod schema (unknown keys rejected, string lengths and array sizes bounded, numbers finite and clamped).
   - **Never trust stored totals**: XP, levels, badges and completion are **recomputed** from the event log against the known content catalogue; unknown module, diagram or badge ids are dropped. A tampered file can at most claim things that are possible.
   - Imported or stored strings are rendered as text only, never as HTML, URLs or CSS.
   - Corrupt localStorage resets safely to an empty state with a clear, non-alarming message (and offers to download the corrupt blob for debugging).
   - Query parameters are allowlisted and validated; no open redirects; no user-controlled `href`/`src`.
6. **No secrets anywhere**: no API keys or tokens in the repo, build or client. `secretlint` (or `gitleaks` if available) runs in CI and as a pre-commit hook.
7. **Supply chain**: as few dependencies as possible, each justified in `plan.md`; exact versions pinned; lockfile committed; installs via `npm ci`; `npm audit --audit-level=high` reports 0 high/critical; licences checked (permissive only: MIT, Apache-2.0, BSD, ISC, OFL for fonts); Renovate or Dependabot config with grouped weekly updates; generate an SBOM (Software Bill of Materials) in CycloneDX format at build.
8. **CI hardening** (`.github/workflows/ci.yml`, not run against a remote in this build): `permissions: contents: read` by default; third-party actions pinned to full commit SHAs; no `pull_request_target`; jobs for lint, typecheck, test, e2e, slop:check, security:check, audit and secret scan.
9. **Links**: all external links get `rel="noopener noreferrer"` and show a small external-link marker.
10. **Disclosure**: `SECURITY.md` (how to report a vulnerability) and `public/.well-known/security.txt` (RFC 9116) with a placeholder contact for the owner to fill in.
11. **Privacy is security**: no cookies, no fingerprinting, no tracking; the About page states exactly what is stored locally and how to delete it.
12. **Future backend readiness**: `docs/security/future-backend.md` notes what is required before accounts or leaderboards ship: OWASP ASVS (Application Security Verification Standard) Level 2, authentication via a managed provider, server-side recomputation of scores, rate limiting, and leaderboard anti-cheat.

### `npm run security:check`
One script that runs: ESLint security rules, `npm audit --audit-level=high`, the licence check, the secret scan, a check that `public/_headers` and `vercel.json` contain every required header and CSP directive, and a grep that no HTML-injection sinks exist outside the allowlist. It exits non-zero on any failure.

### Security tests (Vitest + Playwright)
- Import: oversized file rejected; non-JSON rejected; `__proto__` payload does not pollute `Object.prototype`; unknown keys rejected; inflated XP (e.g. 999999) is recomputed to the real value; unknown badge ids dropped; a `<script>`/`<img onerror>` string in any field renders as inert text.
- localStorage: corrupt or tampered value resets safely without a crash.
- Runtime: zero cross-origin requests and zero CSP violations across the main learner journey.

## 11. Spec-Driven Development plan (GitHub Spec Kit)

Setup:
```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init --here --integration claude     # older Spec Kit versions: --ai claude
specify check
```

Run the full cycle for **three features, in order**, each on its own Spec Kit feature branch, merging to `main` when done:
1. `001-platform-core` — threat model and security baseline (CSP, headers, lint rules, safe storage layer) **first**, then the design system and `/styleguide`, then the Astro shell, theme, content collections + schema + section-order check, module reader, diagram engine (FlowDiagram + widget registry), glossary, progress store, topic progress bars. Includes RAG module 1 as the end-to-end proof.
2. `002-gamification` — XP engine, levels, streaks, daily quest, badges, stars, quizzes scoring, boss drill with rubric and timer, profile with export/import/reset, celebrations.
3. `003-content-packs` — all 37 modules' content and their diagrams/widgets for the three topics.

For each feature run: `/speckit.specify` → `/speckit.clarify` → `/speckit.plan` → `/speckit.checklist` → `/speckit.tasks` → `/speckit.analyze` → `/speckit.implement`.
- `/speckit.constitution` runs once, first, seeded from section 12.
- During `/speckit.clarify`, answer questions yourself from this BRIEF and record them in the spec's Clarifications section. Only stop and ask the human for a decision this BRIEF cannot answer and that is expensive to undo.
- `/speckit.analyze` must report no CRITICAL issues before `/speckit.implement`.
- Tests for pure logic (XP engine, streaks, progress, formulae) are written before the implementation (red → green).

## 12. Constitution seed (for `/speckit.constitution`)

0a. **Security first** — untrusted input is validated and recomputed, never trusted; strict CSP; zero third-party requests; no injection sinks; minimal, pinned, audited dependencies; no secrets. A security control is never traded for a feature.
0b. **Taste over volume** — one art direction (section 3A), nothing from the ban list, every screen reviewed from real screenshots; specific copy, no filler.
1. **Visual-first learning** — every module has ≥ 1 interactive diagram; diagrams are detailed renderings with a text alternative.
2. **Fixed pedagogy** — the 8-section order in section 4 is mandatory and enforced at build time.
3. **Clarity** — full forms on first use per module; crisp definitions for every new term; formulae with spoken names, plain-words reading and a worked example.
4. **Content as data** — content lives in validated collections; components never hard-code lesson text; diagrams are specs, not bespoke code, unless they are formula widgets.
5. **Accuracy over volume** — no invented statistics or quotes; fast-changing facts carry an "as of" date.
6. **Static-first and private** — no backend, no tracking; progress is local and exportable.
7. **Accessible by default** — WCAG 2.1 AA, keyboard-operable diagrams, reduced-motion support.
8. **Test-first for logic** — pure functions for XP, progress and formulae, unit-tested with the worked examples; E2E for the core learner journey.
9. **Simplicity** — every dependency is justified in `plan.md`; no premature backend, auth or CMS.
10. **Performance budgets** — islands only where interaction exists.

## 13. Acceptance criteria (Definition of Done for v1)

1. `npm run build` exits 0 and produces a static `dist/`.
2. `npm run lint` and `npm run typecheck` exit 0.
3. `npm test` (Vitest) exits 0; covers XP engine idempotency, level thresholds, streaks across day boundaries and freezes, progress completion rules, every formula function against the worked examples in section 5.
4. `npx playwright test` exits 0; covers: open dashboard → open RAG M1 → read all sections → explore the diagram → pass the quiz → topic progress bar shows 1/12 → reload → still 1/12; export then import progress round-trips; axe finds zero serious/critical violations on dashboard, topic page, module reader, glossary, profile (light and dark).
5. `npm run content:check` prints module counts **RAG 12, Multi-agent 13, Golden dataset 12 (total 37)**, confirms every module has all required sections in order, ≥ 1 diagram, 5 quiz questions, ≥ 5 interview questions, ≥ 3 glossary terms, and every golden-dataset module has formulae; exits non-zero otherwise.
6. Every widget listed in section 5 exists and is registered.
7. Spec Kit artefacts exist for 001, 002, 003 under `specs/` (spec.md, plan.md, tasks.md, checklists) with every task in tasks.md checked off; the constitution exists at `.specify/memory/constitution.md`.
8. `README.md` explains local dev, scripts, content authoring (how to add a module, a diagram spec, a widget, a new topic), deployment to Cloudflare Pages/Vercel, and how to rename the app.
9. `CLAUDE.md` captures project conventions for future sessions.
10. A final `REPORT.md` lists what was built, test results, known gaps, and content items that need human expert review.
11. `npm run security:check` exits 0; the security tests in section 10A pass; `docs/security/threat-model.md`, `docs/security/future-backend.md`, `SECURITY.md` and `public/.well-known/security.txt` exist.
12. `npm run slop:check` exits 0; `/styleguide` exists; `docs/design-review.md` records at least two screenshot review rounds covering every page type at 3 widths in both themes, with the fixes made.
