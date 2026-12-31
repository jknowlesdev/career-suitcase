# Dependency updates

Run when the User asks to update or review dependencies. Every version and install method comes from a lookup made in this run; a fact you could not look up is marked *(memory)*, with its cheapest check. Run registry and package commands through pnpm (`pnpm view`, `pnpm dlx`): npm refuses them in this repo, since `devEngines` names pnpm.

1. **Inventory.** List each item and its installed version. Add any tool the repo has started to use.

   | Item | Installed version |
   |---|---|
   | Skills | `skills-lock.json` and its last commit |
   | Repo packages: `dependencies` and `devDependencies` in every `package.json` | `pnpm outdated --recursive` |
   | Node | `node -v` |
   | npm | `npm -v`; bundled with Node, so it moves with Node: no separate update |
   | Package manager | `pnpm -v` |
   | CLIs: `gh`, `claude` | `<tool> --version` |

2. **Owner.** For each item, find what installed it: `command -v <tool>`, then where that path leads (a version manager's folder, Homebrew's Cellar, a global npm folder, a standalone install). The owner's own update command is the one to recommend. A repo pin that names the version (`.node-version`, `devEngines` in `package.json`) moves with it.
3. **Stable and compatible.** Stable is the runtime's newest LTS (`https://nodejs.org/dist/index.json`) and a package's `latest` tag (`pnpm view <pkg>@latest version dist-tags`); `beta`, `rc` and `next` tags are skipped. Check each candidate's `engines` and `peerDependencies` against the rest of the inventory. For a major bump, name what its release notes say breaks.
4. **Recommend.** Show one table: item, installed, stable, owner, update command, source. The User picks per item.
5. **Update and verify.** Run each picked update as its own command, then rerun that item's version check. Preview Skills with `pnpm dlx skills@latest check`, then run `pnpm dlx skills@latest update -p -y`, show the diff per Skill, and restore any Skill the User declines with `git restore`. Then compare `THIRD_PARTY_NOTICES.md` with the sources in `skills-lock.json`: each source is listed once, with its current license text.
6. **Record.** Commit any changed repo files with the subject `chore(deps): update <items updated>` and a body of one line per inventory item: `old → new (owner)`, or `current`. When only machine tools changed, give the same lines in the reply.

Done when every inventory item shows its installed and stable versions with a source, and every picked update is verified.
