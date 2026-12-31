# Architecture

The big picture of career-suitcase and what it works with: the private store, GitHub Issues and the upstream Skills. What each part owns, how the parts connect, where the code is heading, and what lies ahead. This page links the decisions and rules rather than restating them: boundaries live in [`docs/adr/`](adr/), code rules in [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), step order in the tickets, words in [`GLOSSARY.md`](../GLOSSARY.md). Design terms (module, interface, seam, adapter, depth) are the [`codebase-design` Skill](../.agents/skills/codebase-design/SKILL.md)'s.

**Keep it current:** the change that adds, moves or reshapes a part updates this page in the same PR or commit. Where a future home is a guess, it says so; fog stays marked as fog.

## 1. Outside career-suitcase

career-suitcase is one public repo. This is what it works with: the User, their agents, and the tools and private data kept outside the repo.

```mermaid
flowchart TB
  U["The User"]
  AG["Agents<br/>running in<br/>Claude Code"]
  SK["Upstream Skills<br/>by other people"]
  CS["<b>career-suitcase</b><br/>this public repo:<br/>rules, code,<br/>demo data"]
  GH["GitHub Issues<br/>plan and tickets"]
  PS["Private store<br/>the User's<br/>real Notes"]

  U -- "works with" --> AG
  U -- "runs commands" --> CS
  AG -- "follow its rules,<br/>run its commands" --> CS
  AG -- "read, update" --> GH
  SK -- "installed into" --> CS
  CS -- "creates, checks Notes" --> PS

  style CS stroke-width:3px
```

- **The User:** the person interacting with this repo, through its agents, its commands or its files. One person for now; the full definition is in [`GLOSSARY.md`](../GLOSSARY.md).
- **Agents:** do the work with the User. An agent is an AI model and a harness working together: the model (Claude) decides the next step, and the harness (Claude Code) gives it tools and carries the step out. Anthropic explains this in [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works). Agents here follow the Steering Engine: the rules, Skills and decisions in this repo, starting from [`AGENTS.md`](../AGENTS.md).
- **Private store:** the User's Notes. The Steering Engine and the definitions are public; the data stays outside: [ADR 0001](adr/0001-engine-lives-in-public-career-suitcase.md), [ADR 0002](adr/0002-definitions-in-career-suitcase-data-outside.md), [ADR 0003](adr/0003-private-store-local-boundaries-at-push.md). Its Notes are moving from hand-made formats onto the definitions: [Cutover: the private store onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66).
- **GitHub Issues:** the plan and its order; how agents use it is in [`docs/agents/issue-tracker.md`](agents/issue-tracker.md).
- **Upstream Skills:** installed and pinned in [`skills-lock.json`](../skills-lock.json); updates follow [`docs/agents/dependency-updates.md`](agents/dependency-updates.md).

## 2. Inside career-suitcase

This is what you find when you open the repo: five parts, each with its own job.

```mermaid
flowchart TB
  SE["<b>Steering Engine</b><br/>how agents<br/>work with<br/>the User"]
  DD["<b>Domain docs</b><br/>glossary,<br/>code rules,<br/>decision records<br/>(ADRs)"]
  G["<b>Guardrails</b><br/>checks and<br/>permission<br/>prompts"]
  SRC["<b>src/</b><br/>creates and<br/>checks Notes"]
  DS["<b>Demo store</b><br/>fictional Notes"]

  SE -- "sends agents to" --> DD
  DD -- "guide" --> SRC
  G -- "typecheck, test" --> SRC
  SRC -- "creates, checks Notes" --> DS

  click SRC href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture.md#3-creating-and-checking-notes" "Creating and checking Notes" _top
```

