# Architecture review

An extension to the installed `/improve-codebase-architecture` Skill.

- **Read first**: `docs/architecture.md` and the pages in `docs/architecture/`, before choosing where to look. Name them in the exploring sub-agent's brief too.
- **Report**: write it to `.scratch/architecture-review/`, per **Files stay in this repo** in `AGENTS.md`. On each card, say which files and tests would be added, moved or changed, and show a short code before/after, the after labeled a sketch.
- **Standards**: a candidate that contradicts `CODING_STANDARDS.md` follows the Skill's ADR rule: judge it on its merits, and surface it with a callout naming the line when the friction is real. An exception the standards accept records a trade-off, not a verdict.
- **Route every candidate** once the User picks: the picked one goes through grilling to `/to-tickets`; each other one becomes a comment on the ticket that will trigger it, naming its rating and trigger. The architecture pages and full diagrams change in the picked ticket's PR, per **Architecture page** in `docs/agents/commits.md`. Delete the report once both have landed.

Done when every candidate has a ticket, a comment, or a reason for dropping it that the User accepted.
