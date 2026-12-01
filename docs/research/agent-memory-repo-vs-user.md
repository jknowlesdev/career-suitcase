# Should agent memory live in this repo or in ~/.claude?

Research note, 2026-12-01. Checked against Claude Code v2.1.333 (installed locally). Options are at the end; this note does not pick one.

Main sources:
- Memory docs: https://code.claude.com/docs/en/memory (cited below as [MEM])
- Subagent docs: https://code.claude.com/docs/en/sub-agents (cited as [SUB])
- Best-practices docs: https://code.claude.com/docs/en/best-practices (cited as [BP])
- Changelog: https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md (cited as [CL])
- AGENTS.md spec: https://agents.md/
- GitHub issues on anthropics/claude-code, cited by number. Issue `#N` means https://github.com/anthropics/claude-code/issues/N.

---

## 1. Every memory layer, where it lives, and whether git shares it

Claude Code concatenates these layers into context. Later layers do not override earlier ones. They load from broadest to most specific [MEM].

| Layer | Location | Written by | In git? | Source |
|---|---|---|---|---|
| Managed policy CLAUDE.md | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`, or the `claudeMd` key in managed-settings.json | IT/admin | No (deployed by MDM) | [MEM] |
| User CLAUDE.md | `~/.claude/CLAUDE.md` | You | No. Applies to all your projects | [MEM] |
| User rules | `~/.claude/rules/*.md` | You | No | [MEM] |
| Project CLAUDE.md | `./CLAUDE.md` or `./.claude/CLAUDE.md` | You or the team | **Yes**: "Team members via source control" | [MEM] |
| AGENTS.md | `./AGENTS.md`. Read directly only if there is no CLAUDE.md or CLAUDE.local.md, unless the **Project instructions** setting says otherwise. Can also be pulled in with `@AGENTS.md` | You or the team | **Yes** | [MEM], https://agents.md/ |
| Project rules | `./.claude/rules/**/*.md`. Can be path-scoped with `paths:` frontmatter | You or the team | **Yes** | [MEM] |
| `@imports` | Any file referenced as `@path` from a CLAUDE.md. Paths are relative to the importing file, up to 4 hops deep. Imports outside the repo trigger an approval dialog once | You | Depends on where the target file lives | [MEM] |
| CLAUDE.local.md | `./CLAUDE.local.md`. Docs say "add to `.gitignore`". It exists only in the worktree where you created it | You | **No** (by convention) | [MEM], [BP] |
| Auto memory | `~/.claude/projects/<project>/memory/`: a `MEMORY.md` index (first 200 lines or 25KB loaded at session start) plus topic files read on demand | **Claude** | **No**. It is "machine-local… not shared across machines or cloud environments" and is exempt from transcript cleanup | [MEM] |
| Subagent memory | Set by the `memory:` field: `user` uses `~/.claude/agent-memory/<agent>/`, `project` uses `.claude/agent-memory/<agent>/`, `local` uses `.claude/agent-memory-local/<agent>/` | Claude (subagent) | `project` scope **yes**. The docs call it "the recommended default scope. It makes subagent knowledge shareable via version control" | [SUB] |

Other facts that bear on the decision:
- Auto memory saves four kinds of note: `user` (your role and preferences), `feedback` (your corrections), `project` (ongoing work and decisions) and `reference` (pointers to outside resources). It skips anything already in CLAUDE.md or derivable from the code [MEM]. The `user` and `feedback` types are the most likely to be personal.
- If you say "remember X", Claude saves it to auto memory. You have to say "add this to CLAUDE.md" to get it into the repo file instead [MEM].
- This repo currently holds one auto-memory note at `~/.claude/projects/<project-slug>/memory/teaching-reply-format.md` (type `feedback`, about the teaching reply format). Its frontmatter includes `originSessionId` and a `modified` timestamp. Claude Code adds `modified` automatically [MEM].
- Pitfall: in a repo that relies on AGENTS.md alone, adding a `CLAUDE.local.md` stops Claude from reading AGENTS.md [MEM]. This is an open bug with +13 reactions (#96117). This repo is not affected, because `CLAUDE.md` imports `@AGENTS.md`.
- AGENTS.md is described as "a dedicated, predictable place to provide the context and instructions to help AI coding agents". The spec says nothing about memory, personal overrides, or whether to commit the file (https://agents.md/).

## 2. Can auto memory be turned off or pointed at a repo folder?

**Turning it off.** There are three ways [MEM]:
- `"autoMemoryEnabled": false` in a project's settings. This works in `.claude/settings.json` (committed) or `.claude/settings.local.json`.
- The `/memory` toggle, which writes the setting to `~/.claude/settings.json` and so applies everywhere.
- The env var `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`.

The off switch was requested in #23544 (+6). That issue's complaints included "Shadow state" and "Not git-tracked… can't be committed, reviewed in PRs". `--bare` also disables auto memory fully [CL 2.1.x, "Added `--bare` flag"].

**Pointing it somewhere else.** The `autoMemoryDirectory` setting arrived in v2.1.74 [CL]. Per the docs, "The value must be an absolute path or start with `~/`". It can be set at any settings scope. In a project's settings it is honoured under the workspace-trust rule, and it is ignored for repo-chosen directories while `permissions.blockReadsOutsideWorkingDirectories` is on [MEM] [CL 2.1.273].

**Conflicting source on relative paths.** Maintainer `bcherny`, closing #28276, wrote that you can set `{ "autoMemoryDirectory": ".claude/memory" }` in `.claude/settings.json` and "Remember to gitignore it if you don't want it committed" (https://github.com/anthropics/claude-code/issues/28276). That contradicts the docs. I tested it on v2.1.333 using throwaway git repos and `claude -p`:
- **Relative** `.claude/memory` in `.claude/settings.json` was **ignored**: memory stayed at `~/.claude/projects/<slug>/memory/`.
- **Absolute** path in `.claude/settings.json` was **honoured**.
- **Absolute** path in `.claude/settings.local.json` was **honoured**. Older reports that the local scope was ignored (#55801, #49995) no longer reproduce.

**What this means in practice.** Redirecting auto memory into the repo needs a machine-specific absolute path. That belongs in the gitignored `.claude/settings.local.json`, or in `~/.claude/settings.json` if every project should use it. The other route is a committed `~/`-relative path, which only works if the repo sits at the same path under `~` on every machine.
- An open request to allow relative paths or env vars exists: #87517 (+7), "can not easily source control your memory files". Earlier requests were closed as duplicates (#34146).

**What fills the gap if auto memory is off.** The docs offer only the manual layers: CLAUDE.md or AGENTS.md, `.claude/rules/`, `@imports`, CLAUDE.local.md, and skills for procedures [MEM] [BP]. You would then ask explicitly ("add this to CLAUDE.md") rather than relying on Claude's own notes.

## 3. Is "memory hidden in ~/.claude" a common complaint?

It is a recurring theme, but the signal is moderate rather than loud. Reaction counts come from the GitHub search API on 2026-12-01. There are 1,683 issues labelled `memory` in total; most of them are about other things.

Directly on point (wanting memory in the repo, under git, or visible):

| Issue | State | Reactions | Gist |
|---|---|---|---|
| #28276 Configurable auto-memory location | closed (shipped as `autoMemoryDirectory`) | +24 | Use cases: git sync across machines, team-shared memory, backup |
| #23544 Need ability to disable auto-memory | closed (shipped) | +6 | "Shadow state", "Not git-tracked", "Not portable across CLIs (AGENTS.md)" |
| #87517 autoMemoryDirectory should support local repo storage | open | +7 | Relative paths so memory can be committed |
| #90394 Store per-project memory inside the project directory | open | +2 | Workaround: copy memory into the project by hand |
| #25221 Auto-load git-tracked `.claude/memory/` | closed as duplicate | +1 | Separates "CLAUDE.md = instructions" from "memory = learned knowledge" |
| #98215 Automatic knowledge/memory sharing to git | open, stale | 0 | Wants learnings written to e.g. `docs/SESSION_LEARNINGS.md` |
| #38536 Shared Team Memory | open | +12 | Team handoffs |

Related, about where the state lives or how portable it is, rather than about visibility:
- #25739 Portable project memory across machines (open, +31, 37 comments)
- #34437 Worktrees should share project directory (open, +51)
- #2350 Follow XDG spec (+97). This is about `~/.claude` layout generally, not memory.
- #81392 Separate portable config from machine-local state (closed, not planned)

How to read the signal:
- Interest is real, sustained since February 2026, and partly met by maintainers: the off switch and `autoMemoryDirectory` both shipped.
- No single "memory belongs in git" issue has more than about 25 reactions. Portability across machines (+31) and worktree sharing (+51) draw more votes than visibility does.
- Several issues were auto-closed as duplicates by a bot, which spreads the votes thinly.
- I found no maintainer statement that auto memory is meant to stay hidden. The maintainer comment on #28276 treats an in-repo directory as a supported choice.

For contrast, Anthropic's own team practice for *instructions* is fully in git. Boris Cherny (Claude Code lead) wrote: "Our team shares a single CLAUDE.md for the Claude Code repo. We check it into git, and the whole team contributes multiple times a week. Anytime we see Claude do something incorrectly we add it to the CLAUDE.md" (https://twitter.com/bcherny/status/2007179832300581177, 2026-01-02). I read this through a threadreader copy (https://threadreaderapp.com/thread/2007179832300581177.html), not on X directly. The docs likewise put personal preferences in a gitignored CLAUDE.local.md [BP].

## 4. Trade-offs of repo-managed memory for a public repo

**Gains**
- **Visible and reviewable.** Claude's notes show up in `git status` and diffs, and can go through PRs. This answers the "shadow state" complaint (#23544).
- **Portable.** Memory follows `git clone` or `git pull` to every machine and cloud session. Auto memory does not: it is machine-local [MEM], and #25739 and #90394 describe the pain.
- **Shared with other tools.** Markdown in AGENTS.md or `docs/agents/` can be read by any agent. Auto memory is Claude-only (#23544, point 3).
- **Durable.** It is backed up with the repo. #28276 notes that `~/.claude` is easy to lose when a machine is wiped.

**Costs and risks**
- **Leaking private information publicly.** Auto memory's `user` and `feedback` types record your role, expertise and preferences [MEM]. Pointing auto memory at a tracked folder means Claude writes them where `git add -A` will pick them up. Frontmatter also carries `originSessionId` and timestamps. Once something is pushed to a public repo, assume it is permanent. Anything about the job search, employers, contacts or salary is especially risky in a repo called career-suitcase.
- **Unreviewed writes by Claude.** Auto memory writes without asking [MEM]. In the repo, that means noise in `git status` and a risk of committing it by accident. Changing it is still reviewable, but only if you look.
- **Noisy history.** Claude rewrites `MEMORY.md` to stay under its 200-line / 25KB limit [MEM], which means frequent small churn commits.
- **Config friction.** A relative `autoMemoryDirectory` does not work (tested above), so each machine needs its own `settings.local.json` entry.
- **Unstable for others.** Contributors or forks inherit your project-scope notes if you commit them.
- **Context cost is the same either way.** CLAUDE.md and its imports load in full every session. The docs recommend keeping each file under 200 lines [MEM].

**What must stay local, and where**
- Personal, sensitive or machine-specific items: `CLAUDE.local.md` (gitignored, per worktree), or a home-directory import such as `@~/.claude/my-project-instructions.md`, which works across worktrees [MEM].
- Preferences that apply across all projects: `~/.claude/CLAUDE.md` or `~/.claude/rules/` [MEM].
- Anything left in auto memory stays in `~/.claude/projects/...`. You can view and edit it with `/memory` [MEM].

## 5. Patterns in use (cited where seen)

1. **Committed instructions with an `@import` hub.** CLAUDE.md contains `@AGENTS.md` and AGENTS.md points to `docs/agents/*.md`. The docs recommend this for sharing with other tools [MEM]. **This repo already does it.**
2. **`.claude/rules/` topic files.** These are committed and can be path-scoped [MEM].
3. **Skills for procedures.** `.claude/skills/<name>/SKILL.md`, committed [BP].
4. **Subagent `memory: project`.** Claude-written, but lands in `.claude/agent-memory/` under git. This is the docs' recommended scope [SUB].
5. **Auto memory redirected into the repo.** An absolute `autoMemoryDirectory` in `settings.local.json`. Maintainer-endorsed (#28276), with the caveat to gitignore the folder if it should stay out of commits.
6. **Hand-copied memory or state files in the repo.** The workaround described in #90394. #98215 asks for this to be automatic (e.g. `docs/SESSION_LEARNINGS.md`).
7. **One team CLAUDE.md updated after every mistake.** Anthropic's own practice (Boris Cherny's thread above).

## Options (for the user to decide)

| Option | What it means | Pros | Cons |
|---|---|---|---|
| **A. Status quo** | Auto memory stays on in `~/.claude`. Committed CLAUDE.md, AGENTS.md and docs/agents hold the shared rules | Zero setup, no leak risk | Hidden, machine-local state. This is exactly what the user dislikes |
| **B. Auto memory off, everything curated in the repo** | Set `"autoMemoryEnabled": false` in committed `.claude/settings.json`. Ask Claude to write lessons into AGENTS.md, `docs/agents/` or `.claude/rules/` through normal reviewed edits. Put private items in CLAUDE.local.md | Fully visible, reviewed, portable, readable by any tool. No hidden state | You must say "add to AGENTS.md". Claude no longer learns passively. Personal items need a separate home |
| **C. Auto memory redirected into a repo folder, gitignored** | Absolute `autoMemoryDirectory` in `settings.local.json` pointing at e.g. `.claude/memory/`, which is gitignored | Visible in the editor, next to the code. No public leak | Still not versioned or portable. Needs per-machine config |
| **D. Auto memory redirected into a repo folder, committed** | As C, but the folder is tracked | Visible, versioned, portable via git | Claude writes personal `user` and `feedback` notes straight into a public repo. Churn. Every commit needs vigilance |
| **E. Hybrid** | Auto memory off or kept local. A committed `docs/agents/` file for project preferences that are fine to publish (e.g. the teaching reply format). CLAUDE.local.md or `~/.claude` for private items. Optionally, periodically promote useful auto-memory notes into the repo by hand | Public material is reviewed, private material stays private | Two places to look. Promoting notes is a manual step |

Open questions:
- Which current and future preferences would the user be happy to publish?
- Will other people or forks use this repo's agent docs?
- Does the user work on more than one machine or in cloud sessions? (That decides how much portability matters.)
