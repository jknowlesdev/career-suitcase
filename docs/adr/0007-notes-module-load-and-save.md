# The notes module: typed `load` and `save` over schema-first kinds

The notes module has two entry points. `load(store)` reads the whole store and returns typed **Notes** and every **Problem**; it never writes. `save(store, changes, { dryRun })` is the only write path: it checks the whole batch before writing anything, and splices each change into the file's text so every untouched byte stays as it was. Each kind's Zod schema is the single source of its types: a kind extends an internal `NoteBase`, exports its schema and front-matter type under one name (`JobOpportunity`), and `Note<'job-opportunity'>` is one loaded file, while `Note` with no kind is the union callers narrow by `kind`. We chose this because two typed functions carry create, edit, convert, check and dry run behind the smallest interface; because the pre-commit hook can call `load` knowing it never writes; and because splicing is the only way we found to edit the private store without rewriting it. `yaml` replaces `@11ty/gray-matter`; Zod stays.

Decided 2026-12-15 in [How should the notes module be shaped and typed? (#72)](https://github.com/jknowlesdev/career-suitcase/issues/72#issuecomment-7757820511); its Note links amend [Which Note kinds does the private store have, and how do they link? (#24)](https://github.com/jknowlesdev/career-suitcase/issues/24).

## Note links

A link field in a **Note**'s front matter holds a **Note link**: the target's **Note id** in double brackets and quotes, `"[[demo-academy.opportunity]]"`. A Note id without the brackets, in a link field, is a **Problem**. `load` strips the brackets and hands callers the Note id, so only the file carries them. We chose this over the Note id without brackets that #24 decided because Obsidian makes a bracketed property clickable and counts it in backlinks and the graph, which a Note id alone gets none of; a later hosted app can parse either. The quotes are required: unquoted, YAML reads `[[id]]` as a nested list. Decided in [#72's decisions](https://github.com/jknowlesdev/career-suitcase/issues/72#issuecomment-7759382366).

## Considered Options

- **Ecosystem-first: unified, vfile and remark plugins.** Dropped: dozens more packages, and remark's write-back rewrites hand-written Markdown, normalizing lists and headings and adding escapes that break wikilinks, embeds, callouts and Fact citations.
- **Adopt a tool: the mdbase spec, the Obsidian CLI, or `ajv` with JSON Schema rules.** Dropped: none fits as the core. The Obsidian CLI needs the app running, and `z.toJSONSchema` drops Zod refinements, which would cost the rule ids.
- **One JSON protocol: `run(request)` returning an envelope, with operations as data** (runner-up). Dropped as the core: TypeScript callers lose their types behind a table of operations. Its useful parts come later over `save`: a JSON CLI adapter with `ifMatch` for the `/job-search` Skill, and `rename` and whole-body reshape changes for converting the private store. It becomes the core if a caller outside TypeScript becomes the main one.
- **Note links as a Note id without brackets**, #24's choice. Dropped: Obsidian shows it as plain text, with no backlinks and no graph edge.
- **Note links in either form, written with brackets.** Dropped: every reader would handle two forms for good. Converting the private store rewrites today's links once instead.

## Consequences

- Core first: `load`, `save` and two changes (create; edit, with `set` and a History `log`). `rename`, reshape, the JSON adapter and `entries` (the Fact bank) wait for their first caller.
- No remark. Body rules read a Note's body with the read-only `mdast-util-from-markdown` (adopted in #99, because body rules kept growing); never stringify with it. Front matter is found with `mdast-util-frontmatter` (adopted in #73), so the block and the body can share one parse and the file's offsets; its `mdast-util-to-markdown` dependency is never called.
- `NoteKind.schema` stays a Zod type, not a Standard Schema one, until a second schema library is needed: Standard Schema's issue type drops Zod's `code` and `params.rule`, which the rule ids use.
- An unknown value is empty (YAML `null`), never a placeholder such as `tbd`. `save` writes `yaml` with `nullStr: ''`, `lineWidth: 0` and `flowCollectionPadding: false`; with those options, the private store's front matter round-trips byte for byte.
- A Note may open with an H1 title before its first section: the checker ignores it, `save` never writes one, and conversion keeps it.
- The CLI defaults to the **Demo store**; the private store is named with `--store <path>`, so a command without `--store` never touches private data.
- The stage vocabulary of a Job opportunity is not decided here: it moved to [Map: the Job opportunity data model (#80)](https://github.com/jknowlesdev/career-suitcase/issues/80).
- Diagrams of the layout and types: [How does the Notes module work?](../architecture/notes-module.md), with the full diagrams in [`notes-module-files.mmd`](../architecture/diagrams/notes-module-files.mmd) and [`notes-module-types.mmd`](../architecture/diagrams/notes-module-types.mmd).
