# State lives with what it's about: no Journal, no session record

There is no separate record of working sessions. Every piece of work has a home record (a wayfinder map or ticket, an ADR, the glossary, a commit, a `/teach` workspace, a private-store record), and a session leaves its trace there: a progress comment on the ticket, or a dated entry in the record itself. When the **User** signals the end of a session, the agent names each home record the session touched and writes the trace, asking first in the private store. What cuts across all work (current focus and priorities) lives in one short private **Profile** that links to the records it concerns; a deadline lives on its own record. `/handoff` writes a disposable bridge to `.scratch/handoffs/` that points at those traces and never replaces them.

Decided 2026-12-03 in [Do we need a Journal, or does each piece of work's home record carry its state?](https://github.com/jknowlesdev/career-suitcase/issues/27); amended 2026-12-16, no ticket (handoffs move into `.scratch/handoffs/`).

## Considered Options

- **A Journal of schema-checked Session logs, reached through user-only `/save` and `/load`** ([ADR 0004](0004-journal-owned-skills-replace-memcrate.md), decided in [Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase? (#12)](https://github.com/jknowlesdev/career-suitcase/issues/12)). Dropped: every job it did already had a home (where an effort stands, why something was decided, what happened when), so a Journal would copy those homes and drift from them. Only focus, priorities and deadlines lacked one, and the Profile and the Notes' own fields cover them.
- **A shrunken Journal** for work with no other home. Dropped: every record kind carrying a status and a dated history gives that work a home instead.
- **Saving handoffs into the private store, or redefining `$TMPDIR`.** Dropped: a handoff is disposable by design, and `$TMPDIR` is user-only and outside every repo; redefining it would move every tool's temp files into the repo.
- **`/handoff` as installed, in `$TMPDIR`, symlinked into `.scratch/handoffs/`** (until 2026-12-16). Dropped: it was the one exception to drafts living in `.scratch/`, and its links dangle once macOS clears `$TMPDIR`. `.scratch/` carry-over is listed at each session start, so a stale handoff is still seen.

## Consequences

- A trace is only as reliable as the agent remembering to write it. A `/clear` with no warning leaves none; cheap hooks that record *that* a session happened (breadcrumbs, and every write outside the current folder) were ruled out of scope in [How do sessions leave breadcrumbs a log could be derived from? (#29)](https://github.com/jknowlesdev/career-suitcase/issues/29) on 2026-12-08; `AGENTS.md`'s rule to announce writes outside the repo covers part of the gap.
- `.scratch/` exists only where a folder is public, to hold drafts whose Exposure is undecided. In a private folder, a draft goes to its home and a throwaway to `$TMPDIR`; a private folder gets none.
