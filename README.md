# career-suitcase

A public workspace for a software career: applying for jobs, showing work and learning, with help from AI agents.

## About

The idea for career-suitcase came from experience: tracking a job search by hand. For each job, that meant:

1. Save the posting and write a short summary of the role.
2. Draft a cover letter and answers to the application questions.
3. Update the status, and keep notes for each interview.

This was effective because everything about a job stayed in one place, and each answer could be written for that role. Over time, two parts became hard to keep up:

- **Tracking:** nothing checked the files, so a wrong status, a missing date or a broken link could go unnoticed until later.
- **Writing:** it takes time to find the experience that is relevant to a job, and to describe it in a tone that is real and meaningful.

career-suitcase is a more programmatic way to do the same work:

- **Tracking:** each file follows a defined structure, and code checks it, so mistakes are found sooner.
- **Writing:** the plan is for agents to help draft from approved facts, so less time goes to searching and more to making each answer personal.
- **Decisions:** a person reviews the work and decides what gets sent.

Real job search data stays in a private store, outside this repo.

## What's here now

**How it works**

- [Architecture](docs/architecture.md): the whole project in small diagrams, with links to the details.
- [A demo job opportunity](demo-store/job-search/companies/demo-academy/demo-academy.opportunity.md): one fictional job, kept as a Markdown file called a Note.
- [A demo cover letter](demo-store/job-search/companies/demo-academy/demo-academy.answer.cover-letter.md): written for that job, with a source for each claim.

**How agents are guided**

- [Rules for agents](AGENTS.md): how they work with a person, and when they must stop and ask.
- [Safety check for commands](.claude/hooks/guard-commands.sh): asks before an agent runs a risky command.

**The thinking behind it**

- [Decision records](docs/adr/): the choices made, and the options turned down.
- [Coding standards](CODING_STANDARDS.md): the rules the code follows.
- [Influences](docs/influences.md): the ideas and sources behind the project.

## What's ahead

The rules, Notes and checks here today are the foundation for what comes next:

```mermaid
flowchart TB
  F["<b>Foundation</b><br/>rules, Notes,<br/>checks<br/>(here now)"]
  A["<b>Apply</b><br/>one job, from<br/>posting to sent<br/>(planned)"]
  S["<b>Show</b><br/>an interactive<br/>portfolio<br/>(planned)"]
  L["<b>Learn</b><br/>new tools and<br/>practices, used<br/>(ongoing)"]
  C["<b>Carry forward</b><br/>what works, in<br/>future projects<br/>(planned)"]
  F --> A
  F --> S
  F --> L
  F --> C
```

- **Apply** (planned): agents help take a job from its posting to a finished application, using approved facts. A person makes the decisions.
- **Show** (planned): an interactive portfolio built on the same foundation, where visitors can try the work as well as read about it.
- **Learn** (ongoing): building this is a way to keep up with current technologies and practices, and to put them to use.
- **Carry forward** (planned, method still open): bring the parts that matter most, such as the rules, the checks and the ways of working, into future projects. That is where the "suitcase" in the name comes from: pack what works and take it along.

Here is how **Apply** would take one job from start to finish:

```mermaid
flowchart TB
  P["Job posting"]
  R["Agent reads it,<br/>checks the fit<br/>(planned)"]
  D["A person decides:<br/>apply or skip"]
  N["Notes created<br/>and checked<br/>(works now)"]
  W["Agent drafts from<br/>approved facts<br/>(planned)"]
  X["A person reviews<br/>and sends"]
  P --> R --> D -- "apply" --> N --> W --> X
```

The [architecture page](docs/architecture.md#4-ahead) links the tickets behind these plans.

## Getting started

You need pnpm 12 and the Node version in [`.node-version`](.node-version).

```
pnpm install
pnpm check:note
```

This checks every Note in the [demo store](demo-store/README.md). If it lists no Problems, they all passed.
