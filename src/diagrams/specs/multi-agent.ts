import { flow } from '../dsl';

export const maFlows = [
flow("ma-agent-loop", "The agent loop", "A model reads the goal and what it has seen, picks a tool call or a final answer, and repeats until done or stopped by a limit.", {
nodes: [
["goal", "Goal", "actor", 0, 0, "What the user wants, plus the rules the agent must keep."],
["model", "Model decides", "model", 1, 0, "Chooses the next action or says it is finished."],
["tool", "Tool call", "service", 2, 0, "A typed function: query transactions, fetch a case."],
["obs", "Observation", "store", 2, 1, "The tool result, appended to the context."],
["limit", "Budget and step limit", "guard", 1, 1, "Stops runaway loops."],
["done", "Answer", "actor", 3, 0, "The result, with what was done to reach it."],
],
edges: ["goal>model", "model>tool|act", "data:tool>obs", "data:obs>model|observe", "control:limit>model", "model>done|finish"],
steps: [
["Goal", "The loop starts with an objective.", "goal model"],
["Act", "The model asks for a tool.", "model tool"],
["Observe", "The result goes back into context.", "tool obs model"],
["Stop", "Finish, or be stopped.", "limit model done"],
],
}),
flow("ma-single-vs-supervisor", "One agent or a supervisor", "The same anti-money-laundering investigation as a single agent with every tool, and as a supervisor with narrow specialists.", {
lanes: [["one", "Single agent"], ["many", "Supervisor"]],
nodes: [
["alert", "AML alert", "queue", 0, 1, "An alert on unusual transfers."],
["solo", "One agent", "model", 1, 0, "All tools, one context. Simple to trace.", { lane: "one" }],
["sdraft", "Draft case", "store", 3, 0, "Fine when the steps are few and share context.", { lane: "one" }],
["sup", "Supervisor", "model", 1, 2, "Delegates and merges.", { lane: "many" }],
["hist", "History agent", "model", 2, 1, "Read-only ledger access.", { lane: "many" }],
["news", "Media agent", "model", 2, 3, "Reads untrusted web text; holds no customer data.", { lane: "many" }],
["mdraft", "Draft case", "store", 3, 2, "Built from cited findings.", { lane: "many" }],
],
edges: ["alert>solo", "solo>sdraft", "alert>sup", "sup>hist", "sup>news", "data:hist>mdraft", "data:news>mdraft"],
steps: [
["The task", "One alert needs evidence and a write-up.", "alert"],
["Single", "One context holds everything.", "solo sdraft"],
["Split", "Specialists get only what they need.", "sup hist news mdraft"],
],
}),
flow("ma-checkpoints", "Checkpoints: resume, time travel, fork", "State is saved after every step. A crashed run resumes from the last checkpoint, and an earlier one can be replayed or branched.", {
nodes: [
["c1", "1 Plan", "store", 0, 0, "State after planning."],
["c2", "2 Ledger read", "store", 1, 0, "State after the first tool call."],
["c3", "3 Crash", "guard", 2, 0, "The worker dies here. Nothing after checkpoint 2 was committed."],
["r3", "3 Resumed", "store", 2, 1, "A new worker loads checkpoint 2 and continues."],
["c4", "4 Draft", "store", 3, 1, "Normal completion."],
["f3", "3b Fork", "store", 2, 2, "Replay from checkpoint 2 with a changed prompt, to compare."],
],
edges: ["c1>c2", "control:c2>c3|fails", "async:c2>r3|resume", "r3>c4", "async:c2>f3|fork"],
steps: [
["Save", "Every step writes state.", "c1 c2"],
["Crash", "The process is lost, the state is not.", "c3"],
["Resume", "Work continues from the last good point.", "c2 r3 c4"],
["Fork", "The same past, a different choice.", "c2 f3"],
],
}),
flow("ma-mcp", "MCP host, client and server", "A host application runs one MCP client per server. A2A is a separate boundary between agents owned by different teams.", {
lanes: [["host", "Host application"], ["out", "Outside the host"]],
nodes: [
["user", "Analyst", "actor", 0, 0, "Talks to the host application.", { lane: "host" }],
["agent", "Agent and model", "model", 1, 0, "Decides which tool to call.", { lane: "host" }],
["client", "MCP client", "service", 2, 0, "One connection per server; carries tool lists and calls.", { lane: "host" }],
["gate", "Tool gateway", "guard", 2, 1, "Authorisation, allow-lists, argument checks, logging."],
["server", "MCP server", "service", 3, 1, "Exposes tools and resources for one system.", { lane: "out" }],
["core", "Core banking API", "store", 4, 1, "The system of record.", { lane: "out" }],
["peer", "Another team's agent", "external", 1, 2, "Reached through A2A: a task is handed over, not a function called.", { lane: "out" }],
],
edges: ["user>agent", "agent>client", "client>gate", "gate>server", "data:server>core", "async:agent>peer|A2A task"],
steps: [
["Host", "The application owns the conversation.", "user agent"],
["Tool call", "MCP carries a typed call to a server.", "agent client gate server core"],
["Agent handover", "A2A delegates a whole task to a peer.", "agent peer"],
],
}),
flow("ma-frameworks", "Framework landscape", "Frameworks placed by how much control they give against how much they decide for you. Positions are a teaching simplification.", {
nodes: [
["lang", "LangGraph", "service", 0, 0, "Explicit state graph, checkpoints, interrupts. High control."],
["claude", "Claude Agent SDK", "service", 1, 1, "Agent loop with files, tools, permissions and subagents built in."],
["oai", "OpenAI Agents SDK", "service", 2, 1, "Small set of primitives: agents, handoffs, guardrails."],
["ms", "Agent Framework", "service", 1, 0, "Microsoft's framework for agents and workflows in .NET and Python."],
["crew", "CrewAI", "service", 3, 1, "Roles and tasks declared; orchestration mostly decided for you."],
["diy", "Your own loop", "actor", 0, 1, "A while loop and typed tools. Often enough to start."],
],
edges: ["control:diy>lang|more structure", "lang>ms", "diy>claude", "claude>oai", "oai>crew|more built in"],
steps: [
["Start small", "A loop you own is a real option.", "diy"],
["Control", "Graphs make every path explicit.", "lang ms"],
["Batteries", "Others bring more decisions with them.", "claude oai crew"],
],
}),
flow("ma-threat-model", "Threat model with trust zones", "Untrusted content, the agent and the systems that hold money or data sit in separate zones. Every crossing has a control.", {
lanes: [["out", "Untrusted"], ["agent", "Agent sandbox"], ["core", "Trusted systems"]],
nodes: [
["web", "Web and email", "external", 0, 0, "Anyone can write it. Treat as hostile.", { lane: "out" }],
["filter", "Ingest filter", "guard", 1, 0, "Marks provenance, strips active content. Reduces, never removes, risk.", { lane: "out" }],
["agent", "Agent", "model", 2, 1, "Assume injected instructions can reach it.", { lane: "agent" }],
["sandbox", "Sandbox", "guard", 2, 2, "No network except an allow-list; short-lived credentials.", { lane: "agent" }],
["gate", "Policy gate", "guard", 3, 1, "Checks each action against the user's rights and limits.", { lane: "core" }],
["human", "Approver", "actor", 3, 2, "Confirms transfers, messages and deletions.", { lane: "core" }],
["bank", "Payments and data", "store", 4, 1, "The assets being protected.", { lane: "core" }],
],
edges: ["data:web>filter", "data:filter>agent", "control:sandbox>agent", "agent>gate|action", "gate>human|risky", "human>bank", "gate>bank|allowed"],
steps: [
["Assume hostile input", "Text from outside can carry instructions.", "web filter agent"],
["Contain", "Limit what a compromised agent can reach.", "agent sandbox"],
["Gate", "Authority lives outside the model.", "agent gate"],
["Approve", "Irreversible actions need a person.", "gate human bank"],
],
}),
flow("ma-durable", "Durable workflow with crash and resume", "A workflow records each completed activity. When a worker dies, another replays the history and continues without repeating side effects.", {
nodes: [
["start", "Case event", "queue", 0, 0, "A message on a queue such as Kafka."],
["wf", "Workflow", "service", 1, 0, "Deterministic code that records each step in a history."],
["a1", "Fetch data", "service", 2, 0, "Activity with retries and timeout."],
["hist", "Event history", "store", 1, 1, "The durable record that survives crashes."],
["crash", "Worker crash", "guard", 3, 0, "The process dies before the next activity reports."],
["w2", "New worker", "service", 3, 1, "Replays history; completed activities are not run again."],
["pay", "File report", "external", 4, 1, "Sent with an idempotency key so a retry cannot file twice."],
],
edges: ["async:start>wf", "wf>a1", "data:a1>hist|recorded", "control:a1>crash", "data:hist>w2|replay", "w2>pay|once"],
steps: [
["Start", "Work arrives as an event.", "start wf"],
["Record", "Each result is written down.", "wf a1 hist"],
["Crash", "A worker disappears.", "a1 crash"],
["Recover", "Another picks up exactly where it was.", "hist w2 pay"],
],
}),
flow("ma-drill-canvas", "Design drill canvas: agents", "The order to work through a multi-agent design question, from the need for agents at all to operations.", {
nodes: [
["need", "Do you need agents?", "guard", 0, 0, "State the single-prompt or workflow alternative first."],
["roles", "Roles and tools", "service", 1, 0, "The fewest agents, each with the narrowest tools."],
["state", "State and recovery", "store", 2, 0, "What is shared, what is checkpointed, what happens on a crash."],
["risk", "Security", "guard", 2, 1, "Trifecta, approvals, sandbox, audit."],
["eval", "Evaluation", "service", 1, 1, "Outcome, trajectory and component checks; release gate."],
["ops", "Cost and operations", "queue", 0, 1, "Budgets, kill switch, tracing, on-call."],
],
edges: ["need>roles", "roles>state", "state>risk", "risk>eval", "eval>ops", "control:ops>need|revisit"],
steps: [
["Justify", "Start by arguing against agents.", "need"],
["Design", "Then roles, tools and state.", "roles state"],
["Defend", "Name the threats before being asked.", "risk"],
["Prove and run", "Show how you know it works and what it costs.", "eval ops"],
],
}),
];
