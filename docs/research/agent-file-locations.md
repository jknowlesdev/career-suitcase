# Where should an AI coding agent write temp files and drafts?

Researched 2026-12-01 against primary sources (vendor docs, specs, man pages, source).

## Verdict

**Contested-with-conditions. It is not bad practice, but it is not the vendor default either.**

- A project-local, gitignored work dir is a mainstream pattern (Rails `tmp/`, `.next/`, `.venv`, `.pytest_cache`, Aider's `.aider*`).
- Agent sandboxes all allow writes to the project dir. Most also allow a temp dir. None forbid in-repo scratch.
- Claude Code's own default points the other way: its scratchpad is for "drafts that don't belong in your project", under the system temp dir. Your rule overrides that default. That is allowed, but say so on purpose.
- The rule is sound if: `.scratch/` stays ignored (ideally self-ignoring), secrets never go there, and the rule leaves room for tool-managed locations (auto memory, transcripts, tool caches) that you don't control anyway.

## 1. What agent vendors document

### Claude Code

- The scratchpad is "a per-session directory that Claude Code gives Claude for temporary files: intermediate results, helper scripts, and drafts that don't belong in your project." Claude "uses it instead of `/tmp`." [Claude Code: .claude directory, Session scratchpad](https://code.claude.com/docs/en/claude-directory#session-scratchpad-directory)
- It lives under the system temp dir (macOS: `/private/tmp/claude-<uid>/<project>/<session-id>/scratchpad/`). "Your operating system can also clear it, such as on restart. To keep something Claude wrote there, ask Claude to move it into your project." [same page](https://code.claude.com/docs/en/claude-directory#session-scratchpad-directory)
- Local check: `/private/tmp/claude-501` is mode `0700`, owned by the user. So the scratchpad is private, not world-readable.
- `claude purge` does not touch the scratchpad; a purged session's scratchpad "stays until you delete it or your operating system clears the temp directory." [same page, Clear local data](https://code.claude.com/docs/en/claude-directory#clear-local-data)
- Sandbox default writes: "the working directory, a per-user temp directory, and directories you've added." Claude Code sets `$TMPDIR` to that per-user dir. [Claude Code: Sandboxing](https://code.claude.com/docs/en/sandboxing)
- Working directory boundary: in Manual mode, "Claude Code asks you before its file tools read or write outside the folder where it was started." It is only a prompt; approved Bash "can still write anywhere your user account can." [Claude Code: Security](https://code.claude.com/docs/en/security)
- Accept Edits mode auto-approves file edits "for paths in the working directory. Other Bash commands and out-of-scope paths still prompt." [same page](https://code.claude.com/docs/en/security)
- Claude Code itself writes to `~/.claude`: auto memory at `~/.claude/projects/<project>/memory/`, transcripts, file history, plans. [Claude Code: Memory](https://code.claude.com/docs/en/memory), [.claude directory, Application data](https://code.claude.com/docs/en/claude-directory#application-data)
- Vendor precedent for in-repo, gitignored personal files: `CLAUDE.local.md` at project root, "Add `CLAUDE.local.md` to your `.gitignore`"; `.claude/settings.local.json` is "gitignored when Claude Code saves a setting to it." [Memory](https://code.claude.com/docs/en/memory), [.claude directory](https://code.claude.com/docs/en/claude-directory)

### OpenAI Codex CLI

- `workspace-write` lets the agent "edit within the workspace." [Codex: Sandboxing](https://learn.chatgpt.com/docs/sandboxing)
- `$TMPDIR` and `/tmp` are writable roots by default in workspace-write: the config has `exclude_tmpdir_env_var` ("Exclude `$TMPDIR` from writable roots") and `exclude_slash_tmp` ("Exclude `/tmp` from writable roots"). [Codex: Config reference](https://learn.chatgpt.com/docs/config-file/config-reference)

### Gemini CLI

- macOS Seatbelt default `permissive-open` "confines writes to the project directory while allowing broad file reads and network access." The docs do not mention a temp dir. [Gemini CLI: Sandbox](https://geminicli.com/docs/cli/sandbox/)

### GitHub Copilot coding agent

- Runs in a GitHub Actions runner or cloud sandbox. "Copilot can only make changes in the repository specified when you start a task." [GitHub Docs: About coding agent](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent)
- Not directly relevant: the machine is throwaway, so temp location matters less.

### Aider

- Writes its history files into the repo (`.aider.chat.history.md`, `.aider.input.history`) and, by default, adds `.aider*` to `.gitignore` (`--gitignore`, default True). [Aider: Options](https://aider.chat/docs/config/options.html)
- This is the closest vendor precedent for exactly your rule: agent working files live in the repo, gitignored.

### Cursor

- Not verified. The Cursor docs URL redirected off-domain during research, so no claim is made.

**Section takeaway:** every sandbox treats the project dir as writable. Claude Code and Codex also open a temp dir; Gemini's default does not. Claude Code's default guidance prefers temp for throwaway drafts. Aider prefers in-repo, gitignored.

## 2. OS and platform standards

- POSIX: `TMPDIR` names "a pathname of a directory made available for programs that need a place to create temporary files." It is a place offered, not a place required. [POSIX.1-2024, ch. 8](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap08.html)
- FHS: "Programs must not assume that any files or directories in /tmp are preserved between invocations of the program." `/var/tmp` is for temp data that survives reboot. [FHS 2.3](https://www.pathname.com/fhs/pub/fhs-2.3.html) (FHS 3.0 site blocked automated fetch; the wording is unchanged in substance.)
- systemd example config ages `/var/tmp` at 30 days (`d /var/tmp 1777 root root 30d`). [tmpfiles.d(5)](https://www.freedesktop.org/software/systemd/man/latest/tmpfiles.d.html)
- XDG: `XDG_CACHE_HOME` is for "user-specific non-essential data files"; `XDG_STATE_HOME` for state that persists across restarts; `XDG_RUNTIME_DIR` "MUST be owned by the user", mode 0700, and files "MUST not survive reboot." [XDG Base Directory spec](https://specifications.freedesktop.org/basedir/latest/)
- macOS: `_CS_DARWIN_USER_TEMP_DIR` (what `$TMPDIR` points to) is created with mode 0700 and "files in this location may be cleaned (removed) by the system if they are not accessed in 3 days." [confstr(3), local man page on macOS]
- Apple: the system "will periodically purge these files when your app is not running; therefore, you cannot rely on these files persisting." [Apple File System Programming Guide](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html)

**Section takeaway:** temp dirs are meant for disposable files. None of these standards cover "drafts a human wants to review later." Drafts you may keep are a poor fit for temp by the standards' own definitions.

## 3. Security guidance on temp files

- CWE-379: "The product creates a temporary file in a directory whose permissions allow unintended actors" access. Mitigation: "store sensitive tempfiles in a directory which is not world readable -- i.e., per-user directories." [CWE-379](https://cwe.mitre.org/data/definitions/379.html)
- CWE-377 (Insecure Temporary File) is now marked deprecated by MITRE; its mappings point to CERT FIO00-J, "Do not operate on files in shared directories." [CWE-377](https://cwe.mitre.org/data/definitions/377.html)
- Bare `/tmp` on macOS is `drwxrwxrwt` (shared, sticky). macOS `$TMPDIR` and Claude's scratchpad parent are 0700 (per-user). So the real risk is bare `/tmp`, not `$TMPDIR` or the scratchpad.
- An in-repo `.scratch/` inherits your home dir permissions. It is per-user too. Security-wise it is about equal to `$TMPDIR`. Its extra risk is a different one: publishing (see section 5).

**Section takeaway:** security guidance says "per-user, not shared." Both `.scratch/` and `$TMPDIR` meet that. Bare `/tmp` does not.

## 4. Project-local, gitignored work dirs are mainstream

- Rails: GitHub's template ignores `/tmp/*` and `/log/*` ("Ignore all logfiles and tempfiles"). [github/gitignore Rails](https://github.com/github/gitignore/blob/main/Rails.gitignore)
- Next.js builds into `.next/` by default and refuses a `distDir` outside the app/workspace "to protect against data loss." [Next.js distDir](https://nextjs.org/docs/app/api-reference/config/next-config-js/distDir)
- Node template ignores `.cache`, `.next`, `.parcel-cache`, `node_modules/`. [github/gitignore Node](https://github.com/github/gitignore/blob/main/Node.gitignore)
- Python template ignores `.venv`, `.pytest_cache/`, `.mypy_cache/`, `.ruff_cache/`, `.tox/`. [github/gitignore Python](https://github.com/github/gitignore/blob/main/Python.gitignore)
- Python venv: conventionally `.venv` "in the project directory", "Not checked into source control." Since 3.13, `venv` writes a `.gitignore` inside the env so the whole dir ignores itself. [Python venv docs](https://docs.python.org/3/library/venv.html)
- pytest cache lives in `<project>/.pytest_cache`. [pytest cache docs](https://docs.pytest.org/en/stable/how-to/cache.html)
- Git itself offers a per-repo, unshared ignore list for "auxiliary files that live inside the repository but are specific to one user's workflow": `.git/info/exclude`. [gitignore docs](https://git-scm.com/docs/gitignore)

**Section takeaway:** in-repo, gitignored working dirs are standard across major ecosystems. A `.scratch/` folder fits that pattern.

## 5. Downsides

### Of in-repo `.scratch/`

- **Ignore rules can be lost or bypassed.** `.gitignore` only keeps untracked files untracked: "Files already tracked by Git are not affected." `git add -f` overrides it. [gitignore docs](https://git-scm.com/docs/gitignore)
- **Public-repo exposure.** One bad commit publishes the draft. Git history keeps it even after deletion. This is the big risk for a public repo.
- **Worktrees.** A gitignored file "only exists in the worktree where you created it" (Claude docs say this about `CLAUDE.local.md`; the same applies to `.scratch/`). Claude Code offers `.worktreeinclude` to copy gitignored files into new worktrees. [Memory](https://code.claude.com/docs/en/memory), [.claude directory](https://code.claude.com/docs/en/claude-directory)
- **Search tools hide it.** ripgrep (which Claude Code's Grep uses) skips `.gitignore` matches by default. [ripgrep GUIDE.md, Automatic filtering](https://github.com/BurntSushi/ripgrep/blob/master/GUIDE.md) This cuts both ways: drafts don't pollute searches, but the agent may not find its own drafts by grep.
- **Watchers, linters, indexers.** Tools that don't read `.gitignore` may pick files up. Not verified per tool; low risk for a docs-only repo.
- **Clutter.** Drafts pile up unless someone cleans them. Your AGENTS.md already says to check `.scratch/` at session end.

### Of `/tmp`, `$TMPDIR`, or the Claude scratchpad

- **Invisible.** Long, session-specific paths you will not browse. This is your core complaint.
- **Cleaned unpredictably.** macOS removes `$TMPDIR` files after 3 days unused; temp can clear on restart; Claude's scratchpad is also swept with the transcript. [confstr(3)], [.claude directory](https://code.claude.com/docs/en/claude-directory#session-scratchpad-directory)
- **Not cleaned by `claude purge`.** Leftovers can outlive the project's purge. [same page](https://code.claude.com/docs/en/claude-directory#clear-local-data)
- **Shared, if bare `/tmp`.** World-writable dir; CWE-379 territory. Does not apply to `$TMPDIR` or the scratchpad (both 0700).

## Counter-evidence (against the rule)

- **The vendor default disagrees.** Claude Code's docs and this session's system prompt both say to put drafts "that don't belong in your project" in the scratchpad, not the repo. Your AGENTS.md overrides that. Expect occasional drift back to the scratchpad unless the rule names it explicitly.
- **Tool-managed files are out of scope by nature.** Claude Code writes transcripts, file history, plans and auto memory to `~/.claude` regardless of AGENTS.md. A rule saying "never write to `~/.claude`" reads as covering auto memory, which Claude writes through its file tools. Decide whether auto memory is allowed.
- **Build tools need their own dirs.** Package managers and test runners write caches to `~/.cache`, `~/.npm`, `$TMPDIR` etc. The rule should be about files the agent chooses to create, not every side effect of a command.
- **AGENTS.md is guidance, not enforcement.** Claude docs: rules and CLAUDE.md "are guidance that Claude Code doesn't enforce. For enforced behavior use hooks or permissions." [.claude directory](https://code.claude.com/docs/en/claude-directory) For hard limits, use sandbox `allowWrite` / permissions.
- **Public repo raises the stakes.** Temp-dir drafts cannot be committed by accident. `.scratch/` drafts can.

## Suggested wording

The evidence supports the rule with small tweaks. Your AGENTS.md already has two bullets close to this ("Keep things in the repo, not `~/.claude`" and the `.scratch/` bullet); consider merging into one:

> **Write files only inside this repo.** Put temporary files and drafts in `.scratch/` (gitignored), not `/tmp`, `$TMPDIR` or the Claude Code session scratchpad. Write outside the repo only for a symlink into it or a stated, clear reason. This covers files you choose to create; tool-managed data (transcripts, caches, build output) is exempt. [Auto memory: allowed / not allowed — decide.] Never put secrets in `.scratch/`; they go to the private Vault.

Two cheap guards worth adding:

1. Make `.scratch/` self-ignoring, like Python 3.13 `venv` does: a `.scratch/.gitignore` containing `*`. It stays ignored even if the root `.gitignore` is edited.
2. If you want enforcement, not just guidance, use Claude Code sandbox / permission settings (separate ticket; the `update-config` skill covers it).
