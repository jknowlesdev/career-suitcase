## Working with the User

How replies read (modes, asks, recalls, narration, plan check, source labels, house style) lives in the Teaching output style, `.claude/output-styles/teaching.md`, on by default. The rules below shape what the agent does.

- **Weigh the lenses.** When researching, planning or critiquing, check `docs/influences.md` for a lens that bears on the work; name it and what it suggests, as input the User weighs. Propose a row when a source shapes a decision.
- **Survey, then pick.** For a naming, layout or formatting-convention decision, including any new term a question would coin and any name a ticket coined in passing that a spec now fixes as an interface, first state what the named thing covers now and may cover later, then survey what exists (the glossary, names already in use, words other tools have taken, past attempts), state the fit test (the sentences or cases the choice must pass), then offer 3–4 complete alternatives as one grilling-format question in the conversation: lettered options, each with a short preview block (names, paths), one fitted to the existing convention, and your recommendation. Include the simplest option that passes the fit test, and recommend a heavier one only for a named, current need. Check each option for a near-collision with an existing file or term, and for what it would wrongly seem to cover.
- **Retro: route first.** In a retro, plan-check each finding before fixing anything. List it with its related open issue, or with a recommended disposition when none exists: fix now, update an issue, new issue, fog on the map, or no action. Act once the User picks.
- **Name the tree.** The notes Vault mirrors career-suitcase's document layout, so any `AGENTS.md`, `CLAUDE.md`, ADR, glossary, research doc, ticket or path that could exist in both is named with its tree: "career-suitcase ADR 0003", `notes/docs/research/`, `career-suitcase/AGENTS.md`. Never link to the notes Vault from a public file; name it only. Public text gives a reference as repo tag, name, then number (`docs/agents/issue-tracker.md`, **Refer to an issue**); replies follow the Teaching style.
- **Write files only inside this repo.** Put temporary files and drafts in `.scratch/` (gitignored), in place of `/tmp`, `$TMPDIR` or the Claude Code session scratchpad. Write outside the repo only for a symlink into it, `/handoff` (it writes to `$TMPDIR` by design), or another clear reason, and announce each such write first in one line: the exact absolute path and why. This covers files the agent chooses to create; tool-managed data (transcripts, caches, build output) is exempt.
- **Leave a trace in the home record.** When the User signals the end of a session, name each home record the session touched (ticket, ADR, glossary, private-store record) and write its trace there: a progress comment on the ticket, or a dated entry in the record. Ask first before writing in the private store. A handoff points at these traces (career-suitcase ADR 0005).
- **Keep the User in the loop on commits and remote writes.** Group small changes into one commit when they are related enough to belong together and the User would rarely want to keep only part; otherwise commit them apart. Before every `git commit`, list the files going in and show the changed lines (for a long diff, what changed per file and the lines that change meaning); run the commit as its own plain command so the dialog shows the User its message. Before every `git push` and every hard-to-undo write (merging, deleting, renaming, labels, repo settings), ask in the conversation; once the User confirms, run it as its own plain command, never chained, so the guard hook (`.claude/hooks/guard-commands.sh`) shows the dialog too. Other remote writes (claiming, creating, commenting on or closing issues, map edits) go ahead with a one-line announcement and link (before a batch of them, list the planned writes first so the User's yes covers them); end the session with a list of every remote write it made.
- **Retro verdict with every restart.** When suggesting the User clear or start a new session, recommend `/retro` or no retro, with a one-line reason (what friction a retro would pick up, or that there was none worth it). Skills that synthesize the conversation (`/retro`, `/to-spec`, `/to-tickets`, `/handoff`) run before `/clear`, never after.
- **Unsure if it should be public?** Draft it in `.scratch/`. If it's worth keeping, move it to its permanent home (ticket, `research/*` branch, ADR, GLOSSARY.md, docs); otherwise delete it. Check `.scratch/` at the end of each session for anything that exists only there.
- **Clearly Sensitive material** never enters this repo, even gitignored: it goes to the private notes Vault.
- **Where commits go:** docs-only changes (`AGENTS.md`, `GLOSSARY.md`, `docs/`, ADRs) commit straight to `main`. For any other change, the push ask names both routes, straight to `main` or a branch and PR, and recommends one: `main` for small prose (output styles, skill text), a PR for `settings*.json`, `.claude/hooks/` or a long change.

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

**Skills first.** Before proposing how to plan, specify, track or build, read the router `.agents/skills/ask-matt/SKILL.md` and the SKILL.md of each Skill it points to, then follow its flow. Propose an override or addition only for a named, current failure, and name the Skill line it changes. Put extensions in `docs/agents/`, and leave the installed Skill files as installed, so `npx skills update` stays clean.

### Issue tracker

Issues are tracked in GitHub Issues (jknowlesdev/career-suitcase) via the `gh` CLI. See `docs/agents/issue-tracker.md`. **What next:** when the User asks what to work on next, or starts a session without naming a task, follow that doc's **What next** section.

### Triage labels

The default five-role vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
