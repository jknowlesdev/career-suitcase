# Architecture

The big picture of career-suitcase and what it works with: the private store, GitHub Issues and the upstream Skills. What each part owns, how the parts connect, where the code is heading, and what lies ahead. This page links the decisions and rules rather than restating them: boundaries live in [`docs/adr/`](adr/), code rules in [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), step order in the tickets, words in [`GLOSSARY.md`](../GLOSSARY.md). Design terms (module, interface, seam, adapter, depth) are the [`codebase-design` Skill](../.agents/skills/codebase-design/SKILL.md)'s.

**Keep it current:** the change that adds, moves or reshapes a part updates this page in the same PR or commit. Where a future home is a guess, it says so; fog stays marked as fog.

## 1. The system

```mermaid
flowchart LR
  subgraph CS["career-suitcase (public)"]
    E["Steering Engine<br/>src/ · definitions"]
    DS["demo-store/<br/>demo Notes"]
    A["agent layer<br/>AGENTS.md · docs/agents · Skills · .claude/"]
    DD["domain docs<br/>GLOSSARY · ADRs · standards · influences"]
  end
  PS["private store<br/>the User's Notes"]
  GH["GitHub Issues<br/>the plan, tickets, decisions"]
  SK["upstream Skills"]
  E -- "creates, checks" --> PS
  E -- "creates, checks" --> DS
  A -- "reads, updates" --> GH
  SK -- "installed into" --> A
```

- **Private store:** the User's Notes. The Steering Engine and the definitions are public; the data stays outside: [ADR 0001](adr/0001-engine-lives-in-public-career-suitcase.md), [ADR 0002](adr/0002-definitions-in-career-suitcase-data-outside.md), [ADR 0003](adr/0003-private-store-local-boundaries-at-push.md). Its Notes are moving from hand-made formats onto the definitions: [Cutover: the private store onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66).
- **GitHub Issues:** the plan and its order; how agents use it is in [`docs/agents/issue-tracker.md`](agents/issue-tracker.md).
- **Upstream Skills:** installed and pinned in [`skills-lock.json`](../skills-lock.json); updates follow [`docs/agents/dependency-updates.md`](agents/dependency-updates.md).

## 2. Inside career-suitcase

| Part | Owns | Home doc |
|---|---|---|
| Steering Engine, `src/` | creating and checking Notes | section 3 below |
| `demo-store/` | demo Notes for tests and the showcase | [`demo-store/README.md`](../demo-store/README.md) |
| Agent layer | how agents work with the User | [`AGENTS.md`](../AGENTS.md), [`docs/agents/`](agents/) |
| Guardrails | stopping a failing typecheck or test before it reaches `main`; asking before risky agent commands | [`.githooks/pre-commit`](../.githooks/pre-commit), [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`.claude/hooks/guard-commands.sh`](../.claude/hooks/guard-commands.sh) |
| Domain docs | words, decisions, code rules, lenses | [`GLOSSARY.md`](../GLOSSARY.md), [`docs/adr/`](adr/), [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), [`docs/influences.md`](influences.md) |

## 3. The Steering Engine

### Module map

