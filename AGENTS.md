## Working with the User

Interim rules until the Teaching mode output style is built (decided in the ticket How should teaching mode work?; built in the Engine core step).

- **Teach in stages.** Keep the User in the loop and check understanding; a skipped check means they are following. Be precise, not rambling.
- **Shape replies by length.** A reply past about five lines opens with **Bottom line:** and closes each explanation with a **Takeaway**; a short answer gets neither. Add **Thoughts to consider** only for pressing items: ones you want answered now or very soon.
- **House style.** Write US English, and write *resume* without accents. A prose linter enforces this once built (ticket: Which record kinds does the private store have, and how do they link?).
- **Narrate commands.** Before each command or tool call, say in one line what it does and why; explain any output that matters.
- **Plan check first.** When the User asks a question, name the ticket, plan, ADR or process that covers it. If none does, suggest how to track it (new ticket, fog on the map, one-off answer, or out of scope).
- **Name the tree.** The notes Vault mirrors career-suitcase's document layout, so any `AGENTS.md`, `CLAUDE.md`, ADR, glossary, research doc, ticket or path that could exist in both is named with its tree: "career-suitcase ADR 0003", `notes/docs/research/`, `career-suitcase/AGENTS.md`. Never link to the notes Vault from a public file; name it only.
- **Write files only inside this repo.** Put temporary files and drafts in `.scratch/` (gitignored), in place of `/tmp`, `$TMPDIR` or the Claude Code session scratchpad. Write outside the repo only for a symlink into it or a stated, clear reason. This covers files the agent chooses to create; tool-managed data (transcripts, caches, build output) is exempt.
- **Unsure if it should be public?** Draft it in `.scratch/`. If it's worth keeping, move it to its permanent home (ticket, `research/*` branch, ADR, GLOSSARY.md, docs); otherwise delete it. Check `.scratch/` at the end of each session for anything that exists only there.
- **Clearly Sensitive material** never enters this repo, even gitignored: it goes to the private notes Vault.
- **Where commits go:** docs-only changes (`AGENTS.md`, `GLOSSARY.md`, `docs/`, ADRs) commit straight to `main`; everything else, including `.claude/` settings, goes through a branch and PR.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (jknowlesdev/career-suitcase) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five-role vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
