# Which tools capture agent sessions as schema-checked records across folders?

Researched 2026-12-02 against primary sources: Claude Code docs (code.claude.com: hooks, skills, sessions, memory, headless, Agent SDK structured outputs, sessions and session storage), the Claude API memory tool docs (platform.claude.com), and each memory tool's own repo or docs. This file answers the ticket [Which tools capture agent sessions as schema-checked records across folders?](https://github.com/jknowlesdev/career-suitcase/issues/25), which blocks [Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase?](https://github.com/jknowlesdev/career-suitcase/issues/12). It makes no recommendation.

It builds on two earlier research branches and does not repeat them:

- `research/session-recording-tools` ([session-recording-tools.md](https://github.com/jknowlesdev/career-suitcase/blob/research/session-recording-tools/docs/research/session-recording-tools.md)) covers raw transcripts, retention, `/export`, `/insights`, OpenTelemetry, data sent to Anthropic, and registry skills that log sessions.
- `research/fact-bank-storage` ([fact-bank-storage.md](https://github.com/jknowlesdev/career-suitcase/blob/research/fact-bank-storage/docs/research/fact-bank-storage.md)) covers Zod 4 and `z.toJSONSchema()` as schema tooling, and Obsidian Properties and Bases.

Terms follow `GLOSSARY.md`: **Secret**, **Sensitive material**, **Private store**, **Skill**.

Claude Code docs change often. Version numbers below are the minimums the docs state; facts are as of 2026-12-02.

## Summary

Three kinds of option turned up:

1. **Owned Skills that write records by instruction.** A Skill gets the session id through `${CLAUDE_SESSION_ID}` and can run shell commands before it loads. The model writes the record. Nothing in Claude Code validates the output, so a checker must run afterwards (a hook, a CLI, or CI).
2. **Automatic capture through hooks or a headless call.** Hooks get `session_id`, `transcript_path` and `cwd` on every event. A hook script can call `claude -p --resume <id> --json-schema ...`, and the result is JSON that has been validated against the schema. The Agent SDK does the same in TypeScript with Zod. `SessionEnd` cannot run a model-based hook, and its default time budget is 1.5 seconds.
3. **Memory MCP servers.** None of them both writes plain Markdown and checks a schema on write without an index or service beside it. Basic Memory is closest: Markdown plus a SQLite index, Picoschema validation (warn by default), and a permalink in every note that cannot be turned off. Others store data in JSONL, SQLite, a vector database, a graph database, or git-backed memory files.

No surveyed tool has a built-in "parent session with per-folder parts". In Claude Code, one session has one id, one main working directory, and optional `--add-dir` folders; its transcript is filed under the main working directory only.

| Option | Kind | Writes | Schema check | Local only? | Session id in record? |
| --- | --- | --- | --- | --- | --- |
| Owned Skill + checker | Skill (by instruction) | Whatever the Skill says, e.g. Markdown | None built in; external checker | Yes | Yes, via `${CLAUDE_SESSION_ID}` |
| Command hook (`Stop`, `SessionEnd`, `PreCompact`, ...) | Hook | Whatever the script writes | Whatever the script runs | Yes | Yes, `session_id` in input |
| Hook calls `claude -p --resume --json-schema` | Hook + headless | JSON in `structured_output`; script renders it | JSON Schema, validated by Claude Code | Yes (model call goes to the API) | Yes |
| Agent SDK `outputFormat` | SDK (TypeScript/Python) | JSON in `structured_output` | JSON Schema draft-07, re-prompts on mismatch | Yes (model call goes to the API) | Yes, `session_id` on result |
| Prompt / agent hooks | Hook | Nothing; returns `{ok, reason}` | Only the decision shape | Yes | n/a |
| Claude Code auto memory | Built-in | Markdown topic files with `type` frontmatter | None | Yes | No |
| API memory tool (`memory_20250818`) | API tool | Files under `/memories`, your handler stores them | None; your handler may validate | Your handler decides | Your handler decides |
| Reference memory server | MCP | One JSONL file | None documented | Yes | No |
| Obsidian Memory MCP | MCP (fork of the above) | One Markdown file per entity | None documented | Yes | No |
| Basic Memory | MCP + CLI | Markdown + SQLite index | Picoschema, `warn` or `strict`, on request | Local free; cloud paid | No (adds `permalink`) |
| claude-mem | Hooks + worker | SQLite + Chroma | Observation types; no public schema | Local; cloud sync opt-in | Yes, internally |
| Serena memories | MCP | Markdown in `.serena/memories/` | None | Yes | No |
| mem0 | Library / server | Extracted memories (LLM), vector store | None | Self-host or cloud | No |
| Letta (Letta Code) | Agent platform | MemFS (git-backed memory files) | Not documented | Local server or cloud | No |
| Graphiti / Zep | Library + MCP | Temporal graph (Neo4j etc.) | Pydantic entity types | Graphiti self-host; Zep cloud | No |

## 1. Reading the live session in Claude Code

### What every hook receives

- Common input on every event: `session_id`, `prompt_id`, `transcript_path`, `cwd`, `scratchpad_dir` (v2.1.257+), `permission_mode`, `effort`, `hook_event_name`. Subagent contexts add `agent_id` and `agent_type`. [Hooks: Common input fields](https://code.claude.com/docs/en/hooks#common-input-fields)
- `transcript_path` "is written asynchronously and may lag the current turn". For the final text of a turn, use `last_assistant_message` on `Stop` and `SubagentStop`, because "the transcript file isn't guaranteed to include the final message at Stop time on all versions". [Hooks: Stop](https://code.claude.com/docs/en/hooks#stop)
- The transcript's "entry format is internal to Claude Code and changes between versions, so scripts that parse these files directly can break on any release". The docs point scripts to `/export`, `claude -p --output-format json`, `claude -p --resume`, hook input, or the Agent SDK instead. [Sessions: Where transcripts are stored](https://code.claude.com/docs/en/sessions#where-transcripts-are-stored)
- Environment: `CLAUDE_PROJECT_DIR` is the project root where the session started and "Stays fixed even when Claude enters a worktree". No `CLAUDE_SESSION_ID` environment variable was found in the hooks docs; hooks read `session_id` from their input JSON. [Hooks](https://code.claude.com/docs/en/hooks)

### Events that matter for capture

| Event | Useful input | Can it block? | Hook types | Notes |
| --- | --- | --- | --- | --- |
| `SessionStart` | `source` (`startup`, `resume`, `clear`, `compact`, `fork`), `model`, `agent_type`, `session_title` | No | `command`, `mcp_tool` only | Stdout or `additionalContext` is added to context; can set `sessionTitle`. `CLAUDE_ENV_FILE` is available here |
| `Stop` | `last_assistant_message`, `stop_hook_active` | Yes (exit 2 continues the turn) | all, incl. `prompt`, `agent` | Does not run on user interrupt. Capped at 8 consecutive continuations |
| `PreCompact` | `trigger` (`manual`/`auto`), `custom_instructions` | Yes | `command` etc. | Stdout on exit 0 "becomes instructions for the compaction summary" (under 10,000 chars) |
| `PostCompact` | `compact_summary` | No | `command` etc. | The summary text the compaction produced |
| `SessionEnd` | `reason` (`clear`, `resume`, `logout`, `prompt_input_exit`, `other`) | No | `command`, `http`, `mcp_tool`; **not** `prompt` or `agent` | Shared budget 1.5 s by default; a per-hook `timeout` raises it to at most 60 s, or set `CLAUDE_CODE_SESSIONEND_HOOKS_TIMEOUT_MS` |

Sources: [Hooks: SessionStart, Stop, PreCompact, PostCompact, SessionEnd](https://code.claude.com/docs/en/hooks#hook-events).

Other facts:

- Command hooks can set `"async": true` to run in the background; Claude Code "doesn't enforce `timeout` on async command hooks". `"asyncRewake": true` wakes Claude on exit 2. [Hooks](https://code.claude.com/docs/en/hooks)
- Hooks can be declared in a Skill's or subagent's frontmatter (`hooks:`). Skill hooks are removed on exit, `/clear` or `/resume`; `once: true` removes a hook after its first successful run. Plugins ship hooks in `hooks/hooks.json`. [Hooks](https://code.claude.com/docs/en/hooks)
- Under `claude -p`, `SessionEnd` hooks still run on SIGTERM. [Headless](https://code.claude.com/docs/en/headless#stop-a-run-with-sigterm) With `--bare`, no hooks run at all. [Headless: bare mode](https://code.claude.com/docs/en/headless#start-faster-with-bare-mode)

### Prompt- and agent-type hooks

- `type: "prompt"` sends the hook input (`$ARGUMENTS`) and your prompt to a model, default timeout 30 s. `type: "agent"` spawns a subagent that "can use tools like Read, Grep, and Glob to investigate" for up to 50 turns; it is marked experimental. [Hooks: Prompt-based hooks](https://code.claude.com/docs/en/hooks#prompt-based-hooks)
- Both return only a decision: `{ "ok": true | false, "reason": "...", "impossible": ... }`. The docs describe no other output. **So neither can produce a record**; they can only gate, for example a `Stop` hook that returns `ok: false` with a reason when the session log is missing or malformed, which feeds the reason back and continues the turn.
- Supported on `Stop`, `SubagentStop`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `TaskCompleted` and others. Not on `SessionStart`, `SessionEnd` or `Setup`. [same section](https://code.claude.com/docs/en/hooks#prompt-based-hooks)

### Skills: session id and pre-run commands

- A Skill's `SKILL.md` can use `${CLAUDE_SESSION_ID}` ("the current session ID"), `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SKILL_DIR}`, and `$ARGUMENTS` / `$name`. [Skills: String substitutions](https://code.claude.com/docs/en/skills)
- `` !`command` `` (or a ` ```! ` block) runs a shell command "before the skill content is sent to Claude"; its output replaces the placeholder. A failing command "aborts the entire skill invocation". [Skills: Dynamic context injection](https://code.claude.com/docs/en/skills)
- Skills don't validate their output: the docs say nothing about it, and unknown frontmatter fields "are ignored without reporting an error". `context: fork` runs a Skill in a forked subagent that doesn't see the conversation history. [Skills: Frontmatter](https://code.claude.com/docs/en/skills)
- Skills in an `--add-dir` folder's `.claude/skills/` load too; name clashes get a folder prefix such as `/cli:verify` (v2.1.309+). [Skills](https://code.claude.com/docs/en/skills)

### Headless `-p` with a JSON Schema

- `claude -p --output-format json --json-schema '<schema>'` returns metadata (including `session_id`) with the result in `structured_output`. An invalid schema fails at startup. `format` is treated as an annotation, not enforced. "If a run ends without valid structured output ... the response has no `structured_output` field." [Headless: Get structured output](https://code.claude.com/docs/en/headless#get-structured-output)
- `claude -p --resume <session-id>` sends a follow-up to an existing session; the docs give "summarize what we changed" as an example. `--resume` finds the id in any project on the machine, and also accepts a transcript `.jsonl` path. [Sessions: Access conversations from scripts](https://code.claude.com/docs/en/sessions#access-conversations-from-scripts)
- Resuming the same session in two processes at once writes to one transcript and can lose messages; `--fork-session` avoids that. [Sessions: Branch a session](https://code.claude.com/docs/en/sessions#branch-a-session)
- So a hook can produce a schema-valid record of the session: it reads `session_id`, runs `claude -p --resume <id> --fork-session --output-format json --json-schema <file>`, and renders `structured_output` to Markdown. The docs show each piece; they don't show this exact pipeline. The extra run costs tokens, and it can't run inside a `prompt`/`agent` hook or within the default `SessionEnd` budget without raising `timeout`. Under `--bare` the summary run itself loads no hooks, which avoids a hook firing on its own summary run (but it needs `ANTHROPIC_API_KEY`).

### Agent SDK

- `outputFormat: { type: "json_schema", schema }` makes the SDK validate the agent's final answer "re-prompting on mismatch". The result message has `structured_output`; failure gives subtype `error_max_structured_output_retries`. The SDK validates with JSON Schema **draft-07**, so Zod schemas need `z.toJSONSchema(schema, { target: "draft-7" })`. [Agent SDK: Structured outputs](https://code.claude.com/docs/en/agent-sdk/structured-outputs)
- Session functions: `listSessions()`, `getSessionMessages()`, `getSessionInfo()`, `renameSession()`, `tagSession()`, `forkSession()` (TypeScript; Python has snake_case versions). [Agent SDK: Sessions](https://code.claude.com/docs/en/agent-sdk/sessions)
- A `SessionStore` adapter (`append`, `load`, optional `listSessions`, `listSessionSummaries`, `delete`, `listSubkeys`) mirrors transcript entries to your own backend, keyed by `{ projectKey, sessionId, subpath? }`. Entries are "opaque JSON-safe values"; it is a mirror of the raw transcript, not a summarizer or a schema check. `projectKey` encodes the working directory. Reference adapters are S3, Redis and Postgres. [Agent SDK: Session storage](https://code.claude.com/docs/en/agent-sdk/session-storage)

### Claude Code auto memory

- Claude writes `MEMORY.md` (an index; the first 200 lines or 25KB load at session start) plus topic files, under `~/.claude/projects/<project>/memory/` or `autoMemoryDirectory`. Each topic file's frontmatter has a `type` of `user`, `feedback`, `project` or `reference`, and Claude Code stamps a `modified` ISO 8601 field on write. No schema check is described. Turn it off with `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`. [Memory: Auto memory](https://code.claude.com/docs/en/memory#auto-memory) See `research/agent-memory-repo-vs-user` for where it lives and whether git shares it.

### Claude API memory tool and context management

- `{"type": "memory_20250818", "name": "memory"}` is the whole tool config. It is **client-side**: Claude asks for `view`, `create`, `str_replace`, `insert`, `delete`, `rename` under `/memories`, and your handler runs them against storage you choose. [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- Python and TypeScript SDKs ship `BetaLocalFilesystemMemoryTool`; TypeScript wraps handlers with `betaMemoryTool`. Your handler must block path traversal. The docs suggest adding "validation that strips sensitive data before your handler writes the file". The tool imposes no schema on file contents, but because you write the handler, it can validate each write. [same page](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- It is a Messages API tool for apps you build. Claude Code sessions don't use it; Claude Code has its own auto memory. It pairs with context editing (clears old tool results client-side) and compaction (server-side summary). [same page](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool#context-editing-integration)

## 2. Memory MCP servers and stores, judged for structure

**Reference knowledge-graph memory server** (`modelcontextprotocol/servers`, `src/memory`). TypeScript, MIT. Stores entities (`name`, `entityType`, observations) and relations (`from`, `to`, `relationType`) in **one JSONL file** (`MEMORY_FILE_PATH`). Writes are atomic with a lock file; optional caps `MEMORY_MAX_ENTITIES` and the like. Tools: `create_entities`, `create_relations`, `add_observations`, `delete_*`, `read_graph`, `search_nodes`, `open_nodes`. No schema validator and no Markdown. [README](https://github.com/modelcontextprotocol/servers/tree/main/src/memory)

**Obsidian Memory MCP** (`YuNaga224/obsidian-memory-mcp`). A fork of the reference server: same tools, but **one Markdown file per entity** in `MEMORY_DIR`, frontmatter `entityType`, `created`, `updated`, body sections `## Observations` and `## Relations`, relations as `[[Relation type::Target]]`. TypeScript, MIT, 13 commits and 35 stars on 2026-12-02. No schema check described. [README](https://github.com/YuNaga224/obsidian-memory-mcp)

**Basic Memory** (`basicmachines-co/basic-memory`, docs.basicmemory.com). Python 3.12+, AGPL-3.0. Since the earlier look, it has reached **1.0**, which consolidated its MCP tools into a `bm_*` set and added a paid cloud web app, wikis, live notes and scheduled "Basic Memory agents" (beta). [Basic Memory 1.0](https://docs.basicmemory.com/whats-new/basic-memory-1-0)

- Storage: "Just files plus a local SQLite index"; Postgres is used by the cloud. Frontmatter: `title`, `type`, `permalink`, `tags`. Observations are `[category] text #tag`; relations are `relation_type [[Target]]`. [README](https://github.com/basicmachines-co/basic-memory)
- Permalinks: `disable_permalinks` was "Retired in v0.24. Markdown notes always get a permalink." `ensure_frontmatter_on_sync` (default `true`) adds `title` and `type` to files missing them during indexing, and "Canonical permalinks are added regardless of this setting." So indexing a folder **rewrites its notes' frontmatter**. [Configuration](https://docs.basicmemory.com/raw/reference/configuration.md)
- Schemas: Picoschema (YAML) in schema notes (`type: schema`, `entity: <Type>`), an inline `schema:` block, or `schema: <Name>`. It validates observations, relations, and frontmatter keys (through `settings.frontmatter`); body sections aren't mentioned. Modes are `warn` (default) and `strict`. Validation runs on request (`bm schema validate|infer|diff`, MCP `bm_schema`); the docs don't say it runs on write. [Schema system](https://docs.basicmemory.com/raw/concepts/schema-system.md)
- Multiple projects, each with a `path`; `BASIC_MEMORY_MCP_PROJECT` locks an MCP session to one project. Per-project `set-cloud` / `set-local`. [Configuration](https://docs.basicmemory.com/raw/reference/configuration.md)

**claude-mem** (`thedotmack/claude-mem`). Apache-2.0 (not AGPL), badge version 17.2.0 on 2026-12-02. It captures through Claude Code hooks: `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `Stop`, `SubagentStop`, `SessionEnd`, sending activity to a local worker (Bun; Node 20.19+ or 22.12+). An observer agent (built with the Agent SDK, or OpenRouter / Gemini) turns tool activity into short observations, and writes a session summary at session end. Storage is SQLite at `~/.claude-mem/claude-mem.db` plus Chroma for semantic search. Observations have citable ids and types such as `decision`, `bugfix`, `security_alert`; no public schema is given. `<private>` tags keep content out. Anonymous telemetry is on by default (`npx claude-mem telemetry disable`); cloud sync is opt-in. The README doesn't describe a Markdown export of memory; records still live outside a notes store. [README](https://github.com/thedotmack/claude-mem)

**Serena memories** (`oraios/serena`). Project memories are "simple, human-readable Markdown files" in `.serena/memories/`; global ones are in `~/.serena/memories/global/`. Topics use `/` (folders); cross-references use `` `mem:name` ``, which `rename_memory` rewrites. Read-only and ignored patterns are regexes. No frontmatter or schema is described. Onboarding writes memories on first activation; `no-memories` turns all memory tools off. GPL-3.0-or-later (SolidLSP part MIT). [Memories](https://oraios.github.io/serena/02-usage/045_memories.html), [README](https://github.com/oraios/serena)

**mem0** (`mem0ai/mem0`). Apache-2.0, with a TypeScript SDK (`npm install mem0ai`). An LLM extracts memories ("Single-pass ADD-only extraction"; "nothing is overwritten") into a vector store. It runs as a library, a self-hosted Docker stack, or a cloud platform. No Markdown store or schema check is described. OpenMemory (the local MCP server with UI, announced by mem0) is not mentioned on the repo's front page or the docs landing page as of 2026-12-02; its current status wasn't confirmed. [README](https://github.com/mem0ai/mem0), [Introducing OpenMemory MCP](https://mem0.ai/blog/introducing-openmemory-mcp)

**Letta** (`letta-ai/letta`, now `letta-ai/letta-code`). Apache-2.0. "Stateful agents with memory" (formerly MemGPT), now shipped as Letta Code (`npm install -g @letta-ai/letta-code`; `letta server` for local or self-hosted). Memory lives in **MemFS**, "a git-backed memory filesystem" (for example `persona.md`), editable through `/memory` or `$MEMORY_DIR`. Background "dreaming" subagents update memory. Cloud plans cap a memory repo at 5 MiB (Free) or 50 MiB (Pro). No schema is described. It is its own agent harness, not a store for Claude Code sessions. [README](https://github.com/letta-ai/letta), [Memory & dreaming](https://docs.letta.com/letta-code/memory)

**Graphiti / Zep** (`getzep/graphiti`). Apache-2.0, Python. A temporal context graph: facts have validity windows and are invalidated, not deleted. It needs a graph database (Neo4j, FalkorDB, Amazon Neptune, or Relate) and an LLM (OpenAI by default; Anthropic, Gemini, Ollama supported). Entity and edge types are **Pydantic models**, the closest thing here to a typed schema. The reference MCP server runs in Docker with Neo4j and has "no authentication, no authorization, and no prompt-injection protection". Zep is the commercial managed product built on Graphiti. No Markdown. [README](https://github.com/getzep/graphiti)

**Other Markdown-vault MCP servers** turned up in a search (not read from source): `markdown-vault-mcp`, Vault Cortex, `vault-mcp`, `mcp-obsidian-second-brain`. They read and write a folder of `.md` files, some with frontmatter-aware search. None was confirmed to validate a schema.

## 3. Sessions across folders

- A Claude Code session is "a saved conversation tied to a project directory". Its transcript is at `~/.claude/projects/<project>/<session-id>.jsonl`, where `<project>` is the encoded working directory. [Sessions](https://code.claude.com/docs/en/sessions#where-transcripts-are-stored)
- `--add-dir` (or `/add-dir`) adds folders to the **same** session: one `session_id`, one transcript, filed under the main directory. The session picker also lists "Sessions started elsewhere that added the current directory with `/add-dir`". `--add-dir` isn't restored on resume and must be passed again. [Sessions](https://code.claude.com/docs/en/sessions#where-the-session-picker-looks)
- From an added folder: skills in `.claude/skills/` load; `CLAUDE.md` loads only with `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1`, and `AGENTS.md` doesn't load. [Memory](https://code.claude.com/docs/en/memory), [Skills](https://code.claude.com/docs/en/skills)
- `/cd` moves a session to another directory's project storage. `--resume <id>` works from any directory and finds the id in every project on the machine (v2.1.223+). [Sessions](https://code.claude.com/docs/en/sessions#resume-by-session-id-or-name)
- `/branch` and `--fork-session` create a new session id from a copy of the history; `SessionStart` then fires with `source: "fork"`. Subagent transcripts sit under the parent session (`<session>/subagents/`, or `subpath: "subagents/agent-<id>"` in a `SessionStore`), and hook input carries `agent_id` inside a subagent. These are the only built-in parent/child links found. [Sessions](https://code.claude.com/docs/en/sessions#branch-a-session), [Session storage](https://code.claude.com/docs/en/agent-sdk/session-storage#subagent-transcripts)
- `CLAUDE_CODE_PROJECT_DIR_NAME` (with `CLAUDE_CONFIG_DIR`, v2.1.234+) names the project storage folder yourself, whatever the working directory is. [Sessions: Name the project directory yourself](https://code.claude.com/docs/en/sessions#name-the-project-directory-yourself)
- How the session id can flow into a record: `${CLAUDE_SESSION_ID}` in a Skill; `session_id` in hook input; `session_id` in `claude -p --output-format json` and on SDK result messages. Session ids are UUIDs.
- No surveyed memory tool models one session split across folders. claude-mem and the SDK `SessionStore` key by project (working directory). Basic Memory and Serena key by project or a global area, not by session.

## 4. Schemas for Markdown records

| Tool | Checks | Language / install | Fits a TypeScript checker? |
| --- | --- | --- | --- |
| Zod + a frontmatter parser | Frontmatter fields (and anything you parse) | TypeScript | Yes. See `research/fact-bank-storage`; export JSON Schema with `z.toJSONSchema()` (`target: "draft-7"` for the Agent SDK) |
| `remark-lint-frontmatter-schema` | YAML frontmatter against JSON Schema, via Ajv | TypeScript, ESM, ISC; `remark-cli`, VS Code `unifiedjs.vscode-remark`, ESLint via `eslint-plugin-mdx` | Yes, as a remark plugin. Schema chosen by a `$schema` key in the note or by glob in config |
| `mdschema` (`jackchuka/mdschema`) | Headings in order, nested/optional/repeatable sections, per-section content (code blocks, tables, lists, word counts), links, frontmatter types/enums/formats | Go CLI, MIT; npm wrapper `@jackchuka/mdschema`, Homebrew, GitHub Action | As an external CLI, not a library. Schema in `.mdschema.yml` |
| Basic Memory Picoschema | Observations, relations, frontmatter keys | Python | No; tied to Basic Memory's note format |
| Claude Code `--json-schema` / SDK `outputFormat` | The model's JSON output | Built in | Yes, for checking at write time; the Markdown rendering is a separate step |

Sources: [remark-lint-frontmatter-schema](https://github.com/JulianCataldo/remark-lint-frontmatter-schema), [mdschema](https://github.com/jackchuka/mdschema), [Basic Memory schema system](https://docs.basicmemory.com/raw/concepts/schema-system.md).

- Validating **body sections** (not just frontmatter) needs either `mdschema` or a custom check over the Markdown syntax tree (for example remark/mdast). No TypeScript library for body-section schemas was confirmed.
- One pattern the facts support: define the record in Zod, emit JSON Schema, use the JSON Schema for `--json-schema` / `outputFormat` at capture time and for `remark-lint-frontmatter-schema` or the checker at rest. The sources describe each step separately; none of them describes this pipeline as a whole.

## 5. Against the ticket's constraints

| Constraint | Facts |
| --- | --- |
| Local only, no cloud holding session content | Skills, hooks, auto memory, the reference server, Obsidian Memory MCP, Serena and local Basic Memory keep data on disk. Any model-written summary (Skill, `-p`, SDK, claude-mem observer) sends the content to the model API to write it. Basic Memory, mem0, Letta and Zep have cloud tiers; claude-mem cloud sync is opt-in and its telemetry is on by default |
| Plain Markdown Obsidian can read, git can track | Skills/hooks (you choose), Obsidian Memory MCP, Serena, Basic Memory (adds `permalink` and may add `title`/`type`). Not Markdown: reference server (JSONL), claude-mem (SQLite/Chroma), mem0 (vectors), Graphiti (graph DB). Letta's MemFS is git-backed files |
| TypeScript-friendly | Agent SDK (TS), reference server and Obsidian Memory MCP (TS), `remark-lint-frontmatter-schema` (TS), mem0 TS SDK. Basic Memory, Serena and Graphiti are Python; `mdschema` is Go |
| VS Code and terminal | Hooks, Skills and settings are shared by the CLI and the VS Code extension; each keeps its own session list ([Sessions](https://code.claude.com/docs/en/sessions)). `remark-lint-frontmatter-schema` has a VS Code path through the remark extension |
| Never copies a Secret into a record | Transcripts and `transcript_path` can hold Secrets (see `research/session-recording-tools`). A hook that summarizes the transcript passes that content to a model. No surveyed tool guarantees redaction; claude-mem offers `<private>` tags, the memory tool docs suggest a stripping step in the handler |

## Gaps and caveats

- Third-party READMEs were read as written; no tool was installed or run. Star counts and versions are as of 2026-12-02.
- Repo activity and latest-release dates were not checked through the GitHub API for the memory tools.
- OpenMemory's current status, and whether Basic Memory runs schema validation on write, were not confirmed.
- The Markdown-vault MCP servers in section 2's last paragraph came from a search, not their source.
- The hook-plus-`claude -p --resume --json-schema` pipeline in section 1 is assembled from documented parts; it was not tested here.