| Module | File | Owns (the knowledge) | Called by |
|---|---|---|---|
| notes | `src/notes/index.ts` | the entry: exports only | `src/cli/` |
| load | `src/notes/load.ts` | reading the Note folder once, checking every file, and returning the Notes and each Problem, in path order; never writes | notes |
| save | `src/notes/save.ts` | the only write path: a create's name rule, first fields and body; every change checked before any is written; dry run; an edit spliced in place, so every byte it doesn't change stays; a create never overwriting a file; undoing every write when one fails partway | notes |
| Note | `src/notes/note.ts` | `Note<Kind>`, a file that passed its kind's rules, and `toNote` | rules, load, save |
| Change | `src/notes/change.ts` | `Change`, what `save` takes: a create, or an edit of a Note by its Note id with `set` and `log` | save |
| note candidate | `src/notes/note-candidate.ts` | `NoteCandidate`, one Markdown file the rules check before it counts as a Note ([#125](https://github.com/jknowlesdev/career-suitcase/issues/125)); a file's text ⇄ its fields, body and headings, from one parse through `mdast-util-from-markdown`; the YAML options; splicing `set` values into the front matter, never re-writing the block | rules, save |
| rules | `src/notes/rules.ts` | `checkFile`, the one check of whether a file is a Note ([#135](https://github.com/jknowlesdev/career-suitcase/issues/135)): reading its front matter, finding its kind, running every rule and making the Note; the rules behind each Problem, for Notes of any kind; one file only | load, save |
| body | `src/notes/body.ts` | a Note's body: its `##` headings (only `#`-style headings count), its History lines and their format; adding a History line in the file's own line break | note candidate, rules, save |
| Problem | `src/notes/problem.ts` | the rule ids, `Problem` and `problem()` | load, save, rules, note candidate |
| Note kind | `src/notes/note-kind.ts` | the shape every Note kind fills (`NoteKind`, `Section`, `Placement`), the `schema:` string (`schemaOf`) | save, rules, each kind |
| kinds roster | `src/notes/kinds/note-kinds-roster.ts` | the closed list of kind ids and of Note kinds; the type checker matches each kind to its id; `kindOfSchema` | save, rules |
| job-opportunity | `src/notes/kinds/job-opportunity.ts` | the Job opportunity kind: fields, placement, first fields, sections, the first History line's tag | the kinds roster |
| CLI | `src/cli/` | arguments, printing, exit codes | `pnpm` scripts |

### Now

```mermaid
flowchart LR
  CLI["src/cli/<br/>check-note · new-note"] --> R["notes<br/>load · save"]
  R --> KL["notes/kinds/note-kinds-roster.ts<br/>kinds roster"]
  KL --> JO["job-opportunity"]
  JO -. fills .-> KS["notes/note-kind.ts<br/>NoteKind (the seam)"]
```

The notes module names no kind (**Modules** in `CODING_STANDARDS.md`): a new Note's first History line takes its tag from the kind's `initialHistoryTag`, never from its fields.

### Next

The notes module's shape and types are decided in [ADR 0007](adr/0007-notes-module-load-and-save.md); phase "Deepen" of [Cutover: the private store onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66) builds them. The store's layout and kinds were decided in [Which Note kinds does the private store have, and how do they link? (#24)](https://github.com/jknowlesdev/career-suitcase/issues/24), [How should the Fact bank and Impact log be stored? (#22)](https://github.com/jknowlesdev/career-suitcase/issues/22), [How does a new Note get created, starting with a Job opportunity? (#32)](https://github.com/jknowlesdev/career-suitcase/issues/32) and [How are answers to application and interview questions built from structured parts? (#34)](https://github.com/jknowlesdev/career-suitcase/issues/34); read them before designing in this module.

Files and who calls what. Dashed is deferred to its first caller, or a type-only relation; more kinds take the same shape as `job-opportunity.ts`.

```mermaid
flowchart TB
  file[("demo-academy.opportunity.md<br/>front matter + body")]

  subgraph notes["src/notes/"]
    direction TB
    subgraph nk["note-kind.ts (internal)"]
      NB["NoteBase<br/>Zod: schema · id · status"]
      NK["interface NoteKind<br/>kindId · schema · place · initial · initialHistoryTag · sections · settle"]
    end
    subgraph kinds["kinds/"]
      JO["job-opportunity.ts<br/>JobOpportunity (schema + type)<br/>jobOpportunityKind"]
      PO["job-posting.ts<br/>JobPosting (schema + type)<br/>jobPostingKind"]
      KL["note-kinds-roster.ts<br/>kindIds · noteKinds (closed lists)"]
    end
    PR["problem.ts<br/>Problem · RuleId · problem()"]
    NT["note.ts<br/>Note#60;Kind#62;"]
    CH["change.ts<br/>Change"]
    RU["rules.ts<br/>checkFile: is this file a Note?<br/>the checks behind each Problem"]
    BO["body.ts<br/>a body's sections and the History line format<br/>(read-only mdast-util-from-markdown)"]
    LO["load.ts<br/>load: read and check, never write"]
    SA["save.ts<br/>save: the only write path"]
    API["index.ts (public, exports only, names no kind)<br/>load · save · Problem"]
  end

  NB -- ".extend" --> JO
  NB -- ".extend" --> PO
  JO -. "satisfies" .-> NK
  PO -. "satisfies" .-> NK
  JO --> KL
  PO --> KL
  KL --> RU
  KL --> SA
  BO --> RU
  RU -- "checkFile" --> LO
  RU -- "checkFile" --> SA
  PR --> RU
  PR -.-> LO
  PR -.-> SA
  NT --> RU
  NT -.-> LO
  NT -.-> SA
  CH -.-> SA
  LO --> API
  SA --> API
  LO -- "reads" --> file
  SA -- "splices" --> file

  hook["pre-commit hook"] --> API
  cli["src/cli/<br/>check:note · new:note"] --> API
  tests["tests, scripts"] --> API
  skill["/job-search Skill"] -.-> adapter["JSON CLI adapter, ifMatch<br/>(deferred: first Skill call)"]
  adapter -.-> API
```

The types. A kind's fields beyond `NoteBase` are open on [Map: the Job opportunity data model (#80)](https://github.com/jknowlesdev/career-suitcase/issues/80), marked `?`.

```mermaid
classDiagram
  direction TB

  class NoteBase {
    <<Zod schema, internal>>
    schema: string
    id: string
    status: string
  }
  class JobOpportunity {
    <<Zod schema + type>>
    schema: job-opportunity/v1
    status: open or closed
    stage: Stage
    close_reason: CloseReason
  }
  class JobPosting {
    <<Zod schema + type>>
    schema: job-posting/v1
    opportunity: Note link
  }
  class NoteKind {
    <<interface>>
    kindId: KindId
    schema: ZodType
    place(name, storeDir) Placement
    initial(name, today) fields
    initialHistoryTag?: string
    sections: Section[]
    settle(fields) fields
  }
  class Section {
    <<interface>>
    name: string
    required: boolean
  }
  NoteKind *-- Section : sections, in order, History last
  class jobOpportunityKind {
    <<kind object>>
    kindId: job-opportunity
    schema: JobOpportunity
  }
  class Note~K~ {
    <<type, derived>>
    kind: K
    path: string
    id: string
    fields: FieldsOf~K~
    text: string
  }
  class NoteCandidate {
    <<interface, internal>>
    path: string
    text: string
    fields: Record
    body: string
    headings: Heading[]
    frontMatter?: start, end
  }
  NoteCandidate ..> Note~K~ : becomes, once it passes the rules
  class Change {
    <<type, union>>
    create: kind id string, name, set?
    edit: note id, set?, log?
    rename (deferred, #66 phase Convert)
    reshape: path, text (deferred, #66 phase Convert)
  }
  class Problem {
    <<interface>>
    path: string
    rule: RuleId
    severity: error or warning
    message: string
  }
  class notes {
    <<module, public>>
    load(store) notes and problems
    save(store, changes, dryRun) notes or problems
  }

  NoteBase <|-- JobOpportunity : extend
  NoteBase <|-- JobPosting : extend
  NoteKind <|.. jobOpportunityKind : satisfies
  jobOpportunityKind --> JobOpportunity : schema
  Note~K~ *-- JobOpportunity : fields when K is job-opportunity
  JobOpportunity <.. JobPosting : Note link
  Change ..> Note~K~ : edits
  notes ..> Note~K~ : returns
  notes ..> Change : takes
  notes ..> Problem : reports
```

A Job opportunity's parts, decided in [Which parts of a Job opportunity get their own Note kind? (#83)](https://github.com/jknowlesdev/career-suitcase/issues/83). The root holds stage, status and History, drawn first. A part the root owns (`*--`) links up to it with `opportunity` and exists only for it; a Note the root only references (`-->`), such as its Company or a Contact, is shared and outlives it. Each kind's fields were decided on [Map: the Job opportunity data model (#80)](https://github.com/jknowlesdev/career-suitcase/issues/80), the root's in [What fields and sections does a Job opportunity's root Note carry? (#93)](https://github.com/jknowlesdev/career-suitcase/issues/93). Where the files live is below.

```mermaid
classDiagram
  direction TB

  class JobOpportunity {
    <<root Note>>
    stage, status, close_reason, fit
    applied, last_contact: written by save, checked against History
    company: Note link, a stand-in while the client is unnamed
    role, source
    recruiters, hiring_manager: Note links
    pay_posted_min/_max, pay_ask_min/_max, pay_period
    Fit, Messages, Remarks and History sections
  }
  class Company {
    <<Note kind>>
    name, website
    Research and History sections
  }
  class JobPosting {
    <<Note kind>>
    opportunity: Note link
  }
  class InterviewRound {
    <<Note kind>>
    opportunity: Note link
    category, status, date
    interviewers: Note links
    Prep, Debrief, Thank-you and History sections
  }
  class CareerAnswer {
    <<Note kind, tailored>>
    opportunity, question: Note links
    status, limit_words, limit_chars
    Asked, Answer, Citations and History sections
  }
  class Contact {
    <<Note kind>>
    name, title, agency
    email, phone, linkedin_url
    company: Note link, blank for an agency recruiter
    Remarks and History sections
  }
  class CareerQuestion {
    <<Note kind>>
  }
  class InterviewGuide {
    <<generated view>>
  }

  JobOpportunity --> Company : company
  JobOpportunity *-- JobPosting : opportunity
  JobOpportunity *-- InterviewRound : opportunity
  JobOpportunity *-- CareerAnswer : opportunity
  JobOpportunity --> Contact : recruiters, hiring_manager
  InterviewRound --> Contact : interviewers
  Contact --> Company : company
  CareerQuestion <.. CareerAnswer : question
  InterviewGuide ..> JobOpportunity : built from its answers, Company, next round's Prep
```

Where the files live and how they are named, decided in [Where do a Job opportunity's Notes live, and how are their files named? (#88)](https://github.com/jknowlesdev/career-suitcase/issues/88). Each Company has one folder, holding its Company Note and every opportunity's root and owned parts; Contacts are shared across Companies, so they sit in one flat folder. A name is `<co>[.<n>].<part>[.<n>]`: the first opportunity at a Company is unnumbered and a later one is `.2`; parts number the same way within their opportunity; numbers are never reused. The links carry who owns what; the folders only group.

```
job-search/
  companies/
    demo-academy/
      demo-academy.company.md
      demo-academy.opportunity.md
      demo-academy.posting.md
      demo-academy.posting.2.md          a repost
      demo-academy.posting.original.pdf  an Original, beside the Note it fed
      demo-academy.round.md
      demo-academy.round.brief.pdf       a take-home brief, an Original
      demo-academy.answer.cover-letter.md
      demo-academy.2.opportunity.md      applying again
      demo-academy.2.posting.md
  contacts/
    dana-example.contact.md
  views/                                 generated
```

An **Original** sits beside the Note it fed as `<note-stem>.<label>.<ext>`, the label a kebab-case word for what it is; the shared stem is the link, so no field holds it, and the check reads only `.md` files. Email text goes in the root's `Messages` section, not in files. Decided in [Where do originals live: a posting's PDF or email, a take-home's brief, and emails beyond Messages? (#96)](https://github.com/jknowlesdev/career-suitcase/issues/96).

Placement lives once: each kind declares its `part` and whether it sits in its Company's folder or a flat one, and an internal `placement.ts` in the notes module computes every folder and name, replacing each kind's `place`. A Note outside its Company's folder is a Problem.

## 4. Ahead

A skeleton, not a plan: each line points to the ticket that owns it. Redrawn when the sub-issues of [Later, after the Cutover: Steering Engine and initiatives (#67)](https://github.com/jknowlesdev/career-suitcase/issues/67) are sorted.

| Part | Ticket | State |
|---|---|---|
| The banks: Fact bank and Impact log, feeding answers, cover letters and resume variants; Career questions, stories and answers | [Cutover phase "Banks": the banks (#116)](https://github.com/jknowlesdev/career-suitcase/issues/116) | charted as a map after phases "Convert" and "Workflow" |
| The private store's pre-commit check | [Cutover phase "Hooks": port, then retire, the private store's git hooks (#123)](https://github.com/jknowlesdev/career-suitcase/issues/123) | ticketed |
| What is public about the User | [Cutover phase "Exposure": where does a new file go, public in career-suitcase by default or private only for Sensitive material? (#43)](https://github.com/jknowlesdev/career-suitcase/issues/43) | being grilled |
| The job search workflow on demo data | [/job-search happy path on the Demo Academy posting (#59)](https://github.com/jknowlesdev/career-suitcase/issues/59) | ticketed |
| Guards for the public repo | [Stopgap pre-push check for Sensitive material until the guard is built (#21)](https://github.com/jknowlesdev/career-suitcase/issues/21) | ticketed |
| Code conventions and tooling | [Conventions for career-suitcase's code: what they are, what enforces them, what code review checks (#64)](https://github.com/jknowlesdev/career-suitcase/issues/64) | needs triage |
| Showcase and initiatives | [Portfolio initiative: what should the portfolio demonstrate? (#16)](https://github.com/jknowlesdev/career-suitcase/issues/16), [Explorer initiative: how should the User explore and show knowledge across workspaces? (#19)](https://github.com/jknowlesdev/career-suitcase/issues/19) | fog |