| Part | Owns | Home doc |
|---|---|---|
| Steering Engine | how agents work with the User | [`AGENTS.md`](../AGENTS.md), [`docs/agents/`](agents/), [Skills](../.agents/skills/) |
| `src/` | creating and checking Notes | [Creating and checking Notes](#3-creating-and-checking-notes) |
| `demo-store/` | demo Notes for tests and the showcase | [`demo-store/README.md`](../demo-store/README.md) |
| Guardrails | stopping a failing typecheck or test before it reaches `main`; asking before risky agent commands | [`.githooks/pre-commit`](../.githooks/pre-commit), [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`.claude/hooks/guard-commands.sh`](../.claude/hooks/guard-commands.sh) |
| Domain docs | words, decisions, code rules, lenses | [`GLOSSARY.md`](../GLOSSARY.md), [`docs/adr/`](adr/), [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), [`docs/influences.md`](influences.md) |

## 3. Creating and checking Notes

`new:note` creates a Note, and `check:note` checks the Notes in a store. Both run the same checks, so `new:note` never creates a file that `check:note` would report as an error.

```mermaid
flowchart TB
  CMD["<b>Commands</b><br/>new:note,<br/>check:note"]
  LS["<b>load and save</b><br/>load only reads,<br/>save also writes"]
  CHECKS["<b>Shared checks</b><br/>each file alone,<br/>then together"]
  KINDS["<b>Note kinds</b><br/>one file each,<br/>like Company"]
  STORE[("<b>Store</b><br/>the Note files")]

  CMD -- "call" --> LS
  LS -- "read, write" --> STORE
  LS -- "run" --> CHECKS
  CHECKS -- "use the rules of" --> KINDS

  click CMD href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/commands.md" "What happens when a career-suitcase command runs?" _top
```

**More details:** [What is a Job opportunity?](architecture/job-opportunity.md) · [stages of a Job opportunity](architecture/job-opportunity.md#stages) · [Where does each Note live?](architecture/store-layout.md) · [how files are named](architecture/store-layout.md#file-names) · [What happens when a career-suitcase command runs?](architecture/commands.md) · [how a command is read](architecture/commands.md#how-a-command-is-read) · [`new:note`](architecture/commands.md#newnote-create-a-note) · [`check:note`](architecture/commands.md#checknote-check-the-notes-in-a-store) · [How does the Notes module work?](architecture/notes-module.md)

### Module map

| Module | File | Owns (the knowledge) | Called by |
|---|---|---|---|
| notes | `src/notes/index.ts` | the entry: exports only | `src/cli/` |
| load | `src/notes/load.ts` | reading the Note folder once, checking every file, alone and then against the whole store, and returning the Notes and each Problem, in path order; with `paths`, only the named files' Problems, plus `path-unknown` for a path that names no file in the store; never writes | notes, save |
| save | `src/notes/save.ts` | the only write path: a create's name rule (one slug, or for a Job opportunity's part its prefix, and the word a kind's name ends in), first fields and body; a part refused when its opportunity has no Note; every change checked before any is written, its Note links against the store as the batch would leave it, a warning never refusing one; dry run; an edit, completed by its kind's `settle`, spliced in place, so every byte it doesn't change stays; a create never overwriting a file, nor taking an id that a file in any folder has; undoing every write when one fails partway | notes |
| Note | `src/notes/note.ts` | `Note<Kind>`, a file that passed its kind's rules, and `toNote`; `sectionsOf`, each Note's sections from the one parse that made it, for a rule that reads another Note | rules, load, save, store rules, placement, Note kind, interview-round, career-answer, notes |
| Change | `src/notes/change.ts` | `Change`, what `save` takes: a create, or an edit of a Note by its Note id with `set` and `log` | save, note candidate, Note link, Note kind, notes |
| note candidate | `src/notes/note-candidate.ts` | `NoteCandidate`, one Markdown file the rules check before it counts as a Note ([#125](https://github.com/jknowlesdev/career-suitcase/issues/125)); a file's text ⇄ its fields, body, headings, blocks and History lines, from one parse through `mdast-util-from-markdown`; the YAML options; splicing `set` values into the front matter, never re-writing the block | rules, save, Note |
| rules | `src/notes/rules.ts` | `checkFile`, the one check of whether a file is a Note ([#135](https://github.com/jknowlesdev/career-suitcase/issues/135)): reading its front matter, finding its kind, running every rule and making the Note; the rules behind each Problem, for Notes of any kind; last, the kind's own `rules`, given only the fields, sections and History that no earlier rule reports, each an error unless it says warning; one file only | load, save |
| store rules | `src/notes/store-rules.ts` | `checkInStore`, the rules that read a Note against the whole store: no other Note has its Note id (`id-duplicate`); a Note link names a Note (`link-unresolved`), of the kind the field takes (`link-wrong-kind`); a Note sits in its folder, its Company's or its kind's flat one, or a single Note at its one path (`note-misplaced`). A link to a file that fails its own check is unresolved, since that file is not a Note. Last, the kind's own `storeRules`, which read a Note against the rest of the store | load, save |
| Note link | `src/notes/note-link.ts` | a link field's two forms: the quoted `"[[<note id>]]"` in the file ⇄ the Note id callers see; `NoteLink`, the schema of a link field, which reports `link-form`, made nullable for a link that may be blank and an array for a list; the links a Note holds, one link or a list, read from its kind's `links`, leaving out a link checked for its form alone | store rules, save, placement, each kind with links |
| body | `src/notes/body.ts` | a Note's body: its `##` headings (only `#`-style headings count); its History lines, each with its date, tag and prose, and their format; adding a History line in the file's own line break; its blocks as a reader sees them (paragraph, list item, heading, code block), from the same parse; the text and blocks of each section written once; the cells of a pipe table's rows | note candidate, rules, save, Note, Note kind, prose, job-opportunity, career-answer |
| prose | `src/notes/prose.ts` | the text of a section's blocks as a reader reads it: whether a quote sits whole in one, and the sentences no quote covers | career-answer |
| pay | `src/notes/pay.ts` | what every kind that records pay shares: the figure and `pay_period` fields, and the `pay-range-order` rule | job-opportunity, job-posting |
| Problem | `src/notes/problem.ts` | the rule ids, `Problem` and `problem()` | load, save, rules, store rules, note candidate, Note link, Note kind, job-opportunity, career-answer, notes |
| placement | `src/notes/placement.ts` | the store's layout: the Note folder; a Note id built from its parts; where a new Note goes, from its kind's `part` and `folder`; the number of a numbered one, the highest in use by any file plus one; the word a name ends in; whether a Note sits where its kind's `folder` rule puts it: its Company's folder, found through its links, a flat one, or the one path of a kind with a single Note | save, load, store rules, job-opportunity, job-posting, interview-round, career-answer |
| Note kind | `src/notes/note-kind.ts` | the shape every Note kind fills (`NoteKind`, `Section`, `FolderRule`), what a kind's own `rules` and `storeRules` read and return (`RuleInput`, `Breach`), and its `settle` (`SettleInput`, `EditWrites`), `NoteBase`, the `schema:` string (`schemaOf`) | save, rules, store rules, Note, Note link, placement, pay, field schemas, the kinds roster, each kind |
| field schemas | `src/notes/field-schemas.ts` | the field schemas more than one kind uses: non-blank text, a calendar date, a full web address; the `field-invalid` warning for a field still blank (`fieldsFilled`) | each kind that has such a field |
| kinds roster | `src/notes/kinds/note-kinds-roster.ts` | the closed list of kind ids and of Note kinds; the type checker matches each kind to its id; `kindOfSchema` | save, rules, store rules, Note, Note link, Note kind, placement, notes |
| job-opportunity | `src/notes/kinds/job-opportunity.ts` | the Job opportunity kind: fields, links to its Company and to Contacts, part and folder rule, first fields, sections and `Fit`'s starting headings, the first History line's tag; the stage list and its rules (status, close reason, History's stage line and dates); the warning for a blank `role` or `source`; what a stage change writes (`settle`); `quiet` as derived | the kinds roster, job-posting, interview-round, career-answer |
| job-posting | `src/notes/kinds/job-posting.ts` | the Job posting kind: fields, link to its Job opportunity, part and folder rule, its name rule and numbering, first fields, sections; the warning for a blank `title` | the kinds roster |
| interview-round | `src/notes/kinds/interview-round.ts` | the Interview round kind: fields, the list of categories (`RoundCategory`), links to its Job opportunity and its interviewers, part and folder rule, its name rule and numbering, first fields, sections; `round-date-status` and `stage-behind-rounds` | the kinds roster |
| career-answer | `src/notes/kinds/career-answer.ts` | the tailored Career answer kind: fields, links to its Job opportunity and to its Career question, part and folder rule, its name ending with the question, first fields, sections; `answer-within-limit`, and how words and characters are counted; the `Citations` table's columns, `citation-broken` and `sentence-uncovered` | the kinds roster |
| company | `src/notes/kinds/company.ts` | the Company kind: fields, part and folder rule, first fields, sections; the warning for a blank `name`; no status | the kinds roster, job-opportunity |
| contact | `src/notes/kinds/contact.ts` | the Contact kind: fields and their formats, link to their Company, part and flat folder, first fields, sections; the warning for a blank `name`; no status and no role | the kinds roster |
| fit-criteria | `src/notes/kinds/fit-criteria.ts` | the Fit criteria kind: its one Note's part and folder rule, sections by reason; no field of its own | the kinds roster |
| CLI | `src/cli/` | arguments, printing, exit codes; reading a relative `--store` from the folder the command was started in, and refusing one that is not an existing folder; turning a `./`, `../` or absolute path into a path from the store's root | `pnpm` scripts |

### Now

```mermaid
flowchart LR
  CLI["src/cli/<br/>check-note · new-note"] --> R["notes<br/>load · save"]
  R --> KL["notes/kinds/note-kinds-roster.ts<br/>kinds roster"]
  KL --> JO["job-opportunity"]
  KL --> PO["job-posting"]
  KL --> IR["interview-round"]
  KL --> CA["career-answer"]
  KL --> CO["company"]
  KL --> CT["contact"]
  KL --> FC["fit-criteria"]
  JO -. fills .-> KS["notes/note-kind.ts<br/>NoteKind (the seam)"]
  PO -. fills .-> KS
  IR -. fills .-> KS
  CA -. fills .-> KS
  CO -. fills .-> KS
  CT -. fills .-> KS
  FC -. fills .-> KS
```

The notes module names no kind (**Modules** in `CODING_STANDARDS.md`): a new Note's first History line takes its tag from the kind's `initialHistoryTag`, never from its fields. A kind declares its link fields as data (`links: { company: 'company' }`, the field and the kind it links), so a new link field touches no rule. A kind declares where its Notes go as data too, its `part` and `folder` rule, so no kind computes a path; a Note's Company is found through its link fields, never read from a name. So a Job posting goes beside the opportunity it links, and is named by that opportunity's prefix (`namedByPrefix`), numbered after the first (`numbered`). An Interview round is numbered from 1 (`numbered: 'from-1'`), and its name ends in its category (`endingWord`), which a create gives where another takes a word. A tailored Career answer's name ends the same way, in the Career question it answers: `demo-academy.answer.cover-letter`. Fit criteria has one Note, `folder: 'single'`, so its create takes no name and its Note id is its `part` alone. A link may be blank or a list, such as the root's `hiring_manager` and `recruiters`; an edit's `set` takes one value, so it can set a link but not yet a list of them. A link may also be checked for its form alone, its kind `null` in `links`, such as a tailored Career answer's `question` until phase "Banks" builds the Career question kind. A rule that reads one value sits in the kind's schema and can name its own rule id (`stage-known`); one that reads a field against another, against a section or against History, or that only warns, is in the kind's `rules`. Those rules never see a value another rule has refused, a section that is missing or doubled, or a History that is missing, doubled, malformed or out of order, so one broken thing is one Problem. One that reads another Note is in the kind's `storeRules`: `stage-behind-rounds` warns, on the round, when its opportunity is still at `applied`, and a tailored Career answer's posting quotes are read against its opportunity's Job postings. A kind declares as data the keys no Note stores (`derived`), and a section's starting text.

A kind's `settle` turns the edit a caller asks for into the edit `save` writes: the fields to set and the History line's text. It adds what follows from the edit, leaves a value the caller set for the rules to judge, and writes nothing that already holds. Only the Job opportunity has one.

A Job opportunity's body is `Fit`, `Messages` and `Remarks`, each optional, then `History`. A new one has two `###` headings under `Fit`, `Fit criteria` and `Job posting`; each `Messages` entry is a `###` heading with its date and sender, `### 2026-12-10: from Dana Example`, then the pasted text. No rule reads either layout. A stage move is a History line tagged with the stage, `- 2026-12-11: applied: sent the application`. An edit that sets a new `stage` writes that line, with its `log` as the prose, and settles `status` from the stage and `applied` and `last_contact` from the tagged lines; a logged `contact:` line moves `last_contact`. `close_reason` is the caller's to set, and to blank when the stage reopens. A new one has a blank `role` and `source`, each a `field-invalid` warning until filled; so is a new Company's or Contact's `name`, and a new Job posting's `title`.

A tailored Career answer's body is `Asked` (optional), `Answer` (required, the text exactly as sent), `Citations` (optional) and `History`. `Citations` is a pipe table with the columns `Passage`, `Posting`, `Facts` and `Story`, in any order. `citation-broken` reports a table whose header or divider line can't be read; a row with a cell too many; a passage not in `Answer`; a posting quote in none of the opportunity's Job postings, under their headings but History; and a row with no fact, any text being a fact id until phase "Banks". It is a warning while `status` is `draft`, else an error. A quote is exact, Markdown marks and all: it may run over a wrapped line, never from one paragraph, list item or heading into the next, and never starts or ends inside a word or number. `sentence-uncovered` warns for each `Answer` sentence that no passage shares a letter or digit with. A sentence ends at a block's end, or at `.`, `!`, `?` or `…` before a space and anything but a lowercase letter. `answer-within-limit` counts `Answer` as a form counts the pasted text: the source as written, Markdown marks and all, without the whitespace at its two ends; characters as UTF-16 code units with each line break 1, and words as the runs between spaces and line breaks. An answer over a limit is a warning while `status` is `draft`, and an error at `ready` and `sent`, or when `status` is itself refused.

### Next

The notes module's shape and types were decided in [ADR 0007](adr/0007-notes-module-load-and-save.md) and built in [Cutover phase "Deepen": deepen the notes module to load and save (#114)](https://github.com/jknowlesdev/career-suitcase/issues/114); what is still ahead is marked deferred. The store's layout and kinds were decided in [Which Note kinds does the private store have, and how do they link? (#24)](https://github.com/jknowlesdev/career-suitcase/issues/24), [How should the Fact bank and Impact log be stored? (#22)](https://github.com/jknowlesdev/career-suitcase/issues/22), [How does a new Note get created, starting with a Job opportunity? (#32)](https://github.com/jknowlesdev/career-suitcase/issues/32) and [How are answers to application and interview questions built from structured parts? (#34)](https://github.com/jknowlesdev/career-suitcase/issues/34); read them before designing in this module.

Files and who calls what. Dashed is deferred to its first caller, or a type-only relation; more kinds take the same shape as `job-opportunity.ts`.

```mermaid
flowchart TB
  file[("demo-academy.opportunity.md<br/>front matter + body")]

  subgraph notes["src/notes/"]
    direction TB
    subgraph nk["note-kind.ts (internal)"]
      NB["NoteBase<br/>Zod: schema · id"]
      NK["interface NoteKind<br/>kindId · schema · part · folder · takesWord · namedByPrefix · numbered · endingWord · initial · initialHistoryTag · rules · storeRules · derived · links · sections · settle"]
    end
    subgraph kinds["kinds/"]
      JO["job-opportunity.ts<br/>JobOpportunity (schema + type)<br/>jobOpportunity"]
      CO["company.ts<br/>Company (schema + type)<br/>company"]
      CT["contact.ts<br/>Contact (schema + type)<br/>contact"]
      PO["job-posting.ts<br/>JobPosting (schema + type)<br/>jobPosting"]
      IR["interview-round.ts<br/>InterviewRound · RoundCategory (schema + type)<br/>interviewRound"]
      FC["fit-criteria.ts<br/>FitCriteria (schema + type)<br/>fitCriteria"]
      CA["career-answer.ts<br/>CareerAnswer (schema + type)<br/>careerAnswer"]
      KL["note-kinds-roster.ts<br/>kindIds · noteKinds (closed lists)"]
    end
    PR["problem.ts<br/>Problem · RuleId · problem()"]
    NT["note.ts<br/>Note#60;Kind#62;"]
    CH["change.ts<br/>Change"]
    NC["note-candidate.ts<br/>NoteCandidate: a file's text ⇄ its fields and body"]
    RU["rules.ts<br/>checkFile: is this file a Note?<br/>the checks behind each Problem"]
    SR["store-rules.ts<br/>checkInStore: is a Note's id its own, do its links name Notes of the right kind, and is it in its folder?"]
    NL["note-link.ts<br/>[[note id]] in the file ⇄ Note id for callers"]
    PL["placement.ts<br/>every folder and name, from each kind's part and folder rule"]
    PA["pay.ts<br/>pay fields and pay-range-order"]
    BO["body.ts<br/>a body's sections, blocks, table rows and History lines: date, tag, prose<br/>(read-only mdast-util-from-markdown)"]
    PS["prose.ts<br/>a section's quotes and sentences"]
    FS["field-schemas.ts<br/>field schemas more than one kind uses, and the warning for a blank field"]
    LO["load.ts<br/>load: read and check, never write"]
    SA["save.ts<br/>save: the only write path"]
    API["index.ts (public, exports only, names no kind)<br/>load · save · kindIds, and the types callers read"]
  end

  NB -- ".extend" --> JO
  NB -- ".extend" --> CO
  NB -- ".extend" --> CT
  NB -- ".extend" --> PO
  NB -- ".extend" --> FC
  NB -- ".extend" --> IR
  IR -. "satisfies" .-> NK
  IR --> KL
  NL -- "NoteLink" --> IR
  FS --> IR
  PL -- "noteId" --> IR
  NB -- ".extend" --> CA
  CA -. "satisfies" .-> NK
  CA --> KL
  NL -- "NoteLink" --> CA
  PL -- "noteId" --> CA
  JO -. "satisfies" .-> NK
  CO -. "satisfies" .-> NK
  CT -. "satisfies" .-> NK
  PO -. "satisfies" .-> NK
  FC -. "satisfies" .-> NK
  JO --> KL
  CO --> KL
  CT --> KL
  PO --> KL
  FC --> KL
  CO -- "part" --> JO
  JO -- "part" --> PO
  JO -- "part" --> IR
  JO -- "part" --> CA
  KL -- "kindIds" --> API
  KL --> RU
  KL --> SA
  KL --> SR
  NL -- "NoteLink" --> JO
  NL -- "NoteLink" --> PO
  NL -- "NoteLink" --> CT
  FS --> JO
  FS --> CO
  FS --> CT
  FS --> PO
  NL --> SR
  NL --> SA
  NL --> PL
  PL -- "noteId" --> JO
  PL -- "noteId" --> PO
  PA --> JO
  PA --> PO
  PL --> SA
  PL --> SR
  PL --> LO
  BO --> RU
  BO --> NC
  BO --> SA
  BO --> JO
  BO -- "pipeRows" --> CA
  BO --> NT
  BO --> PS
  PS --> CA
  NT -- "sectionsOf" --> CA
  NT --> SR
  RU -- "checkFile" --> LO
  RU -- "checkFile" --> SA
  SR -- "checkInStore" --> LO
  SR -- "checkInStore" --> SA
  LO -- "load" --> SA
  NC -- "readCandidate" --> RU
  NC --> SA
  NC -.-> NT
  PR --> NC
  PR --> RU
  PR --> SR
  PR --> LO
  PR --> SA
  NT --> RU
  NT -.-> LO
  NT -.-> SA
  CH -.-> SA
  LO --> API
  SA --> API
  LO -- "reads" --> file
  SA -- "splices" --> file

  cli["src/cli/<br/>check:note · new:note"] --> API
  tests["tests"] --> API
  hook["pre-commit hook"] -- "runs" --> tests
  skill["/job-search Skill"] -.-> adapter["JSON CLI adapter, ifMatch<br/>(deferred: first Skill call)"]
  adapter -.-> API
```

The types, with each kind's own fields.

```mermaid
classDiagram
  direction TB

  class NoteBase {
    <<Zod schema, internal>>
    schema: string
    id: string
  }
  class JobOpportunity {
    <<Zod schema + type>>
    schema: job-opportunity/v1
    company: Note link
    status: open or closed
    stage: Stage
    close_reason: CloseReason or blank
    fit, source, role
    applied, last_contact: date or blank
    recruiters: Note links
    hiring_manager: Note link or blank
    pay pairs, pay_period
  }
  class Company {
    <<Zod schema + type>>
    schema: company/v1
    name: string or blank
    website: URL or blank
  }
  class Contact {
    <<Zod schema + type>>
    schema: contact/v1
    name, title, agency: string or blank
    company: Note link or blank
    email, phone, linkedin_url: or blank
  }
  class JobPosting {
    <<Zod schema + type>>
    schema: job-posting/v1
    opportunity: Note link
    captured: date
    listing_url, apply_url: URL or blank
    title: string or blank
    date_posted, valid_through: date or blank
    posting_id: string or blank
    locations: string list
    work_mode, employment_type: value or blank
    pay_posted_min, pay_posted_max: number or blank
    pay_period: year, hour or blank
  }
  class FitCriteria {
    <<Zod schema + type>>
    schema: fit-criteria/v1
  }
  class InterviewRound {
    <<Zod schema + type>>
    schema: interview-round/v1
    opportunity: Note link
    category: screening, interview or assessment
    status: unscheduled, scheduled, done, passed, rejected or cancelled
    date: date or blank
    interviewers: Note links
  }
  class CareerAnswer {
    <<Zod schema + type>>
    schema: career-answer/v1
    opportunity, question: Note links
    status: draft, ready or sent
    limit_words, limit_chars: number or blank
  }
  class NoteKind {
    <<interface>>
    kindId: KindId
    schema: ZodType
    part: last part of the name, or a single Note's whole name
    folder: own, companyVia a link field, flat, or single
    takesWord?: boolean
    namedByPrefix?: boolean
    numbered?: boolean or from-1
    endingWord?: schema of the word a name ends in
    initial(name, word, today) fields
    initialHistoryTag?: string
    rules?(fields, sections, headings, history) broken rules
    storeRules?(fields, notesById, sections) broken rules
    derived?: keys never stored
    links?: field to kind id, or null for form only
    sections: Section[]
    settle(input) edit
  }
  class Section {
    <<interface>>
    name: string
    required: boolean
    startingText?: string
  }
  NoteKind *-- Section : sections, in order, History last
  class jobOpportunity {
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
    blocks: Block[]
    history: HistoryLine[]
    frontMatter?: start, end
  }
  NoteCandidate ..> Note~K~ : becomes, once it passes the rules
  class Change {
    <<type, union>>
    create: kind id string, name?, word?, set?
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
    load(store, paths) notes and problems
    save(store, changes, dryRun) notes or problems
  }

  NoteBase <|-- JobOpportunity : extend
  NoteBase <|-- Company : extend
  NoteBase <|-- Contact : extend
  NoteBase <|-- JobPosting : extend
  NoteBase <|-- FitCriteria : extend
  NoteBase <|-- InterviewRound : extend
  JobOpportunity <.. InterviewRound : Note link
  Contact <.. InterviewRound : Note links
  NoteBase <|-- CareerAnswer : extend
  JobOpportunity <.. CareerAnswer : Note link
  NoteKind <|.. jobOpportunity : satisfies
  jobOpportunity --> JobOpportunity : schema
  Note~K~ *-- JobOpportunity : fields when K is job-opportunity
  Company <.. JobOpportunity : Note link
  Company <.. Contact : Note link
  Contact <.. JobOpportunity : Note links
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
    captured, title, listing_url, apply_url
    date_posted, valid_through, posting_id
    locations, work_mode, employment_type
    pay_posted_min/_max, pay_period
    eight optional sections and History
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

Where the files live, decided in [Where do a Job opportunity's Notes live, and how are their files named? (#88)](https://github.com/jknowlesdev/career-suitcase/issues/88), and how they are named, in the Store layout of [Spec: Cutover phase "Kinds", the Job opportunity's Note kinds (#98)](https://github.com/jknowlesdev/career-suitcase/issues/98). Each Company has one folder, holding its Company Note and every opportunity's root and owned parts; Contacts are shared across Companies, so they sit in one flat folder. A Company Note is `<co>.company` and an opportunity `<co>[.<word>].opportunity`: the first at a Company is bare, and a later one takes a word the User picks. That `<co>[.<word>]` is the prefix its parts share: `<prefix>.posting[.<n>]`, `<prefix>.round.<n>.<category>`, numbered from 1 across the opportunity, and `<prefix>.answer.<question>`. A Contact is `<first>-<last>[.<word>].contact`. Fit criteria is the store's one Note of its kind, `job-search/fit-criteria.md`. The links carry who owns what; the folders only group, and no code reads meaning from a name.

```
job-search/
  companies/
    demo-academy/
      demo-academy.company.md
      demo-academy.opportunity.md
      demo-academy.posting.md
      demo-academy.posting.2.md          a repost
      demo-academy.posting.original.pdf  an Original, beside the Note it fed
      demo-academy.round.1.screening.md
      demo-academy.round.2.assessment.md
      demo-academy.round.2.assessment.brief.pdf  a take-home brief, an Original
      demo-academy.answer.cover-letter.md
      demo-academy.data-engineer.opportunity.md  a second role there
      demo-academy.data-engineer.posting.md
  contacts/
    dana-example.contact.md
  fit-criteria.md                        the one Fit criteria Note
  views/                                 generated
```

An **Original** sits beside the Note it fed as `<note-stem>.<label>.<ext>`, the label a kebab-case word for what it is; the shared stem is the link, so no field holds it, and the check reads only `.md` files. Email text goes in the root's `Messages` section, not in files. Decided in [Where do originals live: a posting's PDF or email, a take-home's brief, and emails beyond Messages? (#96)](https://github.com/jknowlesdev/career-suitcase/issues/96).

Placement lives once: each kind declares its `part` and its `folder` rule, and the internal `placement.ts` in the notes module computes every folder and name. A Note outside its Company's folder, a Contact outside `contacts/`, or a Fit criteria Note anywhere but `job-search/fit-criteria.md`, is a Problem (`note-misplaced`); a Contact's `company` link never places it. Built so far: the Company Note, the opportunity, the Job posting and Interview round with their numbers, the tailored Career answer, the Contact and Fit criteria.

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
