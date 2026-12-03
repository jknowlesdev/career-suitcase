# Session memory is a Journal of schema-checked Session logs, reached only through explicit /save and /load

Session memory is kept in one **Journal** for now: `journal/logs/` in the private store (today the notes Vault), found through `privateStore.path`, one schema-checked Session log per file, each carrying its own `schemaVersion`. Beside it sits one lightweight, schema-driven `profile.md` (focus, priorities, deadlines, a few private facts); how the **User** works stays in the **Engine**, and claims stay in the **Fact bank**. career-suitcase owns two user-only Skills and the schemas, never the data (career-suitcase ADR 0002):

- `/save` writes the session's context as a Session log (`/save profile` updates the Profile instead), then asks to commit: it lists every changed file for the User to confirm, commits without bypassing hooks, and asks to push only when the repo has a remote. In the notes Vault, which has none, a `post-commit` hook refreshes the bundle.
- `/load` never assumes what the User is working on. With no arguments, or with a search, it lists log titles and loads only what the User picks; exact log references and `profile` load at once. A picked log loads in full, followed by what it links to, for the User to pick from.

Decided in [Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase?](https://github.com/jknowlesdev/career-suitcase/issues/12); supersedes the notes Vault's ADR 0002 (own the Memcrate skills).

## Considered Options

- **Fork Memcrate's three skills** (the notes Vault's ADR 0002). Dropped: one maintainer, a one-vault design, discovery through a home-folder symlink, and a schema written only as prose. Its habits are kept: curated logs with Decisions, Learnings, Files Touched, Pending and Open Questions; labels; the "does it matter next week?" test, now part of `/save profile`.
- **Loading proactively** on a session's first message, as Memcrate did. Rejected: it assumes what the session is for, and spends context on every message.
- **More commands** (`/pin`, `/profile`, `/commit`, `journal-*` Skills behind aliases). Dropped: `profile` as a reserved first word of `/save` and `/load` covers them with two commands that can take on new targets later.
- **Per-Journal config** (`journal.jsonc`, a Journal `AGENTS.md`, a folder argument, creating Journals in other private folders). Deferred: with one Journal there is nothing to configure; the second Journal is fog on the map.
- **Adopt a memory server** such as Basic Memory. Rejected: it forces a permalink into every note, runs Python over SQLite, and checks schemas only on request ([Which tools capture agent sessions as schema-checked records across folders?](https://github.com/jknowlesdev/career-suitcase/issues/25)).
- **Claude Code auto memory.** Rejected: free-form notes the agent chooses, with no schema or review. It stays off, as decided in [Should agent memory live in this repo or in ~/.claude?](https://github.com/jknowlesdev/career-suitcase/issues/4).
- **Automatic capture** (hooks that summarize each transcript into disposable Session summaries for later triage). Deferred, not rejected: the shape matches known patterns ([Is there a conventional way to capture sessions as disposable digests and curate them later?](https://github.com/jknowlesdev/career-suitcase/issues/26)), but it is untested, and summarizing a session after its cache expires costs close to its full length.

## Consequences

- Committing every changed file is safe only because `/save` lists them first; in the notes Vault that list includes anything edited in Obsidian during the session.
- Loaded logs live in the session's context, not in any memory that outlasts it; compaction summarizes them like the rest of the conversation.
