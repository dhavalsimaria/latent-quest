import { flow } from '../dsl';

export const goldenFlows = [
flow("gd-eval-loop", "The golden dataset in the evaluation loop", "A fixed set of cases is run through each candidate system, graded, and compared with the current one before release. Production failures feed new cases.", {
nodes: [
["gold", "Golden dataset", "store", 0, 0, "Curated inputs with agreed expected results."],
["sys", "System under test", "model", 1, 0, "A prompt, model or pipeline change."],
["grade", "Graders", "guard", 2, 0, "Rules, humans or a calibrated judge model."],
["score", "Scores by slice", "store", 3, 0, "Overall and per language, customer or risk group."],
["gate", "Ship decision", "guard", 3, 1, "Compare with the current system."],
["prod", "Production", "service", 2, 1, "The released system."],
["fail", "Failures", "queue", 1, 1, "Complaints, corrections, incidents."],
],
edges: ["data:gold>sys", "sys>grade", "grade>score", "score>gate", "gate>prod|pass", "prod>fail", "async:fail>gold|new cases"],
steps: [
["Run", "The same cases every time.", "gold sys"],
["Grade", "Turn outputs into evidence.", "sys grade score"],
["Decide", "A rule written before the run.", "score gate prod"],
["Learn", "Real failures become cases.", "prod fail gold"],
],
}),
flow("gd-record", "Anatomy of one record", "A record holds the input, the expected output, the context it may rely on, how to grade it and the tags that place it in slices.", {
nodes: [
["rec", "Record inv-0412", "store", 1, 1, "One case with a stable id and a version."],
["input", "Input", "external", 0, 0, "A scanned invoice in German, rotated a few degrees."],
["expect", "Expected output", "actor", 1, 0, "total 1,180.00 EUR; due date 2026-03-14; IBAN as printed."],
["ctx", "Reference context", "store", 2, 0, "The page region that justifies each value."],
["spec", "Grading spec", "guard", 0, 2, "Exact match on IBAN and total; dates normalised; vendor name fuzzy."],
["meta", "Metadata", "service", 1, 2, "Source, labeller, date, consent basis, dataset version."],
["tags", "Slice tags", "queue", 2, 2, "language:de, quality:scan, field-risk:critical."],
],
edges: ["data:input>rec", "data:expect>rec", "data:ctx>rec", "data:spec>rec", "data:meta>rec", "data:tags>rec"],
steps: [
["Input", "What the system receives, unaltered.", "input rec"],
["Truth", "What a correct answer contains.", "expect ctx rec"],
["Rules", "How to decide pass or fail.", "spec rec"],
["Bookkeeping", "Why the case can be trusted and filtered.", "meta tags rec"],
],
}),
flow("gd-sourcing", "Sourcing and curation pipeline", "Four sources pass through redaction, de-duplication and review before a case enters the dataset.", {
nodes: [
["logs", "Production logs", "external", 0, 0, "What users really send, sampled by slice."],
["sme", "Expert authoring", "actor", 0, 1, "Cases that matter and are rare."],
["synth", "Synthetic", "model", 0, 2, "Generated variations, reviewed before use."],
["adv", "Adversarial", "guard", 0, 3, "Attacks and traps written on purpose."],
["redact", "Redact PII", "guard", 1, 1, "Before anyone labels or stores."],
["dedup", "De-duplicate", "service", 2, 1, "Near-copies inflate scores."],
["review", "Expert review", "actor", 2, 2, "Accept, fix or reject."],
["set", "Dataset version", "store", 1, 2, "Frozen and recorded."],
],
edges: ["data:logs>redact", "data:sme>redact", "data:synth>redact", "data:adv>redact", "redact>dedup", "dedup>review", "review>set"],
steps: [
["Gather", "Four sources cover four blind spots.", "logs sme synth adv"],
["Clean", "Remove personal data and near-copies.", "redact dedup"],
["Judge", "A person admits each case.", "review set"],
],
}),
flow("gd-labeling", "The labelling loop", "A guideline is written, two people label the same cases, disagreement is measured, an expert adjudicates and the guideline is fixed.", {
nodes: [
["guide", "Guideline", "store", 0, 0, "Definitions, examples and the hard edges."],
["a", "Labeller A", "actor", 1, 0, "Works without seeing B."],
["b", "Labeller B", "actor", 1, 1, "Works without seeing A."],
["kappa", "Agreement check", "guard", 2, 0, "Raw agreement and kappa, per label."],
["adj", "Adjudicator", "actor", 3, 0, "Decides disagreements and records why."],
["gold", "Gold label", "store", 4, 0, "Stored with provenance."],
],
edges: ["guide>a", "guide>b", "data:a>kappa", "data:b>kappa", "kappa>adj|disagreements", "adj>gold", "control:adj>guide|fix wording"],
steps: [
["Instruct", "The guideline is the specification.", "guide a b"],
["Measure", "Independent labels make agreement meaningful.", "a b kappa"],
["Adjudicate", "One accountable decision.", "adj gold"],
["Improve", "Disagreement shows where the text is unclear.", "adj guide"],
],
}),
flow("gd-grader-ladder", "The grader ladder", "Graders ordered from cheap and strict to costly and flexible. Use the lowest rung that can judge the field correctly.", {
nodes: [
["exact", "Exact match", "guard", 0, 4, "IBANs, totals, ids after normalisation."],
["rules", "Rules and tolerance", "guard", 0, 3, "Dates, rounding, sets, schema validity."],
["sim", "Similarity", "service", 0, 2, "Names and short free text; needs a tuned threshold."],
["judge", "LLM judge", "model", 0, 1, "Explanations and tone, after calibration against people."],
["human", "Expert", "actor", 0, 0, "High stakes and disputed cases."],
],
edges: ["exact>rules|when formats vary", "rules>sim|when wording varies", "sim>judge|when meaning matters", "judge>human|when unsure"],
steps: [
["Start strict", "Cheap, repeatable, explainable.", "exact rules"],
["Loosen", "Accept legitimate variation.", "sim"],
["Judge", "A model can read meaning, and can be wrong.", "judge"],
["Escalate", "People decide what machines cannot.", "human"],
],
}),
flow("gd-versioning", "Versioned dataset, splits and run record", "Every dataset version is immutable and split into development and held-out parts. A run record pins everything needed to reproduce a score.", {
nodes: [
["v1", "Version 1.3", "store", 0, 0, "Frozen cases and labels."],
["v2", "Version 1.4", "store", 1, 0, "Adds cases and fixes labels, with a change log."],
["dev", "Development split", "store", 2, 0, "Open for debugging and prompt work."],
["held", "Held-out split", "guard", 2, 1, "Restricted; used only at the gate."],
["run", "Run record", "service", 3, 0, "Dataset, model, prompt, grader and code versions."],
["report", "Comparable score", "actor", 4, 0, "Two scores compare only when the dataset version matches."],
],
edges: ["v1>v2|change log", "data:v2>dev", "data:v2>held", "dev>run", "held>run", "run>report"],
steps: [
["Freeze", "A version never changes.", "v1 v2"],
["Split", "Some cases stay unseen.", "v2 dev held"],
["Record", "Reproducibility is a list of versions.", "run report"],
],
}),
flow("gd-flywheel", "The gate-suite flywheel", "Several gates run on each change. Failures and incidents add cases, so the suite grows where the system is weak.", {
nodes: [
["change", "Change proposed", "actor", 0, 0, "Prompt, model, retrieval or code."],
["smoke", "Smoke set", "guard", 1, 0, "Small and fast, on every commit."],
["gate", "Release gate", "guard", 2, 0, "Wilson floors and paired non-inferiority on critical fields."],
["ship", "Canary release", "service", 3, 0, "A small share of traffic first."],
["watch", "Monitoring", "service", 3, 1, "Corrections, complaints, drift."],
["add", "New cases", "queue", 2, 1, "Labelled and versioned."],
],
edges: ["change>smoke", "smoke>gate", "gate>ship", "ship>watch", "async:watch>add", "add>gate|grows"],
steps: [
["Fast check", "Catch obvious breakage early.", "change smoke"],
["Real gate", "Statistics decide, by rule.", "smoke gate ship"],
["Feed back", "The world supplies the next cases.", "watch add gate"],
],
}),
flow("gd-aml", "AML alert golden set", "Historical alerts, expert-written typologies and planted traps form three suites, each with its own metric and threshold.", {
nodes: [
["hist", "Closed alerts", "store", 0, 0, "Past decisions, re-reviewed because past labels can be wrong."],
["typ", "Typology cases", "actor", 0, 1, "Structuring, mule accounts, sanctions near-matches."],
["trap", "Injection traps", "guard", 0, 2, "Adverse-media text that tries to instruct the assistant."],
["redact", "Pseudonymise", "guard", 1, 1, "Stable pseudonyms keep relationships intact."],
["recall", "Recall suite", "service", 2, 0, "Missed true cases are the costly error."],
["ground", "Grounding suite", "service", 2, 1, "Every figure in a narrative must trace to a record."],
["safe", "Safety suite", "guard", 2, 2, "Zero tolerance."],
["gate", "Gate", "guard", 3, 1, "All three must pass."],
],
edges: ["data:hist>redact", "data:typ>redact", "data:trap>redact", "redact>recall", "redact>ground", "redact>safe", "recall>gate", "ground>gate", "safe>gate"],
steps: [
["Source", "History, expertise and attacks.", "hist typ trap"],
["Protect", "Pseudonyms before labelling.", "redact"],
["Three suites", "Different failures need different metrics.", "recall ground safe"],
["One decision", "No suite can be averaged away.", "gate"],
],
}),
flow("gd-drill-canvas", "Design drill canvas: golden datasets", "The order to answer a dataset design question, from the decision it serves to its upkeep.", {
nodes: [
["decide", "Decision it serves", "guard", 0, 0, "Which release or risk decision will this set inform?"],
["slices", "Slices and size", "service", 1, 0, "What must be measured separately, and how many cases each needs."],
["source", "Sources and labels", "actor", 2, 0, "Where cases come from, who labels, how agreement is checked."],
["grade", "Graders and gates", "guard", 2, 1, "Metric per field, thresholds, comparison method."],
["gov", "Governance", "store", 1, 1, "Versions, access, privacy, erasure, ownership."],
["keep", "Maintenance", "queue", 0, 1, "Drift checks, refresh, retirement."],
],
edges: ["decide>slices", "slices>source", "source>grade", "grade>gov", "gov>keep", "control:keep>decide|revisit"],
steps: [
["Purpose", "Name the decision first.", "decide"],
["Coverage", "Then what must be covered.", "slices source"],
["Judgement", "Then how pass is defined.", "grade"],
["Stewardship", "Then who keeps it true.", "gov keep"],
],
}),
];
