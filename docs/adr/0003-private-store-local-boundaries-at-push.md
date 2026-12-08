# The private store is a local plain-Markdown folder; boundaries are enforced at commit and push, not at read

The **private store** (today the notes Vault) is a local folder of plain Markdown: its own git repo with no remote host, synced end to end by Obsidian Sync, with its history carried in a git bundle, on an encrypted disk. career-suitcase finds it through one setting, `privateStore.path`, in `settings.local.jsonc` in the **career-suitcase user config**. Folders may read and augment each other locally: career-suitcase can check, audit or write into the private store, and the private store may be shaped by career-suitcase's schemas, but neither has to know the other exists. The boundary that matters is at commit and push: no **Sensitive material** and no **Secret** is committed or pushed to career-suitcase, and nothing is pushed where it doesn't belong, such as personal material into an employer's repo. Decided in [Where does private material live, and how do agents reach it?](https://github.com/jknowlesdev/career-suitcase/issues/10).

## Considered Options

- **A private GitHub companion repo.** Rejected: it would bring the same `gh` tooling, native blocking and phone access, but GitHub can read content at rest, and an encrypted remote would not cover issues.
- **A gitignored folder inside career-suitcase.** Rejected: agents search repos freely, clones and `git clean` lose it, and one `git add -f` makes it public.
- **A database.** Rejected in career-suitcase ADR 0002.
- **Encrypting files one by one** (age, git-crypt). Rejected: it breaks Obsidian editing and plain file reads by agents, and puts a key, a Secret, in the agent's path. git-crypt also leaves file names and commit messages visible.
- **One-way awareness as a hard rule** (career-suitcase may read the private store, never the reverse). Dropped: leaks happen at commit and push, so that is where the guard enforces; forbidding local reads protects nothing.
- **Rules for the private store in its own `AGENTS.md`.** Rejected: sessions start in career-suitcase, and Claude Code loads another folder's `CLAUDE.md` only when that folder is added with `--add-dir` and `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` is set. The rules live in the Steering Engine instead.

## Consequences

- There is no independent backup beyond Obsidian Sync and the bundle for now. A mistake that syncs everywhere, or losing the Obsidian account, is an accepted gap, tracked on the map.
- The private store's folder is also listed in `private-folders.local.txt`. The guard never derives Exposure from `privateStore.path`, so a wrong path cannot switch the Sensitive scan off. An employer's folder is never listed.
- On a machine without the private store, `privateStore.path` is absent, and tools that need it stop with a clear message.
- Private tickets are worked from a session opened in the notes Vault: skills read the tracker setup of the folder a session starts in, and career-suitcase's tracker is public GitHub.

## Amendment, 2026-12-03

The **career-suitcase user config** is retired, and four points above change. Decided in [Does the private store need its career-suitcase plumbing, and is the notes Vault set up for the skills?](https://github.com/jknowlesdev/career-suitcase/issues/28).

- **The setting.** career-suitcase finds the private store through `career-suitcase.privateStore` in the global git config (`~/.gitconfig`), written by install, not `privateStore.path` in a user config folder. Every git hook sees it however git is launched, and it sits outside every repo. The value `none` says this machine has no private store.
- **The private guard lists** (`denied-terms`, `allowed-binaries`, `private-folders`) live in the private store, at the same relative path as career-suitcase's base lists, with no `.local` suffix. The private store is the single source of truth for them, so any other private Vault needs no registration. If the lists can't be read, the guard blocks pushes to public repos; with `none`, the Sensitive scan runs on the base lists only. The Secret scan always runs. The private store's folder is still listed in `private-folders`, never derived from the setting.
- **`AGENTS.md` in the private store** stays rejected for rules. One that holds only the skill-setup pointer block (from `setup-matt-pocock-skills`, with `docs/agents/`) is allowed, mirroring career-suitcase's layout.
- **Private tickets** are worked from a career-suitcase session, which is where sessions start. `career-suitcase/docs/agents/issue-tracker.md` routes private work to the tracker the private store's `docs/agents/issue-tracker.md` describes; the guard's scan of agent-run `gh issue` and `gh pr` titles and bodies is the backstop. Sessions started in another folder are left open on the map.
