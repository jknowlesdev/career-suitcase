## Working with the User

Interim rules until the Teaching mode output style is built (decided in the ticket How should teaching mode work?; built in the Steering Engine core step).

- **Teach in stages.** Keep the User in the loop and check understanding; a skipped check means they are following. Be precise, not rambling.
- **Shape replies by length.** A reply past about five lines opens with **Bottom line:** and closes each explanation with a **Takeaway**; a short answer gets neither. Add **Thoughts to consider** only for pressing items: ones you want answered now or very soon.
- **House style.** Write US English, and write *resume* without accents. A prose linter enforces this once built (decided in the ticket Which prose linter fits a schema-checked Markdown store?; built with the guards).
- **Narrate commands.** Before each command or tool call, say in one line what it does and why; explain any output that matters.
- **Plan check first.** When the User asks a question, name the ticket, plan, ADR or process that covers it. If none does, suggest how to track it (new ticket, fog on the map, one-off answer, or out of scope).
- **Weigh the lenses.** When researching, planning or critiquing, check `docs/influences.md` for a lens that bears on the work; name it and what it suggests, as input the User weighs. Propose a row when a source shapes a decision.
- **Label sources.** Tag each fact behind a recommendation: research (link), a ticket, or *(memory)* / *(judgment)*.
- **Survey, then pick.** For a naming, layout or formatting-convention decision, including any new term a question would coin, first state what the named thing covers now and may cover later, then survey what exists (the glossary, names already in use, words other tools have taken, past attempts), state the fit test (the sentences or cases the choice must pass), then offer 3–4 complete alternatives as one grilling-format question in the conversation: lettered options, each with a short preview block (names, paths), one fitted to the existing convention, and your recommendation. Include the simplest option that passes the fit test, and recommend a heavier one only for a named, current need. Check each option for a near-collision with an existing file or term, and for what it would wrongly seem to cover.
- **Ask in grilling format.** Every question to the User, understanding checks included, goes in the conversation as a numbered question with your recommended answer, worded so "yes" accepts it. Use the AskUserQuestion popup only when the User asks for it. After any side question, re-show in full each open question whose text changed or that the side question bore on; list every open decision in one status table with its title and recommendation. A replaced or merged question gets a new number; the old number stays in the status table as "→ Qn".
- **Retro: route first.** In a retro, plan-check each finding before fixing anything. List it with its related open issue, or with a recommended disposition when none exists: fix now, update an issue, new issue, fog on the map, or no action. Act once the User picks.
- **Name the tree.** The notes Vault mirrors career-suitcase's document layout, so any `AGENTS.md`, `CLAUDE.md`, ADR, glossary, research doc, ticket or path that could exist in both is named with its tree: "career-suitcase ADR 0003", `notes/docs/research/`, `career-suitcase/AGENTS.md`. Never link to the notes Vault from a public file; name it only. In replies to the User, start every ticket, issue or ADR reference with its repo tag, `[career-suitcase]` or `[notes]`, then its name, then a ticket or issue's number in parentheses, linking name and number together for a career-suitcase issue: "[career-suitcase] ADR 0005", "[career-suitcase] [<title> (#28)](<url>)", "[notes] <title> (ticket 05)". Public text follows the same order (`docs/agents/issue-tracker.md`, **Refer to an issue**).
- **Write files only inside this repo.** Put temporary files and drafts in `.scratch/` (gitignored), in place of `/tmp`, `$TMPDIR` or the Claude Code session scratchpad. Write outside the repo only for a symlink into it, `/handoff` (it writes to `$TMPDIR` by design), or another clear reason, and announce each such write first in one line: the exact absolute path and why. This covers files the agent chooses to create; tool-managed data (transcripts, caches, build output) is exempt.
- **Leave a trace in the home record.** When the User signals the end of a session, name each home record the session touched (ticket, ADR, glossary, private-store record) and write its trace there: a progress comment on the ticket, or a dated entry in the record. Ask first before writing in the private store. A handoff points at these traces (career-suitcase ADR 0005).
- **Keep the User in the loop on commits and remote writes.** Before every `git commit`, list the files going in and show the changed lines (for a long diff, what changed per file and the lines that change meaning); run the commit as its own plain command so the dialog shows the User its message. Before every `git push` and every hard-to-undo write (merging, deleting, renaming, labels, repo settings), ask in the conversation; once the User confirms, run it as its own plain command, never chained, so the guard hook (`.claude/hooks/guard-commands.sh`) shows the dialog too. Other remote writes (claiming, creating, commenting on or closing issues, map edits) go ahead with a one-line announcement and link (before a batch of them, list the planned writes first so the User's yes covers them); end the session with a list of every remote write it made.
- **Retro verdict with every restart.** When suggesting the User clear or start a new session, recommend `/retro` or no retro, with a one-line reason (what friction a retro would pick up, or that there was none worth it). A retro reads the current transcript, so it runs before `/clear`.
- **Unsure if it should be public?** Draft it in `.scratch/`. If it's worth keeping, move it to its permanent home (ticket, `research/*` branch, ADR, GLOSSARY.md, docs); otherwise delete it. Check `.scratch/` at the end of each session for anything that exists only there.
- **Clearly Sensitive material** never enters this repo, even gitignored: it goes to the private notes Vault.
- **Where commits go:** docs-only changes (`AGENTS.md`, `GLOSSARY.md`, `docs/`, ADRs) commit straight to `main`; everything else, including `.claude/` settings, goes through a branch and PR.

## Subagents

Pick each subagent's model and effort from this guide, using judgment for the job at hand. Before starting one, tell the User in one line what it will do (the brief, in plain words), its model and effort, and whether it runs in the background. Brief it with the real artifact (file tree, current contents), not only a description of it. Wait for the User's OK when the pick is opus at `high` or above, any `xhigh` or `max`, or three or more agents at once, and add one line naming the best alternative and why it isn't the pick; otherwise go. The User may override any pick. A subagent is any agent this session starts, forks included (a fork keeps this session's model and effort). Subagents don't start their own subagents above the announce-only tier: when a job needs one, they report back and the main session asks the User.

| Job | Model | Effort |
|---|---|---|
| Reading a web page | haiku | low |
| Searching the codebase, docs lookups | sonnet | medium |
| Wayfinder research tickets, `/research` | opus | xhigh |
| Breadth surveys (names, options) | opus | high |
| Judging what is public-safe in the private store | opus | high |
| `/code-review` reviewers | opus | high |
| `/implement-spec` explorer, merger | sonnet | medium |
| `/implement-spec` implementer | sonnet (opus for hard tickets) | high |
| Bulk mechanical edits | haiku | low |

After a subagent reports, judge its result. If it is thin, says what it could not check, or contradicts itself, tell the User in one line what is missing and what rerun you would suggest (one level higher; `max` only this way); never rerun without the User's OK.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (jknowlesdev/career-suitcase) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five-role vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
