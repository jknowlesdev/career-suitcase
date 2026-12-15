# Architecture

The big picture of career-suitcase and what it works with: the private store, GitHub Issues and the upstream Skills. What each part owns, how the parts connect, where the code is heading, and what lies ahead. This page links the decisions and rules rather than restating them: boundaries live in [`docs/adr/`](adr/), code rules in [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), step order in the tickets, words in [`GLOSSARY.md`](../GLOSSARY.md). Design terms (module, interface, seam, adapter, depth) are the [`codebase-design` Skill](../.agents/skills/codebase-design/SKILL.md)'s.

**Keep it current:** the change that adds, moves or reshapes a part updates this page in the same PR or commit. Where a future home is a guess, it says so; fog stays marked as fog.

## 1. The system

```mermaid
flowchart LR
  subgraph CS["career-suitcase (public)"]
    E["Steering Engine<br/>src/ · definitions"]
    DS["demo-store/<br/>demo Records"]
    A["agent layer<br/>AGENTS.md · docs/agents · Skills · .claude/"]
    DD["domain docs<br/>GLOSSARY · ADRs · standards · influences"]
  end
  PS["private store<br/>the User's Records"]
  GH["GitHub Issues<br/>the plan, tickets, decisions"]
  SK["upstream Skills"]
  E -- "creates, checks" --> PS
  E -- "creates, checks" --> DS
  A -- "reads, updates" --> GH
  SK -- "installed into" --> A
```

- **Private store:** the User's Records. The Steering Engine and the definitions are public; the data stays outside: [ADR 0001](adr/0001-engine-lives-in-public-career-suitcase.md), [ADR 0002](adr/0002-definitions-in-career-suitcase-data-outside.md), [ADR 0003](adr/0003-private-store-local-boundaries-at-push.md). Its Records are moving from hand-made formats onto the definitions: [Cutover: notes Vault onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66).
- **GitHub Issues:** the plan and its order; how agents use it is in [`docs/agents/issue-tracker.md`](agents/issue-tracker.md).
- **Upstream Skills:** installed and pinned in [`skills-lock.json`](../skills-lock.json); updates follow [`docs/agents/dependency-updates.md`](agents/dependency-updates.md).

## 2. Inside career-suitcase

| Part | Owns | Home doc |
|---|---|---|
| Steering Engine, `src/` | creating and checking Records | section 3 below |
| `demo-store/` | demo Records for tests and the showcase | [`demo-store/README.md`](../demo-store/README.md) |
| Agent layer | how agents work with the User | [`AGENTS.md`](../AGENTS.md), [`docs/agents/`](agents/) |
| Guardrails | stopping a failing typecheck or test before it reaches `main`; asking before risky agent commands | [`.githooks/pre-commit`](../.githooks/pre-commit), [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`.claude/hooks/guard-commands.sh`](../.claude/hooks/guard-commands.sh) |
| Domain docs | words, decisions, code rules, lenses | [`GLOSSARY.md`](../GLOSSARY.md), [`docs/adr/`](adr/), [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), [`docs/influences.md`](influences.md) |

## 3. The Steering Engine

### Module map

| Module | File | Owns (the knowledge) | Called by |
|---|---|---|---|
| records | `src/records.ts` | creating a Record; checking Records and reporting each Problem | `src/cli/` |
| kind shape | `src/schemas/kind.ts` | the shape every Record kind fills (`KindModule`) | records, each kind |
| kind list | `src/schemas/index.ts` | the closed list of Record kinds | records, `src/cli/new-record.ts` |
| job-opportunity | `src/schemas/job-opportunity.ts` | the Job opportunity kind: fields, placement, first fields, sections | the kind list |
| CLI | `src/cli/` | arguments, printing, exit codes | `pnpm` scripts |

### Now

```mermaid
flowchart LR
  CLI["src/cli/<br/>check-record · new-record"] --> R["records<br/>createRecord · checkRecords"]
  CLI --> KL["schemas/index.ts<br/>kind list"]
  R --> KL
  KL --> JO["job-opportunity"]
  JO -. fills .-> KS["schemas/kind.ts<br/>KindModule (the seam)"]
  R -. "reads fields.stage<br/>(a kind leaks in)" .-> JO
  linkStyle 5 stroke:#dc2626,stroke-width:2px;
```

