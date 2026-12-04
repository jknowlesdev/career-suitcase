# Definitions live in career-suitcase; data lives outside it

The User's private records (the **Fact bank**, private **Impact log** entries, and every other **Record** in the private store) live outside career-suitcase, while what defines them lives here: their schemas, the checker that validates them and the links between them, and public-safe mock data. Every schema ships with at least one working example of mock data that passes the checker, so the examples double as tests and show the shape to anyone reading the repo. Every Record has a defined structure, so agents and tools can work with it almost programmatically. A schema never names a person, an employer, or a job-search detail, so the definitions are safe to publish and show. Decided in [Where does the Fact bank live, and should it change?](https://github.com/jknowlesdev/career-suitcase/issues/9); the storage format comes from [How should the Fact bank and Impact log be stored?](https://github.com/jknowlesdev/career-suitcase/issues/22).

## Considered Options

- **Everything private, definitions included.** Rejected: the schemas and checker are the reusable, showable part, and they hold no Sensitive material.
- **Split the data itself by Exposure (public claims here, the rest private).** Rejected for the Fact bank: one source of truth across two Exposures invites drift, and its cautions and interview defenses are Sensitive. Only **Impact log** entries about public work, citing public evidence, live here.
- **A database for the private data.** Rejected for now: text gives readable diffs, Obsidian editing and plain-file agent access, and works with any encryption; a database may later become an index built from the text, never the source of truth.

## Consequences

- Anyone reading the public repo sees schemas for data that isn't there; that is deliberate.
- Where the private store lives and how agents reach it is decided in [Where does private material live, and how do agents reach it?](https://github.com/jknowlesdev/career-suitcase/issues/10).

## Amendment, 2026-12-03

"Every file in the private store" narrowed to "every **Record**". Only files in a **Record folder** are records; a **Plain folder** holds notes career-suitcase never checks, and its files become records only once career-suitcase defines their kind. Every top-level folder is declared one or the other, so it is always clear what is checked. Decided in [Which record kinds does the private store have, and how do they link?](https://github.com/jknowlesdev/career-suitcase/issues/24).
