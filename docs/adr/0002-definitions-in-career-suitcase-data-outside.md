# Definitions live in career-suitcase; data lives outside it

The **User**'s private data (the **Fact bank**, private **Impact log** entries, and every other **Note** in the private store) lives outside career-suitcase, while what defines it lives here: the schemas, the checker that validates Notes and the links between them, and the **demo store**. Every schema ships with at least one example Note in the demo store that passes the checker, so the examples double as tests and show the shape to anyone reading the repo. Every Note has a defined structure, so agents and tools can work with it almost programmatically. Only Notes, the files in a **Note folder**, are checked; a **Plain folder** holds **Informal notes** career-suitcase never checks, and every top-level folder is declared one or the other. A schema never names a person, an employer, or a job-search detail, so the definitions are safe to publish and show. Decided 2026-12-02 in [Where does the Fact bank live, and should it change? (#9)](https://github.com/jknowlesdev/career-suitcase/issues/9), with the storage format from [How should the Fact bank and Impact log be stored? (#22)](https://github.com/jknowlesdev/career-suitcase/issues/22); amended 2026-12-03 in [Which record kinds does the private store have, and how do they link? (#24)](https://github.com/jknowlesdev/career-suitcase/issues/24) (only Notes are checked).

## Considered Options

- **Everything private, definitions included.** Rejected: the schemas and checker are the reusable, showable part, and they hold no Sensitive material.
- **Split the data itself by Exposure (public claims here, the rest private).** Rejected for the Fact bank: one source of truth across two Exposures invites drift, and its cautions and interview defenses are Sensitive. Only **Impact log** entries about public work, citing public evidence, live here.
- **A database for the private data.** Rejected for now: text gives readable diffs, Obsidian editing and plain-file agent access, and works with any encryption; a database may later become an index built from the text, never the source of truth.

## Consequences

- Anyone reading the public repo sees schemas for data that isn't there; that is deliberate.
- Where the private store lives and how agents reach it is decided in [Where does private material live, and how do agents reach it?](https://github.com/jknowlesdev/career-suitcase/issues/10).