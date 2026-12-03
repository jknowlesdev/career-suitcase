# Definitions live in career-suitcase; data lives outside it

The User's private records (the **Fact bank**, private **Impact log** entries, and every other file in the private store) live outside career-suitcase, while what defines them lives here: their schemas, the checker that validates them and the links between them, and public-safe mock data. Every schema ships with at least one working example of mock data that passes the checker, so the examples double as tests and show the shape to anyone reading the repo. Every file in the private store has a defined structure, so agents and tools can work with it almost programmatically. A schema never names a person, an employer, or a job-search detail, so the definitions are safe to publish and show. Decided in [Where does the Fact bank live, and should it change?](https://github.com/jknowlesdev/career-suitcase/issues/9); the storage format comes from [How should the Fact bank and Impact log be stored?](https://github.com/jknowlesdev/career-suitcase/issues/22).

## Considered Options

- **Everything private, definitions included.** Rejected: the schemas and checker are the reusable, showable part, and they hold no Sensitive material.
- **Split the data itself by Exposure (public claims here, the rest private).** Rejected for the Fact bank: one source of truth across two Exposures invites drift, and its cautions and interview defences are Sensitive. Only **Impact log** entries about public work, citing public evidence, live here.
- **A database for the private data.** Rejected for now: text gives readable diffs, Obsidian editing and plain-file agent access, and works with any encryption; a database may later become an index built from the text, never the source of truth.

## Consequences

- Anyone reading the public repo sees schemas for data that isn't there; that is deliberate.
- Where the private store lives and how agents reach it is decided in [What is the minimum the notes Vault must keep?](https://github.com/jknowlesdev/career-suitcase/issues/10).
