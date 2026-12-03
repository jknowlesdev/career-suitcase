# Session memory is a Journal driven by its own config, through owned Skills that replace Memcrate

Session memory is kept in a **Journal**: a `journal/` folder at the root of a folder only the **User** can see (today `notes/journal/` in the notes Vault). It holds the Profile, Current State and one schema-checked Session log per file in `logs/`. Its own `journal.jsonc` (logs folder, how many logs to load, steps to run after a save, such as check, commit and bundle) and `AGENTS.md` (what loading reads and how it reports) decide how the Skills behave there. career-suitcase owns the Skills (`journal-load`, `journal-save`, `journal-pin`, entered through `/load`, `/save` and `/pin`), the schemas and a mock Journal, never the data (career-suitcase ADR 0002). Every Skill runs only when called. Memcrate's habits (read order, label scoping, curated logs, the "does it matter next week?" test for pinning) are kept; its discovery (a home-folder symlink, a scan, fixed `Core/` paths) and its prose-only schema are replaced. Decided in [Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase?](https://github.com/jknowlesdev/career-suitcase/issues/12); supersedes the notes Vault's ADR 0002 (own the Memcrate skills).

## Considered Options

- **Fork Memcrate's three skills** (the notes Vault's ADR 0002). Dropped: one maintainer and a one-vault design, and career-suitcase writes fresh copies rather than carrying history.
- **Adopt a memory server** such as Basic Memory. Rejected: it forces a permalink into every note, runs Python over SQLite, and checks schemas only on request ([Which tools capture agent sessions as schema-checked records across folders?](https://github.com/jknowlesdev/career-suitcase/issues/25)).
- **Claude Code auto memory.** Rejected: free-form notes chosen by the agent, with no schema or review, and it would run in an employer's repo too. It stays off, as decided in [Should agent memory live in this repo or in ~/.claude?](https://github.com/jknowlesdev/career-suitcase/issues/4).
- **Automatic capture** (hooks that summarize each transcript into disposable Session summaries for later triage). Deferred, not rejected: the shape matches known patterns ([Is there a conventional way to capture sessions as disposable digests and curate them later?](https://github.com/jknowlesdev/career-suitcase/issues/26)), but it is untested and summarizing a session after its cache expires costs close to its full length.
- **Loading proactively** on a session's first message, as Memcrate did. Rejected: the User calls `/load` when the context is wanted.

## Consequences

- The Journal's `AGENTS.md` does not contradict career-suitcase ADR 0003's rejection of a private-store rules file: `journal-load` reads it as a file when called, so it never depends on Claude Code loading another folder's `CLAUDE.md`.
- A Journal is created only in a folder listed in `private-folders.local.txt`; the Skills offer to add a folder after the User confirms no one else can see it, and refuse career-suitcase, any folder with a public remote, and any repo an employer owns or can see. A Vault for one employer's work that only the User sees may hold its own Journal.
- `journal-load` cannot use `disable-model-invocation`, because `/load` calls it through the Skill tool; its description limits it to explicit requests.
