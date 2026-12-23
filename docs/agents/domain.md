# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root: this repo has one context.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_

## When an ADR is superseded

The `/domain-modeling` Skill deletes a superseded ADR (`ADR-FORMAT.md`, **When a decision changes**). Here, keep its file as a stub so links to it still resolve:

````md
# Superseded: ~~<title>~~

**Superseded** by [ADR 000N](…) on <date>.

## Superseded text

```sh
git show <sha>^:docs/adr/<file>
```
````

`<sha>` is the commit that replaced it. The new ADR's Considered Options carries the why.

## Decision dates

An ADR's **Decided** line dates each decision: `Decided <date> in [<ticket>](…)`, then `; amended <date> in [<ticket>](…)` for each later change to the decision. Wording fixes get no date.
