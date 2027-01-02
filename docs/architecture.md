# Architecture

The big picture of career-suitcase and what it works with: the private store, GitHub Issues and the upstream Skills. What each part owns, how the parts connect, and what lies ahead. This page links the decisions and rules rather than restating them: boundaries live in [`docs/adr/`](adr/), code rules in [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), step order in the tickets, words in [`GLOSSARY.md`](../GLOSSARY.md). Design terms (module, interface, seam, adapter, depth) are the [`codebase-design` Skill](../.agents/skills/codebase-design/SKILL.md)'s.

**Keep it current:** the change that adds, moves or reshapes a part updates this page, and the pages and full diagrams in [`docs/architecture/`](architecture/), in the same PR or commit. Where a future home is a guess, it says so; fog stays marked as fog.

## Full diagrams

- [Notes module files](architecture/diagrams/notes-module-files.mmd): the code files that read, check and write Notes, and how they connect.
- [Notes module types](architecture/diagrams/notes-module-types.mmd): the main types in that code, with each Note kind's fields.
- [Job opportunity parts](architecture/diagrams/job-opportunity-parts.mmd): the Notes that make up a Job opportunity, with their fields and links.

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
| Guardrails | stopping a failing typecheck or test before it reaches `main`; asking before risky agent commands; stopping a push that holds a listed private term | [`.githooks/pre-commit`](../.githooks/pre-commit), [`.githooks/pre-push`](../.githooks/pre-push), [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`.claude/hooks/guard-commands.sh`](../.claude/hooks/guard-commands.sh) |
| Domain docs | words, decisions, code rules, lenses | [`GLOSSARY.md`](../GLOSSARY.md), [`docs/adr/`](adr/), [`CODING_STANDARDS.md`](../CODING_STANDARDS.md), [`docs/influences.md`](influences.md) |

<!-- Older links to #next, a heading this section once had, land here. Above the heading, so it stays in view. -->
<a name="next"></a>

## 3. Creating and checking Notes

Most Notes are about a Job opportunity: one role the User looked at, whether or not they applied. Each Note is its own file, and an arrow starts at the file that names the other one.

```mermaid
flowchart TB
  PARTS["<b>Its own parts</b><br/>postings,<br/>rounds,<br/>answers"]
  JO["<b>Job<br/>opportunity</b><br/>one role the<br/>User looked at"]
  CO["<b>Company</b><br/>who the role<br/>is with"]
  CT["<b>Contact</b><br/>a recruiter or<br/>hiring manager"]

  PARTS -- "belong to" --> JO
  JO -- "is at" --> CO
  JO -- "names" --> CT

  style JO stroke-width:3px

  click PARTS href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/job-opportunity.md#parts" "The parts of a Job opportunity" _top
  click JO href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/job-opportunity.md" "What is a Job opportunity?" _top
```

**Full diagram:** [every part of a Job opportunity, with its fields and links](architecture/diagrams/job-opportunity-parts.mmd)

**More details:** [What is a Job opportunity?](architecture/job-opportunity.md) · [its parts](architecture/job-opportunity.md#parts) · [its stages](architecture/job-opportunity.md#stages) · [what a Note kind holds](architecture/notes-module.md#a-note-kind) · [Where does each Note live?](architecture/store-layout.md) · [how files are named](architecture/store-layout.md#file-names)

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

  click CMD href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/commands.md" "How do the career-suitcase commands work?" _top
  click KINDS href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/notes-module.md#a-note-kind" "A Note kind" _top
  click STORE href "https://github.com/jknowlesdev/career-suitcase/blob/main/docs/architecture/store-layout.md" "Where does each Note live?" _top
```

**Full diagrams:** [every file in the Notes module, and the main links between them](architecture/diagrams/notes-module-files.mmd) · [the main types, with each Note kind's fields](architecture/diagrams/notes-module-types.mmd)

**More details:** [How do the career-suitcase commands work?](architecture/commands.md) · [how a command is read](architecture/commands.md#how-a-command-is-read) · [`new:note`](architecture/commands.md#newnote-create-a-note) · [`check:note`](architecture/commands.md#checknote-check-the-notes-in-a-store) · [How does the Notes module work?](architecture/notes-module.md) · [when a file counts as a Note](architecture/notes-module.md#from-file-to-note)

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

## 4. Ahead

A skeleton, not a plan: each line points to the ticket that owns it. Redrawn when the sub-issues of [Later, after the Cutover: Steering Engine and initiatives (#67)](https://github.com/jknowlesdev/career-suitcase/issues/67) are sorted.

| Part | Ticket | State |
|---|---|---|
| The banks: Fact bank and Impact log, feeding answers, cover letters and resume variants; Career questions, stories and answers | [Cutover phase "Banks": the banks (#116)](https://github.com/jknowlesdev/career-suitcase/issues/116) | charted as a map after phase "Audit" |
| The private store's pre-commit check | [Port, then retire, the private store's git hooks (#123)](https://github.com/jknowlesdev/career-suitcase/issues/123) | ticketed, after the Cutover |
| What is public about the User | [Cutover phase "Exposure": where does a new file go, public in career-suitcase by default or private only for Sensitive material? (#43)](https://github.com/jknowlesdev/career-suitcase/issues/43) | decided: **Public by default** in `AGENTS.md` |
| The job search workflow on demo data | [/job-search happy path on the Demo Academy posting (#59)](https://github.com/jknowlesdev/career-suitcase/issues/59) | ticketed |
| The full guard for the public repo | [Later, after the Cutover: Steering Engine and initiatives (#67)](https://github.com/jknowlesdev/career-suitcase/issues/67) | decided, no ticket of its own yet; [`.githooks/pre-push`](../.githooks/pre-push) stands in |
| Code conventions and tooling | [Conventions for career-suitcase's code: what they are, what enforces them, what code review checks (#64)](https://github.com/jknowlesdev/career-suitcase/issues/64) | needs triage |
| Showcase and initiatives | [Portfolio initiative: what should the portfolio demonstrate? (#16)](https://github.com/jknowlesdev/career-suitcase/issues/16), [Explorer initiative: how should the User explore and show knowledge across workspaces? (#19)](https://github.com/jknowlesdev/career-suitcase/issues/19) | fog |
