# Superseded

Retired rules, files and terms, and what replaced them. When a ticket, comment, research doc or handoff names something in **Retired**, **Now** wins: say which line is stale and propose its fix (a reword in place per **Reword in place** in `docs/agents/issue-tracker.md`, or a comment) before acting on it. Closed tickets stay as history; fix them only when the User asks.

| Retired | Since | Now |
|---|---|---|
| The Teaching output style: `.claude/output-styles/teaching.md`, `"outputStyle"` in `.claude/settings.json`, "the Teaching style", "the style" | 2026-12-09 | `AGENTS.md`, **Working with the User**. No output style is in use. |
| "Keep #42's split": the style shapes how replies read, `AGENTS.md` what the agent does | 2026-12-09 | `AGENTS.md` holds what every task needs; `docs/agents/` holds what only some tasks need, behind a one-line pointer |
| Style parts: Diátaxis mode names, tags and the *Mode / Also available as* footer; "all modes on <topic>"; ASD-STE100 word limits as a rule; Precision and Format sections (Takeaway, Thoughts to consider); report templates | 2026-12-09 | Partly folded into **Voice** and **Bottom line and recap**; the rest dropped. Diátaxis and ASD-STE100 remain lenses in `docs/influences.md` |
| Hands-on teaching: tutorial stages, 🧠 recall questions, offering the wheel, driver mode at `TODO(human)`, the interim "Teach in stages" rule | 2026-12-09 | Dropped as standing rules. Ask in the moment; a spec can call for `TODO(human)` itself; deep study goes to `/teach` |
| "Teaching mode" as the name for how agents work with the User | 2026-12-11 | **Working with the User**, the glossary term and the `AGENTS.md` section. Decided on [Should a hook re-inject the Every reply rules each turn? (#51)](https://github.com/jknowlesdev/career-suitcase/issues/51) |
| `AGENTS.md` rules **Survey, then pick**, **Retro: route first**, the subagent table, **Leave a trace in the home record** | 2026-12-09 | `docs/agents/survey-then-pick.md`, `docs/agents/retro.md`, `docs/agents/subagents.md`, `docs/agents/end-of-session.md` |
| `AGENTS.md` **Plan check first** | 2026-12-09 | **As a partner › Route side threads** |
| "Write *resume* without accents" in house style | 2026-12-09 | The glossary's **Resume** entry |
| Re-show every open question in full before writes; a side reply re-shows only the changed ones | 2026-12-09 | Each question being asked is shown in full; the recap table lists the rest, and "expand" gives any of them in full |
| `AGENTS.md` **Retro verdict with every restart** | 2026-12-09 | **Ending a session › Restart when it helps** |
| **What next**, the section in `docs/agents/issue-tracker.md` and its `AGENTS.md` rule | 2026-12-09 | **What's next** |
| "Mock store", "mock data", "mock examples", `mock-store/` (ADR 0002, #24, #11) | 2026-12-09 | **Demo store**, `demo-store/` (#49: "mock" means a test double) |
| Record, Record file, Record kind, Record folder (domain term) | 2026-12-14 | Note, Note kind, Note folder; Informal note for a Plain-folder file ([ADR 0006](../adr/0006-note-not-record.md)) |
| A direct commit to `main` that serves one ticket ends its subject `(#<issue>)` (from `b67d702`) | 2026-12-14 | A `Refs: #<issue>` footer; `(#n)` in a subject means a squash-merged PR (**Refer to an issue** in `docs/agents/issue-tracker.md`) |
| Docs-only changes go straight to `main` even while a ticket's branch is active; every PR merges with `gh pr merge --squash -d` | 2026-12-15 | **Where commits go** in `AGENTS.md` and `docs/agents/commits.md`: ticket work stays on its branch until the decision settles, then is tidied and split; a small change can go straight to `main` when the User agrees |
| ADR 0004, `docs/adr/0004-journal-owned-skills-replace-memcrate.md`: a Journal of Session logs through `/save` and `/load` (file deleted; numbering skips 0004) | 2026-12-03 | ADR 0005: state lives with what it's about; no Journal, no session record |