Red is leakage: the records module should name no kind (**Modules** in `CODING_STANDARDS.md`), but it reads `fields.stage` to write the first History line.

### Step 2 of the cutover

Step 2 of [Cutover: notes Vault onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66) deepens the records module before any conversion. Part 1 landed in [refactor(records): read the store once, run Record rules, report bad YAML (#68)](https://github.com/jknowlesdev/career-suitcase/pull/68).

```mermaid
flowchart LR
  subgraph before["Before: the format lives in two places"]
    direction TB
    C1["createRecord<br/>matter.stringify"]
    K1["checkRecords<br/>matter() in readStore"]
  end
  subgraph after["After"]
    direction TB
    C2["create"] & K2["check"] & V2["conversion (step 5)"] --> T["record-text<br/>text ⇄ fields + body"]
    K2 --> F["record-folders<br/>which folders hold Records"]
    K2 --> RK["each Record kind<br/>its rules · sections · first History line"]
  end
  before ~~~ after
  classDef deep fill:#0f172a,color:#f8fafc,stroke:#0f172a;
  class T,F,RK deep
```

Dark boxes are deep modules: a lot of knowledge behind a small interface.

1. **Next PR:** `src/record-text.ts` reads and writes a Record's text; `StoreFile` and the parse move there.
2. `src/record-folders.ts`: the folder walk, and which folders hold Records. Comes before the Fact bank.
3. Each Record kind carries its rules, sections and first History line, so the records module stops reading `fields.stage`. `KindModule` becomes `RecordKind`. The layout and names for Record code are decided then, with `/improve-codebase-architecture` aimed at the `src/` layout, once parts 1–2 are in. Lead: grouped, `src/records/` as one deep module whose `index.ts` exports only what callers need, with `record-text.ts`, `record-folders.ts`, `record-kind.ts` and `kinds/` behind it; outside code imports only from `index.ts`. File names keep their `record-` prefix, so they read clearly in tabs and search, and moving them in is a `git mv` with no rename. Runner-up: flat, the same files directly in `src/`. Open: each kind's export, `jobOpportunity` or `jobOpportunityKind`. Record file names (`<name>.<kind>.md`) stay as they are.

### Planned layout

```
src/
  records.ts          create + check
  record-text.ts      step 2, next PR
  record-folders.ts   step 2
  cli/
  schemas/            name decided in step 2 part 3
    kind.ts
    index.ts
    job-opportunity.ts
    (fact-bank.ts …)  step 7, the banks; file names are a guess
  (hooks)             step 10, the private store's pre-commit check: fog, home not decided
```

## 4. Ahead

A skeleton, not a plan: each line points to the ticket that owns it. Redrawn when the sub-issues of [Later, after Cutover (#66): Steering Engine and initiatives (#67)](https://github.com/jknowlesdev/career-suitcase/issues/67) are sorted.

| Part | Ticket | State |
|---|---|---|
| The banks: Fact bank and Impact log, feeding answers, cover letters and resume variants; Career questions, stories and answers | [Cutover: notes Vault onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66), step 7 | fog: ticket to come |
| The private store's pre-commit check | [Cutover: notes Vault onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66), step 10 | fog: home not decided |
| What is public about the User | [Where does a new file go: public in career-suitcase by default, private only for Sensitive material? (#43)](https://github.com/jknowlesdev/career-suitcase/issues/43) | being grilled |
| The job search workflow on demo data | [/job-search happy path on the Demo Academy posting (#59)](https://github.com/jknowlesdev/career-suitcase/issues/59) | ticketed |
| Guards for the public repo | [Stopgap pre-push check for Sensitive material until the guard is built (#21)](https://github.com/jknowlesdev/career-suitcase/issues/21) | ticketed |
| Code conventions and tooling | [Conventions for career-suitcase's code: what they are, what enforces them, what code review checks (#64)](https://github.com/jknowlesdev/career-suitcase/issues/64) | needs triage |
| Showcase and initiatives | [Portfolio initiative: what should the portfolio demonstrate? (#16)](https://github.com/jknowlesdev/career-suitcase/issues/16), [Explorer initiative: how should the User explore and show knowledge across workspaces? (#19)](https://github.com/jknowlesdev/career-suitcase/issues/19) | fog |
