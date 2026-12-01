# How can every workspace load the Engine?

Research note for a wayfinder ticket. Researched 2026-12-01 against the Claude Code docs (code.claude.com/docs; the latest changelog entry was v2.1.333), the Agent Skills site (agentskills.io) and the AGENTS.md site (agents.md). Version numbers below are the minimum Claude Code versions the docs give.

**Question.** The **Engine** (rules, **Skills**, output style, decisions) lives in career-suitcase. Which mechanisms can load it into other workspaces: the notes **Vault**, other repos, and later an employer's machine and repos that the **User** does not control?

**Out of scope.** This note does not choose an option. It sets out the choice for a later session.

---

## 1. `~/.claude/CLAUDE.md` with `@` imports (plus `~/.claude/rules/`)

**What it can carry.** Rules (instructions) only. Skills and output styles are not affected.

- `~/.claude/CLAUDE.md` is the user-scope instruction file, for "Personal preferences for all projects". [memory](https://code.claude.com/docs/en/memory)
- An import is written `@path/to/import`. "Both relative and absolute paths are allowed. Relative paths resolve relative to the file containing the import… Imported files can recursively import other files, with a maximum depth of four hops." `@~/…` home-relative imports are shown in the docs. [memory § Import additional files](https://code.claude.com/docs/en/memory#import-additional-files)
- Imports cost the same context as inline text: they "help you organize a long file but don't reduce its context cost". [memory](https://code.claude.com/docs/en/memory)
- `~/.claude/rules/*.md` also apply "to every project on your machine". [memory § User-level rules](https://code.claude.com/docs/en/memory)

**Approval prompts.** An import is "external" when it resolves outside the working directory. External imports in a *project* memory file trigger a one-time approval dialog. If the user declines, the imports stay off and the dialog doesn't return. **User-scope files (`~/.claude/CLAUDE.md`, `~/.claude/rules/`) load their imports without the dialog**, except in Cowork sessions. [memory](https://code.claude.com/docs/en/memory#import-additional-files)
- In Cowork, user-scope imports that point outside the session's working directory are skipped. A `~/.claude/CLAUDE.md` that is itself a symlink is skipped, and so is a symlinked `~/.claude/rules/`. [memory](https://code.claude.com/docs/en/memory#import-additional-files)
- A project `.claude/rules/` symlink whose target is outside the project counts as an external import and needs the same approval. A symlink to a network path (`/net`, `/Network`, UNC) never loads. [memory § Share rules across projects with symlinks](https://code.claude.com/docs/en/memory)

**Interaction with AGENTS.md.** `~/.claude/CLAUDE.md` does not stop Claude from reading a repo's `AGENTS.md`. It keeps loading alongside it. Claude Code reads `AGENTS.md` directly from v2.1.277. It never reads `AGENTS.local.md`, `AGENTS.override.md`, "or anything under a `.agents/` directory". [memory § AGENTS.md](https://code.claude.com/docs/en/memory#agents-md)

**Update story.** Live. The imported file is read at session start from wherever career-suitcase is checked out, so `git pull` is the whole update.

**Locked-down work machine.**
- An employer can deploy a managed CLAUDE.md at `/Library/Application Support/ClaudeCode/CLAUDE.md` (macOS) or `/etc/claude-code/CLAUDE.md` (Linux). It loads *before* user and project files and can't be excluded. It adds to the user's file and does not replace it. [memory § Deploy organization-wide CLAUDE.md](https://code.claude.com/docs/en/memory)
- The **Project instructions** option `managed-only` loads "Only the managed `CLAUDE.md` and auto memory… Your project, local, and user `CLAUDE.md` files, your `.claude/rules/` files, and every `AGENTS.md` are excluded." Claude Code reads it from user settings, `--settings` or managed settings, so an employer *can* turn the user-level Engine rules off. [memory § Choose which instruction files load](https://code.claude.com/docs/en/memory#choose-which-instruction-files-load)
- The env var `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` stops all CLAUDE.md loading. It is a variable a managed `env` block could set. [env-vars](https://code.claude.com/docs/en/env-vars), [settings § precedence](https://code.claude.com/docs/en/settings#settings-precedence)
- The method also needs a local clone of career-suitcase on the work machine, because the import is a filesystem path.

**Cloud sessions.** User settings and `~/.claude` don't reach cloud sessions. [settings § Settings in cloud sessions](https://code.claude.com/docs/en/settings#settings-in-cloud-sessions)

**Portability.** Only Claude Code reads `~/.claude/CLAUDE.md`. The AGENTS.md format defines no user-level file and no import mechanism, only a file at the repo root and nested per-package files ("the closest AGENTS.md to the edited file wins"). [agents.md](https://agents.md/)

## 2. Skills: `~/.claude/skills`, project `.claude/skills`, and the `.agents/skills` convention

**What it can carry.** Skills only. A skill's frontmatter can also carry hooks and `allowed-tools`. [skills](https://code.claude.com/docs/en/skills)

**Locations and scope** ([skills § Where skills live](https://code.claude.com/docs/en/skills)):

| Location | Loads in |
| - | - |
| Enterprise: `.claude/skills/` in the managed settings directory | all users on that machine |
| Personal: `~/.claude/skills/<name>/SKILL.md` | "All your projects on this machine, but not Cowork or cloud sessions" |
| Project: `.claude/skills/` | that repo; also found in parent directories up to the repo root |
| Plugin: `<plugin>/skills/` | wherever the plugin is enabled, as `/plugin-name:skill-name` |

- **Precedence:** "Enterprise over personal, and personal over project." Plugin skills are namespaced, so both copies load. [skills](https://code.claude.com/docs/en/skills)
- **Symlinks:** "a `<skill-name>` entry in the enterprise, personal, or project location can be a symlink to a directory elsewhere on disk. Claude Code reads `SKILL.md` from the target and loads the skill once even if several locations point at the same target." [skills](https://code.claude.com/docs/en/skills)
- **Live reload:** Claude Code watches `~/.claude/skills/`, project `.claude/skills/` and `--add-dir` skill directories, and picks up changes mid-session. `/reload-skills` is the fallback. [skills](https://code.claude.com/docs/en/skills)
- **`.agents/skills` in Claude Code:** Claude Code does **not** scan `.agents/`. The memory page says "anything under a `.agents/` directory" is not read, and the skills page lists no such location. This repo already bridges the gap: each `.claude/skills/<name>` is a symlink to `../../.agents/skills/<name>`. [memory](https://code.claude.com/docs/en/memory#agents-md), [skills](https://code.claude.com/docs/en/skills)
- **`.agents/skills` across clients:** the Agent Skills spec defines only what goes *inside* a skill directory: `SKILL.md` with required `name` (which must match the directory name) and `description`. "The Agent Skills specification does not mandate where skill directories live." Its client guide recommends that clients scan `<project>/.agents/skills/` and `~/.agents/skills/` "for cross-client interoperability", and notes that some clients also scan `.claude/skills/`. [agentskills spec](https://agentskills.io/specification), [agentskills client guide](https://agentskills.io/client-implementation/adding-skills-support)
  - On a clash the guide's convention is "project-level skills override user-level skills". Claude Code does the opposite: personal beats project. [client guide](https://agentskills.io/client-implementation/adding-skills-support), [skills](https://code.claude.com/docs/en/skills)
- Claude Code says its skills follow the Agent Skills open standard, "which works across multiple AI tools", plus Claude-only extensions. [skills](https://code.claude.com/docs/en/skills)

**Update story.** Symlinks from `~/.claude/skills/<name>` (and from `~/.agents/skills/<name>` for other tools) into a career-suitcase clone stay live after a `git pull`, with in-session reload.

**Locked-down work machine.**
- `strictPluginOnlyCustomization` with `"skills"` (managed only) stops loading skills from `~/.claude/skills/`, `.claude/skills/`, `--add-dir` directories and claude.ai sync. It "keeps loading bundled skills, skills in the managed policy directory, and skills from plugins other than skills-directory plugins". [settings-reference § strictPluginOnlyCustomization.skills](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-skills)
- `disableSkillShellExecution` replaces inline shell commands in user, project, plugin and added-directory skills with `[shell command execution disabled by policy]`. [skills](https://code.claude.com/docs/en/skills)
- `allowManagedPermissionRulesOnly` makes Claude Code ignore `allowed-tools` in personal and project skills. [skills](https://code.claude.com/docs/en/skills)
- An employer's own project `.claude/skills` would load *under* the User's personal skills of the same name, because personal beats project. [skills](https://code.claude.com/docs/en/skills)

## 3. Claude Code plugins and plugin marketplaces

**What a plugin can carry** ([plugins-reference § Standard layout](https://code.claude.com/docs/en/plugins-reference)):
- Can carry: skills, commands, agents, hooks (`hooks/hooks.json`), MCP servers (`.mcp.json`), LSP servers, output styles (`output-styles/`), workflows, themes, monitors, and `bin/` executables placed on PATH.
- **Can't carry rules:** "A `CLAUDE.md` at the plugin root isn't loaded as context… To include instructions that load into Claude's context, put them in a skill." [plugins-reference](https://code.claude.com/docs/en/plugins-reference)
  - Rules can still reach context two ways. A `SessionStart` hook's plain-text stdout (or `additionalContext`) is added to Claude's context. [hooks](https://code.claude.com/docs/en/hooks) An output style with `force-for-plugin: true` is applied automatically whenever the plugin is enabled and overrides the user's `outputStyle`. [output-styles § Frontmatter](https://code.claude.com/docs/en/output-styles)
- Everything in a plugin is namespaced under the plugin `name` (e.g. `/engine:skill`). [plugins-reference § name](https://code.claude.com/docs/en/plugins-reference)

**A repo as its own marketplace.**
- A marketplace is a repo with `.claude-plugin/marketplace.json`. Entry `source`s are relative paths from the marketplace root, with no `..`. [plugin-marketplaces](https://code.claude.com/docs/en/plugin-marketplaces)
- A plugin can sit at the marketplace root: the docs cover "a marketplace entry whose `source` is the marketplace root" and "a plugin at the marketplace root". [plugins-reference](https://code.claude.com/docs/en/plugins-reference), [plugin-marketplaces](https://code.claude.com/docs/en/plugin-marketplaces)
- Users add a marketplace with `/plugin marketplace add owner/repo`, a git URL, a hosted `marketplace.json` URL, or a local directory. `#<ref>` pins a branch or tag. [host-marketplace](https://code.claude.com/docs/en/plugins/host-marketplace.md)

**Installing from a local path.**
- Relative-path plugins in a marketplace added from a local path "load in place… Your edits to the source directory take effect at the next session start or `/reload-plugins`, and you don't need to increase the version." [plugins/loading § In-place and copied plugins](https://code.claude.com/docs/en/plugins/loading.md)
- Every other marketplace plugin is copied into `~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/`. [plugins/loading](https://code.claude.com/docs/en/plugins/loading.md)
- Symlinks that lead outside the marketplace are skipped. Component paths may not escape the plugin root. [host-marketplace § symlinks](https://code.claude.com/docs/en/plugins/host-marketplace.md), [plugins/loading § Paths that escape](https://code.claude.com/docs/en/plugins/loading.md)

**Other ways to load a plugin.**
- `--plugin-dir` (or `CLAUDE_CODE_PLUGIN_DIRS`) loads a plugin for one session, in place. [plugins/loading](https://code.claude.com/docs/en/plugins/loading.md)
- A **skills-directory plugin** is a folder under `~/.claude/skills/` that holds a `.claude-plugin/plugin.json`. It loads at every session start "with no flag and no install step", in place, as `<name>@skills-dir`. [plugins/create § Develop without a marketplace](https://code.claude.com/docs/en/plugins/create.md), [plugins/loading](https://code.claude.com/docs/en/plugins/loading.md)
  - *Unverified:* the docs don't say whether such a folder may itself be a symlink into a career-suitcase clone. Symlinks are documented only for plain skills.

**Scope.**
- The four places a plugin can be enabled: user, project, local, managed. [plugins/loading § Find where a plugin is enabled](https://code.claude.com/docs/en/plugins/loading.md)
- A marketplace is recorded once per user in `known_marketplaces.json`, so "a marketplace you add in one project is available in every project". [plugins/loading](https://code.claude.com/docs/en/plugins/loading.md)
- A repo can recommend a marketplace through `extraKnownMarketplaces` in its `.claude/settings.json`. This applies only after workspace trust. [plugins/org § Require plugins per repository](https://code.claude.com/docs/en/plugins/org.md)

**Update story.**
- Background auto-update is "off for your marketplace by default, and `marketplace.json` has no field to turn it on". The User toggles it on per marketplace in `/plugin` → Marketplaces. Otherwise updates come from `/plugin marketplace update` or `claude plugin update`. [host-marketplace § Turn on auto-update](https://code.claude.com/docs/en/plugins/host-marketplace.md)
- Auto-update runs after the first message, after a random delay of up to ten minutes. Updated plugins load on `/reload-plugins` or the next launch. [plugins/loading § When auto-update runs](https://code.claude.com/docs/en/plugins/loading.md)
- Update detection compares the computed version. A pinned `version` in `plugin.json` holds users on the cached copy until the string changes. If `version` is omitted, a git source uses the 12-character commit SHA, so every commit is an update. [plugins/loading § How Claude Code computes the version](https://code.claude.com/docs/en/plugins/loading.md)
- `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES` and `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turn off the auto-update pass unless `FORCE_AUTOUPDATE_PLUGINS=1` is also set. [plugins/loading](https://code.claude.com/docs/en/plugins/loading.md)

**Locked-down work machine.** These are managed controls; users can't override them. [plugins/org § Control matrix](https://code.claude.com/docs/en/plugins/org.md)
- `strictKnownMarketplaces`: an allowlist of marketplace sources. `[]` blocks everything. A public `github` career-suitcase marketplace loads only if it is allowed.
- `blockedMarketplaces`: a blocklist, checked first.
- Managed `enabledPlugins: false` blocks one plugin at every scope.
- `disableSideloadFlags` rejects `--plugin-dir`, `--plugin-url` and `CLAUDE_CODE_PLUGIN_DIRS`.
- `allowManagedHooksOnly`: only managed hooks run, plus hooks from plugins that managed settings force-enable. That would silence a `SessionStart` rules hook from a self-installed Engine plugin. [settings-reference § allowManagedHooksOnly](https://code.claude.com/docs/en/settings-reference#allowmanagedhooksonly)
- `strictPluginOnlyCustomization` does **not** block marketplace plugins: hooks and skills "from plugins other than skills-directory plugins" keep running. It *does* stop skills-directory plugins. [settings-reference § strictPluginOnlyCustomization.hooks](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-hooks), [plugins/loading § Skills-directory plugins blocked](https://code.claude.com/docs/en/plugins/loading.md)
- Private repos need git credentials already stored on the machine. The career-suitcase repo is public, so that cost doesn't apply. [host-marketplace § Grant access](https://code.claude.com/docs/en/plugins/host-marketplace.md)
- Under policies that restrict customization to plugins, a plugin is the *most* tolerated form. Under a marketplace allowlist, it is blocked outright.

**Portability.** The plugin format is Claude Code-specific. The `skills/` inside it are plain Agent Skills directories, which other tools could read if symlinked or copied to `.agents/skills/`. [agentskills spec](https://agentskills.io/specification)

## 4. Output styles

- Locations: user `~/.claude/output-styles`, project `.claude/output-styles` (every directory from the working directory up to the repo root), the managed settings directory, and plugins (`output-styles/`). [output-styles § Create a custom output style](https://code.claude.com/docs/en/output-styles)
- Selection: the `outputStyle` setting. To default across projects, set it in `~/.claude/settings.json`. Project settings take precedence. `/output-style` and `/config` write to `.claude/settings.local.json`. [output-styles § Change your output style](https://code.claude.com/docs/en/output-styles)
- Plugin styles can set `force-for-plugin: true`, which overrides the user's setting. [output-styles](https://code.claude.com/docs/en/output-styles)
- Style files are read at startup, so edits need a restart. [output-styles](https://code.claude.com/docs/en/output-styles)
- Output styles do **not** load from `--add-dir` directories: they are discovered "from the current working directory and its parents, your user directory at `~/.claude/`, and managed settings". [permissions § Where output styles, hooks, and local settings load from](https://code.claude.com/docs/en/permissions)
- The docs don't say whether `~/.claude/output-styles/<file>.md` may be a symlink. Treat that as unverified.
- **Locked-down machine:** no managed key specific to output styles was found. A managed `outputStyle` would win on precedence. [settings § precedence](https://code.claude.com/docs/en/settings#settings-precedence)
- **Portability:** Claude Code only.

## 5. Managed / enterprise settings on an employer machine

- **Delivery** ([plugins/org § Choose a delivery mechanism](https://code.claude.com/docs/en/plugins/org.md)):
  - server-managed settings from the claude.ai admin console
  - an MDM plist or registry value
  - a `managed-settings.json` file, plus the `managed-settings.d/`
- **Precedence:** managed → `--settings` → project local → shared project → user. "Nothing in your own settings files or `--settings` overrides a managed key". Lists merge across scopes. [settings § Settings precedence](https://code.claude.com/docs/en/settings#settings-precedence)
- **What an employer can block, by Engine part:**

| Engine part | Can be blocked by |
| - | - |
| Rules via `~/.claude/CLAUDE.md` | managed **Project instructions** = `managed-only`; `CLAUDE_CODE_DISABLE_CLAUDE_MDS` ([memory](https://code.claude.com/docs/en/memory#choose-which-instruction-files-load), [env-vars](https://code.claude.com/docs/en/env-vars)) |
| Personal skills / `--add-dir` skills | `strictPluginOnlyCustomization: ["skills"]` ([settings-reference](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-skills)) |
| Personal agents | `strictPluginOnlyCustomization: ["agents"]` ([settings-reference](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-agents)) |
| User hooks | `strictPluginOnlyCustomization: ["hooks"]`, `allowManagedHooksOnly` ([settings-reference](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-hooks)) |
| Plugins / marketplaces | `strictKnownMarketplaces`, `blockedMarketplaces`, `enabledPlugins: false`, `disableSideloadFlags` ([plugins/org](https://code.claude.com/docs/en/plugins/org.md)) |
| Skill shell / tool pre-approval | `disableSkillShellExecution`, `allowManagedPermissionRulesOnly` ([skills](https://code.claude.com/docs/en/skills)) |
| Reaching a clone outside the repo | permission rules and `permissions.blockReadsOutsideWorkingDirectories` (not confirmed to affect harness-side CLAUDE.md imports) ([settings-reference index](https://code.claude.com/docs/en/settings-reference)) |

- **Seeing what applies:** `/status` → `Setting sources` shows whether managed settings apply. [settings § Check what your organization enforces](https://code.claude.com/docs/en/settings#check-what-your-organization-enforces)
- **Policy hygiene:** nothing employer-related should flow back into career-suitcase (GLOSSARY: **Employer material**). Every mechanism above only *reads* from career-suitcase, so they all satisfy this.

## 6. `--add-dir` / `/add-dir` / `permissions.additionalDirectories`

- `--add-dir` / `/add-dir` loads the added directory's `.claude/skills/` (with live reload), `.claude/commands/`, `.claude/agents/`, and only the `enabledPlugins` / `extraKnownMarketplaces` keys of its settings. [permissions § Additional directories grant file access, not configuration](https://code.claude.com/docs/en/permissions)
- Its CLAUDE.md, `.claude/rules/` and `CLAUDE.local.md` load only with `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1`. Its `AGENTS.md` doesn't load even then. Output styles never load from it. [memory § Load from additional directories](https://code.claude.com/docs/en/memory), [permissions](https://code.claude.com/docs/en/permissions)
- `permissions.additionalDirectories` in settings "grant file access only and don't load any of the configuration". [permissions](https://code.claude.com/docs/en/permissions), [settings-reference](https://code.claude.com/docs/en/settings-reference#permissions-additionaldirectories)
- Added-directory skills are prefixed on name clashes (e.g. `/cli:verify`). [skills](https://code.claude.com/docs/en/skills)
- Enabled plugins in an added directory need saved workspace trust for it (v2.1.319+). [plugins/loading § Enabled in an --add-dir directory](https://code.claude.com/docs/en/plugins/loading.md)
- **Scope:** per session. It must be passed on every launch, by a shell alias or a wrapper. It also exposes the whole career-suitcase checkout to file tools in that session.
- **Locked-down machine:** blocked by `strictPluginOnlyCustomization` skills/agents locks. [settings-reference](https://code.claude.com/docs/en/settings-reference#strictpluginonlycustomization-skills)
- **Portability:** Claude Code only.

---

## Comparison

| Mechanism | Rules | Skills | Output style | Agents / hooks | Scope | Update story | Employer lock-down can block via | Other agent tools |
| - | - | - | - | - | - | - | - | - |
| `~/.claude/CLAUDE.md` + absolute `@` imports / `~/.claude/rules` symlinks | Yes (no prompt at user scope) | No | No | No | all projects on machine (not cloud; Cowork restricted) | live via `git pull` of clone | `managed-only` instructions; `CLAUDE_CODE_DISABLE_CLAUDE_MDS` | No (AGENTS.md has no user level or import) |
| `~/.claude/skills/<name>` symlinks into clone | No | Yes, live reload | No | skill-frontmatter hooks only | all projects on machine | live via `git pull` | `strictPluginOnlyCustomization.skills` | Yes if also linked into `~/.agents/skills` (convention, not spec) |
| Project `.claude/skills` / `.agents/skills` | via repo `AGENTS.md`/`CLAUDE.md` | Yes | project `.claude/output-styles` | project agents/hooks | one repo | per repo copy or symlink | same skills lock; not possible in employer repos you don't own | `.agents/skills` + `AGENTS.md` widely read |
| Plugin from career-suitcase as own marketplace (GitHub) | Only via `SessionStart` hook or forced output style; no CLAUDE.md | Yes (namespaced) | Yes (`force-for-plugin`) | Yes, plus MCP/LSP/bin | user scope across projects | auto-update off by default; toggle on; version or commit SHA | `strictKnownMarketplaces`, `blockedMarketplaces`, `enabledPlugins:false`, `allowManagedHooksOnly` (hooks) | No (plugin format is Claude-only; inner skills are standard) |
| Same plugin, marketplace added from local path | as above | Yes | Yes | Yes | user scope | in place, live at next session / `/reload-plugins` | as above (local `directory` source must pass allowlist) | No |
| Skills-directory plugin (`~/.claude/skills/x/.claude-plugin`) | hook only | Yes | Yes | Yes | all projects | in place | any `strictPluginOnlyCustomization` lock; allowlist without `skills-dir` | No |
| `--add-dir` career-suitcase | only with env var | Yes | No | agents yes, hooks no | per session | live | skills/agents locks; `disableSideloadFlags` n/a | No |
| `permissions.additionalDirectories` | No | No | No | No | file access only | n/a | n/a | No |
| Managed settings (employer) | employer's own | employer's own | employer's own | employer's own | fleet | employer's | is the blocker | n/a |

## Strongest options (not a decision)

**A. Engine as a Claude Code plugin, with career-suitcase as its own marketplace.** `.claude-plugin/marketplace.json` at the repo root, plugin at root or in a subfolder.
- *For:* one artifact carries skills, output style, agents and hooks. Rules arrive through a `SessionStart` hook that prints the rules file, or through a forced output style.
  - Personal machine: add the marketplace from the local clone, so edits are live with no version bump.
  - Elsewhere: `/plugin marketplace add <owner>/career-suitcase`, with commit-SHA updates if `version` is omitted.
  - Survives `strictPluginOnlyCustomization`, which is the policy most likely to kill the `~/.claude` approach.
  - Leaves employer repos untouched.
- *Against:*
  - Rules are second-class: no CLAUDE.md in plugins, and a hook can be silenced by `allowManagedHooksOnly`.
  - Skills are namespaced (`/engine:x`).
  - Auto-update must be switched on by hand.
  - A marketplace allowlist on an employer machine blocks it entirely.
  - Other agent tools see none of it unless the skills are also exposed through `.agents/skills`.

**B. Thin `~/.claude` (and `~/.agents`) shim pointing at a career-suitcase clone.**
- How: `~/.claude/CLAUDE.md` holds absolute `@` imports of the Engine rules. `~/.claude/skills/<name>` and `~/.agents/skills/<name>` are symlinks into the clone's `.agents/skills/`. `outputStyle` is set in `~/.claude/settings.json` with the style file linked or copied into `~/.claude/output-styles/`. A small script in career-suitcase could create the links.
- *For:* rules load as first-class instructions with no prompt, skills keep un-namespaced names and live-reload, and updates are just `git pull`. It matches the repo's existing `.agents/skills` + symlink layout and the cross-client `.agents/skills` convention, so other agent tools can share the same skills.
- *Against:*
  - Needs a clone and a setup step on every machine.
  - An employer can switch off each piece: `managed-only` instructions, the skills lock.
  - Cowork skips symlinked or external user imports, and cloud sessions see none of it.
  - Output-style symlinks are undocumented.

**Hybrid worth weighing.** B for rules and cross-tool skills, plus the A plugin packaging the same `skills/` and output style as the fallback where personal customization is locked to plugins. It costs maintaining two entry points over one source.
