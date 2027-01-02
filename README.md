# career-suitcase

Public workspace for managing, showcasing and advancing my career in agentic software engineering.

```mermaid
flowchart TB
  Foundation["<b>career-suitcase</b><br/>rules, Notes,<br/>checks<br/>(here now)"]
  Apply["<b>Apply</b><br/>one role, from<br/>posting to sent<br/>(planned)"]
  Show["<b>Show</b><br/>an interactive<br/>portfolio<br/>(planned)"]
  Learn["<b>Learn</b><br/>new tools and<br/>practices, used<br/>(ongoing)"]
  CarryForward["<b>Carry forward</b><br/>a base for<br/>future projects<br/>(planned)"]
  Foundation -.-> Apply
  Foundation -.-> Show
  Foundation --> Learn
  Foundation -.-> CarryForward

  style Foundation stroke-width:3px
```

- [About](#about)
- [What's here now](#whats-here-now)
  - [How it works](#how-it-works)
  - [How agents are guided](#how-agents-are-guided)
  - [How decisions are made](#how-decisions-are-made)
- [What's ahead](#whats-ahead)
- [Getting started](#getting-started)

## About

The idea for **career-suitcase** started with something I needed: a better way to run my job search, with AI agents helping. It's also how I stay current with AI and keep my skills sharp, by using them on something real.

Automated checks catch mistakes in my job search [**Notes**](GLOSSARY.md#notes) early, such as a missing date or a broken link. AI agents follow written rules that I define and review. Planned next: agents that help with applications, and an interactive portfolio. The code and decisions are public, so others can see how I work and borrow what's useful.

Before this, I tracked my job search by hand. For each role, that meant:

1. Save the posting and write a short summary of it.
2. Draft a cover letter and answers to the application questions.
3. Update the status, and write down how each interview went.

This was effective because everything about a role stayed in one place, and each answer could be written for it. Over time, two parts became hard to keep up:

- **Tracking:** nothing checked the files, so a wrong status, a missing date or a broken link could go unnoticed until later.
- **Writing:** it takes time to find the experience that is relevant to a role, and to describe it in a tone that is real and meaningful.

career-suitcase is a more programmatic way to do the same work:

- **Tracking:** each role, company and interview is a Markdown file called a [**Note**](GLOSSARY.md#notes). Code checks it, so mistakes are found sooner.
- **Writing:** the plan is for agents to help draft from approved facts, so less time goes to searching and more to making each answer personal.
- **Decisions:** the **User**, the person working with career-suitcase, reviews the work and decides what gets sent.

Real job search data stays in the **private store**, outside this repo.

## What's here now

### How it works

- [Architecture](docs/architecture.md): the whole project in small diagrams, with links to the details.
- [Demonstration](demo-store/README.md): a fictional [**Job opportunity**](demo-store/job-search/companies/demo-academy/demo-academy.opportunity.md) and its [cover letter](demo-store/job-search/companies/demo-academy/demo-academy.answer.cover-letter.md).
- [Glossary](GLOSSARY.md): what the project's own terms mean, such as **User**, **Note** and **private store**.

### How agents are guided

- [Rules for agents (`AGENTS.md`)](AGENTS.md): where agents start. It covers how they work with the User, when they must stop and ask, and which doc to read for each task.
- [Safety check for commands](.claude/hooks/guard-commands.sh): asks before an agent runs a risky command.
- [Safety check for pushes](.githooks/pre-push): stops a push that holds a private name or detail from a list kept outside this repo. [git-secrets](https://github.com/awslabs/git-secrets) does the matching.

### How decisions are made

- [Decision records](docs/adr/): the choices made, and the options turned down.
- [Coding standards](CODING_STANDARDS.md): the rules the code follows.
- [Influences](docs/influences.md): the ideas and sources behind the project.

## What's ahead

The rules, Notes and checks here today are the foundation for what comes next:

- **Apply** (planned): agents help take a Job opportunity from its posting to a finished application, using approved facts. The User makes the decisions.
- **Show** (planned): an interactive portfolio built on the same foundation, where visitors can try the work as well as read about it.
- **Learn** (ongoing): building this is a way to keep up with current technologies and practices, and to put them to use.
- **Carry forward** (planned, method still open): bring the parts that matter most into future projects. That is where the "suitcase" in the name comes from: a base of knowledge to show, and to build on in the next project.

```mermaid
flowchart LR
  Rules["Rules"] --> KnowledgeBase["<b>career-suitcase</b><br/>knowledge base"]
  Checks["Checks"] --> KnowledgeBase
  WaysOfWorking["Ways of<br/>working"] --> KnowledgeBase
  KnowledgeBase --> FutureProjects["Future<br/>projects"]
```

The [architecture page](docs/architecture.md#4-ahead) links the tickets behind these plans.

## Getting started

Requires pnpm 12 and the Node version in [`.node-version`](.node-version).

```
pnpm install
pnpm check:note
```

This checks every Note in the [**demo store**](demo-store/README.md). If it lists no [**Problems**](GLOSSARY.md#notes), they all passed.

---

Built by Jason Knowles: [GitHub](https://github.com/jknowlesdev) | [LinkedIn](https://linkedin.com/in/jasonknowlesdev)
