# Which prose linter fits a schema-checked Markdown store?

Researched 2026-12-02 against primary sources: the Vale docs (docs.vale.sh, read as the site's own `.md` pages) and the vale-cli GitHub repos; the textlint README, `docs/` folder and package READMEs; the Harper README and docs; the proselint, write-good, alex, LanguageTool and LTeX+ READMEs; the GitHub REST API (stars, last push, releases, licence) and the npm registry and downloads API. This file answers the ticket [Which prose linter fits a schema-checked Markdown store?](https://github.com/jknowlesdev/career-suitcase/issues/23), which blocks [Which record kinds does the private store have, and how do they link?](https://github.com/jknowlesdev/career-suitcase/issues/24).

It builds on [How should the Fact bank and Impact log be stored?](https://github.com/jknowlesdev/career-suitcase/blob/research/fact-bank-storage/docs/research/fact-bank-storage.md). That research recommends structured Markdown records (YAML frontmatter plus labelled prose sections) checked by a Zod schema in a TypeScript checker. The prose linter runs beside that checker, from one `check` command, on records in the private **Vault**. Terms follow `GLOSSARY.md`.

Statements marked *judgement* are this research's reasoning, not a source's claim. Activity figures were read from the GitHub and npm APIs on 2026-12-02.

## Summary

- **Only two of the candidates are configurable prose linters with Markdown parsing: Vale and textlint.** proselint, write-good and alex are fixed rule sets. Vale ships all three as ready-made styles. Harper and LanguageTool are grammar checkers. retext is a library for building checks.
- **Vale covers every need out of the box.** It has ready-made Google, Microsoft, write-good, proselint and readability styles. It has a US English dictionary by default, plus substitution and vocabulary files for house style. It is Markdown-aware down to per-field front matter scopes and `doc(...)` selectors that limit a rule to the section under a given heading. It also ships an LSP server, pre-commit hooks, a WebAssembly build and an official Claude Code plugin with an edit-time hook.
- **textlint is the better fit for a TypeScript toolchain, but its English rules are thin and ageing.** It is an npm package with an MCP server and a Markdown AST that knows front matter. But its active presets are mostly Japanese. The English rules (write-good, alex, spelling) were last published in 2022–2024, and there is no Google or Microsoft preset.
- **Harper is the best grammar layer, not a style linter.** It is fast, private, and has an Obsidian plugin, an American dialect setting and custom rules ("Weir"). Its CLI calls itself "small, experimental".
- **Recommendation:** use **Vale** as the prose linter. Install it as a pinned binary, which a `check` script calls with `--output=JSON` beside the Zod checker. Start from the Microsoft style trimmed to its concision rules, add selected write-good and proselint rules, and keep the house style in a local style plus a `Vocab`. Optionally add **Harper** in the editor (Obsidian or VS Code) for grammar. Don't adopt textlint unless the linter has to be pure npm.

## 1. What each candidate is

| Tool | Kind | Language / runtime | Markdown-aware | Configurable rules | Licence |
| --- | --- | --- | --- | --- | --- |
| **Vale** | Prose linter (rule engine + style packages) | Go binary; also WebAssembly | Yes (GFM built in, plus front matter) | Yes: YAML rules, 12 check types | MIT |
| **textlint** | Prose linter framework (no bundled rules) | Node.js / TypeScript | Yes (CommonMark + GFM + front matter) | Yes: npm rule packages, JS rules | MIT |
| **Harper** | Grammar checker | Rust; harper.js (WebAssembly) | Yes (Markdown and code comments) | Partly: toggles + Weir custom rules | Apache-2.0 |
| **LanguageTool** (with LTeX+) | Grammar checker | Java server / LSP | Through LTeX+ | XML rule files | LGPL-2.1 (LTeX+: MPL-2.0) |
| **proselint** | Fixed-rule prose linter | Python | README documents no Markdown handling | Turn checks on/off only | BSD-3-Clause |
| **write-good** | Fixed-rule library + CLI | Node.js | No (string in, suggestions out) | Turn checks on/off | MIT |
| **alex** | Fixed-rule linter (insensitive wording) | Node.js (retext) | Yes, via remark | Allow/deny lists | MIT |
| **retext** | Library for building checks | Node.js (unified) | Through remark | Write plugins | MIT |

Sources: [Vale README](https://github.com/vale-cli/vale) ("A command-line linter for prose"); [Vale: Styles](https://docs.vale.sh/topics/styles.md); [textlint README](https://github.com/textlint/textlint) ("The pluggable linting tool for natural language", "No bundled rules"); [Harper README](https://github.com/Automattic/harper) ("an English grammar checker"); [LanguageTool README](https://github.com/languagetool-org/languagetool) ("open-source proofreading software"); [LTeX+ LS README](https://github.com/ltex-plus/ltex-ls-plus); [proselint README](https://github.com/amperser/proselint) ("a linter for English prose"); [write-good README](https://github.com/btford/write-good) ("Naive linter for English prose"); [alex](https://github.com/get-alex/alex); [retext](https://github.com/retextjs/retext).

*Judgement:* proselint, write-good and alex matter here mainly as rule sources. Vale already ships them as styles (`vale-cli/proselint`, `vale-cli/write-good`, `vale-cli/alex`), so they need not run as separate tools. Harper and LanguageTool answer a different question ("is this grammatical?") from a style linter ("does this follow the house style and stay concise?").

## 2. Technical writing and concision

### Vale

Vale's maintained style packages, listed from the `vale-cli` GitHub repos:

- **Microsoft** (v0.15.2, 2026-11-12) includes `Wordiness`, `Adverbs`, `Passive`, `SentenceLength`, `Avoid`, `Terms`, `Contractions`, `FirstPerson`, `We`, `Negative`, `Headings` and more. For example, `Wordiness` is a `substitution` rule (`in order to` → `to`, `sufficient number of` → `enough`) with a `replace` fix, linked to Microsoft's "use simple words, concise sentences" guidance. [vale-cli/Microsoft](https://github.com/vale-cli/Microsoft)
- **Google** (v0.7.2, 2026-11-12) includes `Passive`, `ExcessiveClaims`, `Will`, `We`, `FirstPerson`, `Latin`, `Jargon`, `Headings`, `OxfordComma`, `WordList` and more. `Google.Passive` is a suggestion-level `existence` rule that points to Google's voice guidance. [vale-cli/Google](https://github.com/vale-cli/Google)
- **write-good** includes `Weasel`, `TooWordy`, `Passive`, `Adverbs`, `Cliches`, `So`, `ThereIs` and `E-Prime`. [vale-cli/write-good](https://github.com/vale-cli/write-good)
- **proselint** includes `Hedging`, `Needless`, `Redundancy`, `Very`, `Cliches`, `CorporateSpeak`, `Jargon`, `Metadiscourse` and more. [vale-cli/proselint](https://github.com/vale-cli/proselint)
- **Readability:** the `readability` check type computes Gunning Fog, Coleman-Liau, Flesch-Kincaid, SMOG or Automated Readability, and "When you list more than one, Vale averages them". [Vale: readability](https://docs.vale.sh/checks/readability.md) The `metric` check type sets limits on word and sentence counts. [Vale: metric](https://docs.vale.sh/checks/metric.md)
- **Agent-oriented styles:** the docs point to `Voices` (inflated words, throat-clearing, weasel attribution, recap endings) and `Prompts`, a style for linting `AGENTS.md`, `CLAUDE.md` and skill files. [Vale: Agents](https://docs.vale.sh/guides/agents.md)

**Combining styles:** `.vale.ini` sets `BasedOnStyles = Vale, Microsoft, House` per file glob, and rules can be turned off or re-levelled one at a time. [Vale: Styles](https://docs.vale.sh/topics/styles.md) A `Vocab`'s `accept.txt` is "added to every exception list in all styles listed in `BasedOnStyles`", so "you now only need to update your project's *vocabulary* to customize third-party styles". [Vale: Vocabularies](https://docs.vale.sh/keys/vocabularies.md)

### textlint

textlint has "No bundled rules", and you install each rule from npm. [textlint README](https://github.com/textlint/textlint) A preset is "a collection of rules and rulesConfig". [textlint: Creating Preset](https://github.com/textlint/textlint/blob/master/docs/rule-preset.md) The English rules relevant here, with npm data from 2026-12-02:

| Package | Latest | Last published | Weekly downloads |
| --- | --- | --- | --- |
| `textlint-rule-write-good` | 2.0.0 | 2022-06-27 | ~20.8k |
| `textlint-rule-alex` | 5.0.0 | 2024-02-04 | ~12.8k |
| `textlint-rule-terminology` | 5.2.16 | 2025-09-29 | ~32.4k |
| `textlint-rule-prh` (substitution dictionary) | 6.1.1 | 2026-10-16 | ~484k |
| `textlint-rule-stop-words` | 5.2.0 | 2025-10-10 | ~4.4k |
| `textlint-rule-en-max-word-count` | 2.0.1 | 2023-02-13 | ~2.7k |
| `textlint-rule-spelling` | 0.3.0 | 2022-05-21 | ~27.4k (GPL-3.0-or-later) |
| `textlint-rule-preset-ja-technical-writing` | 12.1.0 | 2026-11-22 | ~198k (Japanese only) |

Source: the npm registry (`registry.npmjs.org/<pkg>`) and downloads API (`api.npmjs.org/downloads/point/last-week/<pkg>`).

*Judgement:* the best-maintained textlint technical-writing preset is Japanese. No Google or Microsoft preset was found on npm. English concision means stitching together write-good (last published 2022), stop-words and a word-count rule, with no readability rule among those checked. `textlint-rule-spelling` is GPL-3.0, which matters if the checker is ever distributed.

### Others

- **Harper** checks grammar, spelling and some style (its rule list is in [docs/rules.md](https://github.com/Automattic/harper/blob/master/docs/rules.md)), but it has no style-guide packages such as Google's or Microsoft's.
- **proselint** 0.16.0 (2025-11-14) added `proselint check --output-format json` and per-check configuration, with "A 5x performance improvement". [proselint release v0.16.0](https://github.com/amperser/proselint/releases/tag/v0.16.0)
- **write-good** and **alex** last released in 2022 (npm `write-good` 1.0.8, 2022-06-29; GitHub `alex` 11.0.0, 2022-11-04).

## 3. House style

| Need | Vale | textlint |
| --- | --- | --- |
| US English spelling | `spelling` check "includes a custom, open-source dictionary for American English" by default; Hunspell `.dic`/`.aff` can be added. [Vale: spelling](https://docs.vale.sh/checks/spelling.md) | Spelling rules exist (`textlint-rule-spelling`, `-en-spell`) but were last published in 2022. |
| Substitutions (`résumé` → `resume`) | `substitution` check with a `swap` map and a fix action. [Vale: substitution](https://docs.vale.sh/checks/substitution.md) | `textlint-rule-prh` (YAML dictionary) or `textlint-rule-terminology`, both fixable. |
| Banned phrases | `existence` check, or one regex per line in a `Vocab`'s `reject.txt`, which is flagged by `Vale.Avoid` "as errors". [Vale: Vocabularies](https://docs.vale.sh/keys/vocabularies.md) | `textlint-rule-stop-words`, or `prh`. |
| Preferred casing of terms | `accept.txt` entries feed `Vale.Terms`, so every occurrence must "exactly match" the entry. | `textlint-rule-terminology`. |
| Custom rules | YAML across 12 check types (`existence`, `substitution`, `occurrence`, `repetition`, `consistency`, `conditional`, `capitalization`, `metric`, `readability`, `spelling`, `sequence`, `script`); `vale test` for rule tests. [Vale llms.txt index](https://docs.vale.sh/llms.txt) | JavaScript/TypeScript rule modules over the TxtAST; can be fixable. [textlint: rule](https://github.com/textlint/textlint/blob/master/docs/rule.md) |

**Harper** has a `dialect` setting (`"American"`, `"British"`, `"Australian"`, `"Canadian"`, `"Indian"`, default American). [harper-ls docs](https://github.com/Automattic/harper/blob/master/docs/integrations/language-server.md) Weir lets "individuals and organizations ... define rules and conventions for Harper to enforce", for example replacing a retired brand name. [Weir](https://github.com/Automattic/harper/blob/master/docs/weir.md)

*Judgement:* both linters can express the house style. Vale does it in data (YAML and word lists), and a `Vocab` is shared across every style. textlint does it in data for substitutions (`prh`) and in code for anything else, which suits TypeScript but costs more per rule. For private terms: Vale merges a user-level `.vale.ini` "into every project's configuration" ([Vale: LSP](https://docs.vale.sh/guides/lsp.md), `noGlobal` option), and `StylesPath` can be absolute. A private word list could therefore live in the **career-suitcase user config** rather than in a repo. Check this in the spike.

## 4. Markdown awareness

### Vale

- **Code:** by default Vale ignores indented blocks, fenced blocks and code spans. [Vale: Markdown](https://docs.vale.sh/formats/markdown.md) `IgnoredScopes` defaults to `tt`, `code`, `kbd` and `samp`; "Setting this key **replaces** that list". [Vale: IgnoredScopes](https://docs.vale.sh/keys/ignoredscopes.md)
- **Front matter is linted by default.** "Front matter is linted in Markdown". YAML, TOML and JSON front matter are supported. "Each field is assigned its own scope" (for example `text.frontmatter.title`). "Only string-valued fields are linted. A list or a nested map is left alone. A field can be excluded by naming its scope in `IgnoredScopes`." [Vale: Front Matter](https://docs.vale.sh/formats/front-matter.md)
- **Element scopes:** `heading` (and `heading.h1` and so on), `list`, `blockquote`, `table.cell`, inline `link`, `code`, `strong` and `emphasis`. Prose units are `sentence`, `paragraph`, `summary` and `raw`. A selector matches "when **all of its parts appear in the block's scope**", and a scope can be negated (`~heading & ~link`). [Vale: Scopes](https://docs.vale.sh/topics/scopes.md)
- **Section scoping (v3.21.0+):** a `doc(...)` term selects elements by CSS selector. "Vale wraps each heading and everything that follows it (up to the next heading of the same or a higher level) in a `section` element", so `scope: 'sentence & doc(section:has(> h2:contains("Recommendation")))'` runs a rule only inside that section. An empty selection "still produces its block", so an `occurrence` rule with `min: 1` can report a missing section. [Vale: Scopes, Selections](https://docs.vale.sh/topics/scopes.md)
- **Per-record-kind config:** `.vale.ini` sections are file globs, so record kinds kept in different folders, or with different file-name patterns, can get different styles and vocabularies ("A section can set a vocabulary of its own", v3.22.0+). [Vale: Vocabularies](https://docs.vale.sh/keys/vocabularies.md)
- **Inline disabling:** `<!-- vale off -->`, `<!-- vale Style.Rule = NO -->`, and the same for a single match. [Vale: Markdown](https://docs.vale.sh/formats/markdown.md)

### textlint

- The built-in Markdown plugin is a "CommonMark + GFM parser" that also parses "Front matter: YAML(`---`), TOML(`+++`), JSON(`;;;` or `{`)", which become extension nodes `yaml`, `toml` and `json`. [markdown-to-ast README](https://github.com/textlint/textlint/tree/master/packages/%40textlint/markdown-to-ast)
- Rules visit node types (`Str`, `Paragraph`, `Header`, `CodeBlock`, `Code` and so on). A rule sees front matter only if it asks for the `yaml` node. [textlint: TxtNode](https://github.com/textlint/textlint/blob/master/docs/txtnode.md) *Judgement:* in practice front matter and code are skipped by `Str`-based rules. Section scoping is possible, but each rule must walk the AST itself, and there is no shared selector syntax.
- Inline disabling uses `textlint-filter-rule-comments` (v1.3.0, ~123k weekly downloads).

*Judgement:* for records whose prose sits under fixed, labelled headings (per the storage research), Vale's `doc(section:has(...))` is a direct match. Examples: a word budget for the paste-ready wording section, hedge-banning in an interview-justification section, or "this section must exist". Front matter: whether to lint string fields (such as a one-line summary) or skip them is a choice per field, made through `IgnoredScopes`. The Zod checker already owns the structure of front matter.

## 5. Toolchain fit

| | Vale | textlint | Harper |
| --- | --- | --- | --- |
| Install in a TS repo | Binary (Homebrew, apt, winget, and so on). A third-party npm wrapper `@vvago/vale` (3.25.1, ~139k weekly) downloads the binary but lags upstream (3.29.0). [Vale: Installation](https://docs.vale.sh/topics/installation.md) | `npm install --save-dev textlint`; Node.js 22.12+. [textlint README](https://github.com/textlint/textlint) | `harper.js` on npm (3.2.0, ~128k weekly); `harper-cli` is "small, experimental ... quite feature barren". [harper-cli README](https://github.com/Automattic/harper/tree/master/harper-cli) |
| In-process from TS | WebAssembly build (v3.26.0+): `ValeLint(text, format, ini)` returns the CLI's JSON. [Vale: WebAssembly](https://docs.vale.sh/topics/wasm.md) | Node API ([use-as-modules](https://github.com/textlint/textlint/blob/master/docs/use-as-modules.md)) | `harper.js` |
| Machine output / exit code | `--output=JSON`; "only `error` sets a non-zero exit code". [Vale: Agents](https://docs.vale.sh/guides/agents.md) | Formatters, including JSON | — |
| Git hooks | Official pre-commit hooks `vale-sync` and `vale`. [Vale: pre-commit](https://docs.vale.sh/integrations/pre-commit.md) | Any npm script hook | — |
| Agent hooks / MCP | Claude Code plugin `vale@agent-tools`: a hook "lints each prose file as the assistant writes it and hands back the alerts", plus skills. The hosted MCP server is part of paid Vale CMS; "Vale itself ... remains free, open source, and MIT licensed". [Vale: Agents](https://docs.vale.sh/guides/agents.md), [Vale: MCP](https://docs.vale.sh/guides/mcp.md) | Free local MCP server: `npx textlint --mcp` (stdio, v14.8.0+). [textlint: MCP](https://github.com/textlint/textlint/blob/master/docs/mcp.md) | — |
| Editors | `vale-ls` LSP (quick fixes, add-to-vocabulary action); a VS Code extension (`ChrisChinchilla/vale-vscode`, v1.6.0, 2026-12-01; the old `vale-cli/vale-vscode` is archived). The Obsidian plugin `marcusolsson/obsidian-vale` is archived (2023). [Vale: LSP](https://docs.vale.sh/guides/lsp.md) | `vscode-textlint`, plus Vim, Emacs and Sublime integrations. [textlint: integrations](https://github.com/textlint/textlint/blob/master/docs/integrations.md) | `harper-ls`, plus VS Code, Neovim, Helix, Emacs, Zed and an active **Obsidian** plugin (`Automattic/harper-obsidian-plugin`, pushed 2026-12-02). [Harper README](https://github.com/Automattic/harper) |

*Judgement:* one `check` command can run `zod-checker && vale --output=JSON <paths>`, or call Vale's WebAssembly module in-process. Either way both report through the same TypeScript front end. Pin the Vale version (a release binary or the pre-commit `rev`), since the npm wrapper lags. Vale's Claude Code hook gives agents same-turn feedback. A local agent hook that runs `vale` on edited files works too, without the paid MCP server. textlint's free MCP server is a real advantage, but it does not outweigh the rule gap in section 2. The missing Vale Obsidian plugin is the main editor gap, because the records are edited in Obsidian. Harper's Obsidian plugin covers grammar there, and Vale runs from the hooks and the `check` command.

## 6. Health

| Repo | Stars | Last release | Commits / releases, last 12 months | Licence |
| --- | --- | --- | --- | --- |
| `vale-cli/vale` (since 2017) | 6,462 | v3.29.0, 2026-11-26 | 485 / 24 | MIT |
| `textlint/textlint` (since 2014) | 3,222 | v16.1.4, 2026-11-30 | 337 / 17 | MIT |
| `Automattic/harper` | 18,128 | v3.3.0, 2026-11-18 | 1,443 / 34 | Apache-2.0 |
| `languagetool-org/languagetool` | 15,322 | tag v6.8 | 2,078 / (tags only) | LGPL-2.1 |
| `ltex-plus/ltex-ls-plus` | 264 | 19.0.0, 2026-11-23 | — | MPL-2.0 |
| `amperser/proselint` | 4,605 | v0.16.0, 2025-11-14 | 32 / 0 | BSD-3-Clause |
| `btford/write-good` | 5,111 | 1.0.8 (npm 2022-06-29) | last push 2025-03-10 | MIT |
| `get-alex/alex` | 5,111 | 11.0.0, 2022-11-04 | last push 2024-11-27 | MIT |

Source: GitHub REST API (`/repos`, `/releases`, `/commits?since=2025-12-02`), read 2026-12-02. npm weekly downloads: `textlint` ~404k, `harper.js` ~128k, `@vvago/vale` ~139k (a wrapper only; most Vale installs come from Homebrew, apt and Docker, which these figures do not count).

**Speed.** Harper says it takes "milliseconds to lint a document" and uses "less than 1/50th of LanguageTool's memory footprint". It describes LanguageTool as needing "gigabytes of RAM" and "the ~16GB n-gram dataset" for its best results. [Harper README](https://github.com/Automattic/harper) Vale's MCP docs note that on a short document a style's compile cost "is most of the wall clock". [Vale: MCP](https://docs.vale.sh/guides/mcp.md) No head-to-head benchmark of Vale and textlint was found. *Judgement:* both are fast enough for a store of hundreds of short records. Vale, a single native binary, avoids Node start-up and module loading. LanguageTool's Java server is the heaviest option for a pre-commit hook.

## 7. Recommendation

1. **Adopt Vale as the prose linter.** It is the only candidate with maintained, ready-made technical-writing styles. It does US spelling and house substitutions without code, and its Markdown model matches the record format: per-field front matter scopes and section selectors by heading. It is MIT-licensed, actively released (24 releases in 12 months) and runs offline.
2. **Starting configuration** (a spike should confirm it):
   - `BasedOnStyles = Vale, Microsoft, House`. Keep Microsoft's `Wordiness`, `Adverbs`, `Passive`, `SentenceLength`, `Avoid` and `We`. Turn off rules that don't fit first-person career prose (for example `FirstPerson`). Add `write-good.Weasel`, `write-good.TooWordy`, `proselint.Hedging` and `proselint.Needless`, and one `readability` rule set to the agreed grade.
   - `House`: `substitution` rules (`résumé` → `resume` and so on), `existence` rules for banned phrases, and `doc(section:has(...))`-scoped rules per labelled section (word budgets, no hedging, required sections).
   - A `Vocab` for accepted and rejected terms. Any private terms go in a user-level config outside the repo (see section 3).
   - Decide which front-matter fields to lint. Set `IgnoredScopes` to keep the code defaults (`code, tt, kbd, samp`) and add the front matter scopes to skip.
3. **Wire it into one `check` command** beside the Zod checker. Pin the Vale binary, run `vale --output=JSON`, and fail on `error` level only. Run it in the git pre-commit hook (the official `vale-sync` and `vale` hooks, or the same script) and in an agent edit hook, using Vale's Claude Code plugin hook or a local equivalent.
4. **Optionally add Harper in the editor** (its Obsidian plugin, or `harper-ls`, with `dialect: American`) for grammar and spelling as the User types. Keep it out of `check` until `harper-cli` stops calling itself experimental.
5. **Don't adopt textlint now.** Revisit it only if the linter must be a pure npm dependency, or if rules need full TypeScript logic over the AST that Vale's `script` check cannot express. Leave proselint, write-good and alex as rule sources inside Vale, and leave LanguageTool out, since it is too heavy for hooks.

**Open questions for the spike:** whether a `Vocab` or style outside the repo can be referenced cleanly from the repo's `.vale.ini`; the exact `IgnoredScopes` selector that skips all front matter (`text.frontmatter` by containment, per the scope rules); and whether the WebAssembly build or the CLI is simpler to call from the TypeScript checker.
