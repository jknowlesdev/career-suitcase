# The private store is a local plain-Markdown folder; boundaries are enforced at commit and push, not at read

The **private store** (today the notes Vault) is a local folder of plain Markdown: its own git repo with no remote host, synced end to end by Obsidian Sync, with its history carried in a git bundle, on an encrypted disk. career-suitcase finds it through one setting, `privateStore.path`, in `settings.local.jsonc` in the **career-suitcase user config**. Folders may read and augment each other locally: career-suitcase can check, audit or write into the private store, and the private store may be shaped by career-suitcase's schemas, but neither has to know the other exists. The boundary that matters is at commit and push: no **Sensitive material** and no **Secret** is committed or pushed to career-suitcase, and nothing is pushed where it doesn't belong, such as personal material into an employer's repo. Decided in [Where does private material live, and how do agents reach it?](https://github.com/jknowlesdev/career-suitcase/issues/10).

## Considered Options

- **A private GitHub companion repo.** Rejected: it would bring the same `gh` tooling, native blocking and phone access, but GitHub can read content at rest, and an encrypted remote would not cover issues.
- **A gitignored folder inside career-suitcase.** Rejected: agents search repos freely, clones and `git clean` lose it, and one `git add -f` makes it public.
- **A database.** Rejected in career-suitcase ADR 0002.
- **Encrypting files one by one** (age, git-crypt). Rejected: it breaks Obsidian editing and plain file reads by agents, and puts a key, a Secret, in the agent's path. git-crypt also leaves file names and commit messages visible.
- **One-way awareness as a hard rule** (career-suitcase may read the private store, never the reverse). Dropped: leaks happen at commit and push, so that is where the guard enforces; forbidding local reads protects nothing.
- **Rules for the private store in its own `AGENTS.md`.** Rejected: sessions start in career-suitcase, and Claude Code loads another folder's `CLAUDE.md` only when that folder is added with `--add-dir` and `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` is set. The rules live in the Engine instead.

## Consequences

- There is no independent backup beyond Obsidian Sync and the bundle for now. A mistake that syncs everywhere, or losing the Obsidian account, is an accepted gap, tracked on the map.
- The private store's folder is also listed in `private-folders.local.txt`. The guard never derives Exposure from `privateStore.path`, so a wrong path cannot switch the Sensitive scan off. An employer's folder is never listed.
- On a machine without the private store, `privateStore.path` is absent, and tools that need it stop with a clear message.
- Private tickets are worked from a session opened in the notes Vault: skills read the tracker setup of the folder a session starts in, and career-suitcase's tracker is public GitHub.
