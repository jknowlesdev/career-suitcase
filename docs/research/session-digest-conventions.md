# Is there a conventional way to capture sessions as disposable digests and curate them later?

Researched 2026-12-02 against primary sources: the XDG Base Directory spec, the OpenTelemetry GenAI semantic conventions repo, Databricks docs, dbt docs, Apache Airflow docs, Langfuse docs, LangChain docs, Claude Code and Claude API docs (code.claude.com, platform.claude.com), Apple's File System Programming Guide, the `less` and `bash` man pages, Atuin and Neovim source, Martin Fowler's original Event Sourcing article, and the original authors of the note-taking methods (Ahrens, Allen, Forte, Evans). This file answers the ticket [Is there a conventional way to capture sessions as disposable digests and curate them later?](https://github.com/jknowlesdev/career-suitcase/issues/26), which blocks [Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase?](https://github.com/jknowlesdev/career-suitcase/issues/12). It makes no recommendation.

It builds on two earlier research branches and does not repeat them:

- `research/session-recording-tools` ([session-recording-tools.md](https://github.com/jknowlesdev/career-suitcase/blob/research/session-recording-tools/docs/research/session-recording-tools.md)) covers raw transcripts and their 30-day retention, `/export`, `/insights`, Claude Code's OpenTelemetry export, and registry skills that log sessions.
- `research/session-capture-tools` ([session-capture-tools.md](https://github.com/jknowlesdev/career-suitcase/blob/research/session-capture-tools/docs/research/session-capture-tools.md)) covers hook input, `claude -p --resume --fork-session --json-schema`, Agent SDK structured outputs, memory MCP servers (claude-mem, Basic Memory, Letta and others), and Markdown schema checkers.

Terms follow `GLOSSARY.md`: **User**, **Private store**, **Secret**, **Sensitive material**. "The design" below means the three-layer working design in the ticket: raw source (the agent tool's transcript), Session digest (machine-made, schema-checked JSON per session, per machine, never versioned), and curated records (approved by the User into a versioned Markdown store).

Several sources here change often. Vendor docs carry "last updated" dates where shown; facts are as of 2026-12-02.

## Summary

The three-layer shape is common. Data engineering calls it raw, staging (or bronze, silver) and curated (or gold). Personal note-taking calls it capture, process and keep. No source read uses the word "digest" for the middle layer.

Two parts of the design differ from these conventions:

1. **The raw layer expires.** Data and event-sourcing conventions keep the raw layer so the layers after it can be rebuilt. In the design, the raw transcript is deleted after 30 days by default, so after that the digest can't be regenerated.
2. **The middle layer is checked but not kept forever.** In dbt, a staging layer is disposable because it can be rebuilt from its source. In note-taking, the capture layer is disposable once it has been processed.

| Convention | Kind | Raw / capture layer | Middle layer | Kept layer | Middle layer disposable? |
| --- | --- | --- | --- | --- | --- |
| Medallion (Databricks) | Data | Bronze: raw, kept for reprocessing | Silver: cleaned, validated, schema enforced | Gold: curated for business use | No; bronze is the kept history |
| dbt project structure | Data | Sources (`raw` schema) | Staging (`stg_`), then intermediate | Marts | Staging is a view by default, rebuilt from its source |
| Event sourcing (Fowler) | Data | Event log, the record of truth | Projections | Application state | Yes; state can be rebuilt from the log |
| OpenTelemetry GenAI | Observability | Spans and events per agent, tool and model call | n/a | n/a | Your backend's retention decides |
| Langfuse | Observability | Observations in traces in sessions | Scores (LLM-as-a-judge or human) | Datasets, corrected outputs | Retention decided by the platform |
| Zettelkasten (Ahrens) | Personal knowledge | Fleeting notes | Literature notes | Permanent notes | Fleeting notes are thrown away after processing |
| Getting Things Done (Allen) | Personal knowledge | Capture | Clarify, then organize | The trusted system | Items are processed and sorted out of capture |
| Progressive Summarization (Forte) | Personal knowledge | Layer 0, the full source | Layers 1 to 3 | Layer 4 summary, then remix | No; earlier layers are kept |
| Brag document (Evans) | Work journal | Notes kept as you go | n/a | The brag document | Not stated |
| Claude Code `/insights` | Agent tool | Transcripts | Cached per-session analysis data | HTML report | Deleted with session data at `cleanupPeriodDays` |
| LangChain long-term memory | Agent framework | Thread (short-term memory) | n/a | Semantic, episodic, procedural memory | n/a; written in the hot path or in the background |

## 1. Layered data patterns

### Medallion architecture (Databricks)

From "What is the medallion lakehouse architecture?", last updated 2026-11-19. [Databricks](https://docs.databricks.com/aws/en/lakehouse/medallion)

- **Bronze** holds "raw, unvalidated data" in its source formats. Data is appended incrementally and gets minimal validation. Bronze "Enables reprocessing and auditing by retaining all historical data." The page suggests storing most bronze fields as string, VARIANT or binary to guard against unexpected schema changes.
- **Silver**: "Data cleanup and validation are performed in silver layer." The operations it lists include deduplication, null handling and "Schema enforcement". Silver tables are built by reading from bronze or silver tables.
- **Gold** holds "highly refined views of the data" for analytics, dashboards, ML and applications.
- The page doesn't say in so many words that silver or gold can be fully rebuilt. Keeping all of bronze's history is what makes reprocessing possible.

### dbt: staging, intermediate, marts

- The three layers are **staging** ("creating our atoms, our initial modular building blocks, from source data"), **intermediate** ("stacking layers of logic with clear and specific purposes"), and **marts** ("a wide, rich vision of the entities our organization cares about"). [dbt: How we structure our dbt projects](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview)
- Staging models "should have a 1-to-1 relationship to our source tables". They allow renaming, type casting, basic computations and categorizing. They avoid joins and aggregations, because grouping early "would lose source data downstream models may need". Naming is `stg_[source]__[entity]s`. Staging models are materialized as **views** by default, so they always show the freshest data and use no warehouse space. [dbt: Staging](https://docs.getdbt.com/best-practices/how-we-structure/2-staging)
- Marts are named by entity in plain English (`customers`, `orders`) and are materialized "as tables or incremental models". [dbt: Marts](https://docs.getdbt.com/best-practices/how-we-structure/4-marts)

### Event sourcing

- Martin Fowler (2005-12-12): "Capture all changes to an application state as a sequence of events." With "Complete Rebuild", "We can discard the application state completely and rebuild it by re-running the events from the event log". "Temporal Query" and "Event Replay" also rely on the log being kept. [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html)

### Running the extraction: catch-up batches and background writes

- **Airflow catchup** (docs for Airflow 3.4.0): with `catchup=True` the scheduler creates a run for each missed interval since the last run. **Backfill** runs a DAG "for a specified historical period". `catchup` defaults to `False` (`scheduler.catchup_by_default=False`). [Airflow: DAG Runs](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html)
- **Databricks `Trigger.AvailableNow`** (last updated 2026-11-23) "consumes all available records as an incremental batch", processing "as much data as is available at the time the streaming job is triggered". A checkpoint carries state between runs, and "Structured Streaming requires idempotent micro-batches". [Databricks: Configure trigger intervals](https://docs.databricks.com/aws/en/structured-streaming/triggers)
- **Claude Code `/insights`** is a catch-up batch over sessions. "A single run analyzes up to 200 sessions it hasn't seen before and skips very short ones." [Costs: Analyze your usage patterns](https://code.claude.com/docs/en/costs#analyze-your-usage-patterns) `~/.claude/usage-data/` holds the reports "plus cached per-session analysis data used to build them". [The .claude directory](https://code.claude.com/docs/en/claude-directory) That is a machine-made, per-session intermediate layer kept on the machine. The docs don't publish its format. The reports are deleted on the `cleanupPeriodDays` schedule; the docs don't say whether the cached per-session data follows the same schedule.
- **LangChain memory concepts** name two ways to write long-term memory. **In the hot path** "allows for real-time updates" but "can impact agent latency". **In the background** "eliminates latency in the primary application", but "infrequent updates may leave other threads without new context". [LangChain: Memory](https://docs.langchain.com/oss/python/concepts/memory)

## 2. LLM and agent observability conventions

### OpenTelemetry GenAI semantic conventions

The GenAI conventions have moved out of the main semantic-conventions repo into [open-telemetry/semantic-conventions-genai](https://github.com/open-telemetry/semantic-conventions-genai); the old opentelemetry.io page says it "has moved and is no longer maintained". Everything below is marked **Development** (not stable) as of 2026-12-02, except `error.type`, `server.address` and `server.port`.

- **Agent spans** ([gen-ai-agent-spans.md](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md)): the operations are `create_agent`, `invoke_agent` (when an LLM drives control flow through tool calls), `invoke_workflow` (when the application defines control flow), `invoke_{framework_entrypoint}`, and `plan`. Span names follow `{gen_ai.operation.name} {gen_ai.agent.name}`.
- **Session id**: `gen_ai.conversation.id` is "The unique identifier for a conversation (session, thread), used to store and correlate messages within this conversation." It is conditionally required, only when readily available, and generated fallback ids are discouraged.
- **Tool calls** ([execute-tool.md](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/execute-tool.md)): span `execute_tool {gen_ai.tool.name}`; `gen_ai.tool.name` is required; `gen_ai.tool.call.id` is set when the provider supplies one; `gen_ai.tool.type` is `function`, `extension` or `datastore`; `gen_ai.tool.call.arguments` and `gen_ai.tool.call.result` are **opt-in** and marked possibly sensitive.
- **Content is off by default.** `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions` and `gen_ai.tool.definitions` are opt-in: instrumentations "SHOULD NOT capture them by default". `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT` takes `NO_CONTENT` (default), `SPAN_ONLY`, `EVENT_ONLY` or `SPAN_AND_EVENT`. The spec also describes storing content externally and recording only a reference on the span, through `_ref` attributes such as `gen_ai.output.messages_ref`, and leaves the storage format open. [gen-ai-spans.md](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md)
- These conventions describe a session as a trace of operations. They don't define a session summary. Claude Code's own OTel export is covered in `research/session-recording-tools`.

### Langfuse

- Data model: **observations** are "the individual steps of your application: LLM calls, tool calls, retrieval steps", and they can nest. A **trace** groups the observations for one request. A **session** is an optional group of traces from one interaction, such as a chat thread. `session_id`, `user_id`, `tags` and `metadata` are trace-level and copied to every observation. [Langfuse: Data model](https://langfuse.com/docs/observability/data-model)
- "The sessionId can be any US-ASCII character string less than 200 characters"; longer ids are discarded, not truncated. Sessions can be replayed and scored, by humans in the UI or through the API. [Langfuse: Sessions](https://langfuse.com/docs/observability/features/sessions)
- **Annotation queues** are "a manual evaluation method which is built for domain experts to add scores and comments to traces, observations or sessions". A queue has score configs and optional assigned users, and a reviewer works through it with "Complete + next". Queues can also be used to "Align your LLM-as-a-Judge evaluation with human annotation". [Langfuse: Annotation queues](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues) This is the observability world's version of a human triage step with a queue.

## 3. Personal knowledge patterns

- **Zettelkasten (Sönke Ahrens, *How to Take Smart Notes*).** The book wasn't read directly. These quotes come from a reader's verbatim excerpts ([Rufus Pollock's excerpts](https://rufuspollock.com/post/ahrens-how-to-take-smart-notes)). Make fleeting notes as "reminders…and process them later", "ideally once a day and before you forget what you meant". Literature notes are "very short, be extremely selective, and use your own words" and go into the reference system. Permanent notes come from reviewing both: "Write exactly one note for each idea and write as if you were writing for someone else." Then "Throw away the fleeting notes from step one." Readers also note that Ahrens's terms overlap in places ([zettelkasten.de](https://zettelkasten.de/posts/concepts-sohnke-ahrens-explained/)).
- **Getting Things Done (David Allen).** Five steps: Capture ("Collect what has your attention"), Clarify ("Process what it means": does it need action? if not, it becomes trash, reference or something to hold), Organize ("Put it where it belongs"), Reflect ("Review frequently"), Engage. [GTD: Five steps](https://gettingthingsdone.com/five-steps/)
- **Progressive Summarization (Tiago Forte, 2017-12-27, updated 2023-05-16).** "Layer 0 is the original, full-length source text." Layer 1 is what's first captured, layer 2 bolds "the best parts", layer 3 highlights the "best of the best", and layer 4 adds a summary in the author's own words. Summarizing is done "in small spurts, spread across time", only as much as a note warrants. Earlier layers are kept. [Forte Labs](https://fortelabs.com/blog/progressive-summarization-a-practical-technique-for-designing-discoverable-notes/)
- **Brag document (Julia Evans, 2019-06-28).** Keep a document "that lists everything" for reviews. Some update it "every 2 weeks". She prefers "a single marathon session every 6 months or every year", but notes "updating your brag document as you go can be easier". The template sections are goals, projects (contributions and impact), collaboration and mentorship, design and documentation, company building, what you learned, and outside-of-work accomplishments. [Get your work recognized: write a brag document](https://jvns.ca/blog/brag-documents/)

## 4. Agent-session tools with an intermediate layer

`research/session-capture-tools` and `research/session-recording-tools` already survey these tools. Only the layering is noted here.

- **claude-mem** turns tool activity into typed observations, then writes a session summary at session end. Both are kept in SQLite and Chroma. Its intermediate layer is kept, not disposable (see `research/session-capture-tools`, section 2).
- **Claude Code compaction**: `PostCompact` exposes `compact_summary`, and `PreCompact` stdout can steer it. That summary replaces context inside a session. It isn't a separate record (see `research/session-capture-tools`, section 1).
- **Letta** uses background "dreaming" subagents to update git-backed memory files. That is extraction in the background, with no separate digest layer (see `research/session-capture-tools`, section 2).
- **Claude Code `/insights`** keeps cached per-session analysis data under `~/.claude/usage-data/` (section 1 above). It is the closest built-in match to a per-machine, per-session, machine-made layer.
- **Agent SDK `SDKSessionInfo`** (from `listSessions()` and `getSessionInfo()`) has `sessionId` (UUID), `summary`, `lastModified`, `fileSize`, `customTitle`, `firstPrompt`, `gitBranch` ("at the end of the session"), `cwd`, `tag` and `createdAt`. Here `summary` means a "Display title: custom title, most recent prompt, auto-generated summary, or first prompt", not a structured summary. [Agent SDK TypeScript reference](https://code.claude.com/docs/en/agent-sdk/typescript)

## 5. File-location conventions

### XDG Base Directory spec (version 0.8, 2021-05-08)

[freedesktop.org](https://specifications.freedesktop.org/basedir/latest/)

| Variable | Default | Spec wording |
| --- | --- | --- |
| `XDG_CONFIG_HOME` | `$HOME/.config` | "user-specific configuration files" |
| `XDG_DATA_HOME` | `$HOME/.local/share` | "user-specific data files" |
| `XDG_STATE_HOME` | `$HOME/.local/state` | "state data that should persist between (application) restarts, but that is not important or portable enough to the user that it should be stored in $XDG_DATA_HOME" |
| `XDG_CACHE_HOME` | `$HOME/.cache` | "user-specific non-essential data files" |

State "may contain: actions history (logs, history, recently used files, …)" and "current state of the application that can be reused on a restart (view, layout, open files, undo history, …)".

### How CLI tools store per-machine history

- **less** (man page, less 668): `LESSHISTFILE` defaults on Linux and Unix to `"$XDG_STATE_HOME/lesshst" or "$HOME/.local/state/lesshst" or "$XDG_DATA_HOME/lesshst" or "$HOME/.lesshst"`.
- **Neovim** ([starting.txt](https://github.com/neovim/neovim/blob/master/runtime/doc/starting.txt)): the ShaDa file (shared history data) is at `$XDG_STATE_HOME/nvim/shada/main.shada`, and the log at `$XDG_STATE_HOME/nvim/logs/nvim.log`. Config, data and cache use their own XDG directories.
- **bash** (man page): `HISTFILE` defaults to `~/.bash_history` in the home directory; it doesn't use XDG.
- **Atuin** (shell history in SQLite): the legacy data directory is `$XDG_DATA_HOME/atuin` (`~/.local/share/atuin`), with `history.db` in it. On the `main` branch as of 2026-12-02, new installs default to `~/.atuin/data` (`ATUIN_HOME`, default `~/.atuin`), and the legacy directory is still used when it already exists. History syncs across machines through an encrypted sync server, with `auto_sync = true` by default. [dirs.rs](https://github.com/atuinsh/atuin/blob/main/crates/atuin-common/src/dirs.rs), [settings.rs](https://github.com/atuinsh/atuin/blob/main/crates/atuin-client/src/settings.rs), [config.toml](https://github.com/atuinsh/atuin/blob/main/crates/atuin-client/config.toml)
- **Claude Code** keeps transcripts and history under `~/.claude/`, not XDG (see `research/session-recording-tools`).
- **macOS convention** (Apple File System Programming Guide, archived): `~/Library/Application Support` "Contains all app-specific data and support files"; `~/Library/Caches` "Contains cached data that can be regenerated as needed. Apps should never rely on the existence of cache files." [Apple](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/MacOSXDirectories/MacOSXDirectories.html)

So XDG puts history in state, and cache is for data that can be regenerated. Tools differ in practice: less and Neovim use state; Atuin used data and is moving to its own home directory; bash and Claude Code use dotfiles or folders in the home directory.

## 6. Schema shapes and extraction quality

### Session summary fields seen in sources

No standard schema for a session summary turned up. The fields the sources do define:

| Field idea | Where it appears |
| --- | --- |
| Session id | OTel `gen_ai.conversation.id`; Langfuse `sessionId` (US-ASCII, under 200 chars); Claude `sessionId` (UUID) |
| Time span | `SDKSessionInfo.createdAt`, `lastModified` (ms since epoch); spans carry start and end times |
| Folder | `SDKSessionInfo.cwd`; `--add-dir` folders aren't listed (see `research/session-capture-tools`, section 3) |
| Branch | `SDKSessionInfo.gitBranch` (at session end) |
| Title / label | `SDKSessionInfo.summary`, `customTitle`, `tag`; Langfuse `tags`, `metadata` |
| Agent, tool calls | OTel `gen_ai.agent.name`, `execute_tool` spans with `gen_ai.tool.name`, `gen_ai.tool.call.id` |
| Decisions, outcomes, follow-ups | No standard. claude-mem observation types include `decision`, `bugfix`, `security_alert` (see `research/session-capture-tools`); GTD's clarify step sorts items into next action, project, trash, reference or hold; Evans's template groups by goals, projects and impact, and what you learned |

### How extraction quality is checked

- **Shape.** Claude API structured outputs "guarantee schema-compliant responses through constrained decoding". Three exceptions are stated. A refusal (`stop_reason: "refusal"`) or a `max_tokens` cutoff "might not match your schema". Enum and const values aren't guaranteed to keep their capitalization. Unsupported keywords include numeric and string-length constraints, `oneOf`, `not` and recursive schemas, and `additionalProperties` must be `false`. Limits are 24 optional parameters and 16 union-typed parameters per request. [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) Claude Code's `--json-schema` and the Agent SDK's validation are covered in `research/session-capture-tools`.
- **Content.** The schema guarantee covers form, not whether the content is true. Langfuse names two content checks: LLM-as-a-judge evaluators, and human scores through annotation queues, used together to calibrate the judge (section 2).
- **Privacy.** OTel keeps content capture opt-in and marks tool arguments and results as possibly sensitive (section 2). Redaction limits are covered in `research/session-recording-tools`.

## 7. Established names that might replace "Session digest"

Each of these names is used by a source for something close to the middle layer. None is an exact match.

| Name | Used by | Fit |
| --- | --- | --- |
| Staging (model) | dbt | One-to-one with a source, lightly cleaned, disposable because rebuildable |
| Silver (table) | Databricks medallion | Validated and schema-enforced, built from raw |
| Fleeting note | Ahrens | Disposable capture, processed later, then thrown away |
| Inbox / capture | GTD | Items waiting for the clarify step |
| Session summary | Claude Code docs, claude-mem | Closest everyday term; in the Agent SDK `summary` means a display title, which could cause confusion |
| Observation | claude-mem, Langfuse | Langfuse uses it for a single step, not a whole session |
| Episodic memory | LangChain memory concepts | "recalling past events or actions"; a memory type, not a file layer |
| Per-session analysis data | Claude Code `/insights` | A descriptive phrase, not a named term |
| Work log / journal entry | Evans (notes kept as you go), devlog skills in `research/session-recording-tools` | Usually hand-written and kept |

## 8. Where the three-layer design matches a convention and where it departs

**Matches:**

- **Three layers, raw to curated.** This is the same shape as medallion bronze, silver and gold; dbt sources, staging and marts; and Ahrens's fleeting, literature and permanent notes.
- **Our tools never read the raw source directly.** This follows Claude Code's own guidance that the transcript format "is internal to Claude Code and changes between versions" (cited in `research/session-capture-tools`). It also matches dbt, where only staging models touch a source.
- **The digest is schema-checked.** This matches silver ("Schema enforcement") and constrained-decoding structured outputs.
- **One digest per session, written once.** This is like dbt staging's one-to-one rule (one staging model per source table) and like Langfuse and OTel keying by a session or conversation id.
- **Extraction as a separate step after the session.** This matches LangChain's "in the background" write and the catch-up batch pattern (Airflow catchup, Databricks `AvailableNow`, `/insights` analyzing sessions "it hasn't seen before").
- **Location under `~/.local/state/`.** This matches the XDG wording for state: "actions history (logs, history, …)" that is "not important or portable enough" for data. less and Neovim keep history and logs there. Cache would claim the files can be regenerated, which stops being true once the transcript expires.
- **Triage with User approval before writing curated records.** This matches GTD's clarify step, Ahrens's review of fleeting notes into permanent notes, and Langfuse annotation queues (a human reviews a queue of sessions).
- **Content-light by design.** OTel and Claude Code telemetry keep content opt-in. A digest that holds a summary, not the transcript, is in the same spirit.

**Departs:**

- **The raw layer is not kept.** Medallion keeps bronze "retaining all historical data" for reprocessing, and event sourcing rebuilds state from a kept log. In the design, the transcript is deleted after `cleanupPeriodDays` (30 days by default). After that, the digest can't be regenerated and becomes the only machine-made copy.
- **A middle layer that is disposable but can't be rebuilt.** dbt staging can be thrown away because it is a view over a kept source. In the design, once the raw layer expires, deleting a digest loses its content. In XDG terms, that is the line between state and cache.
- **Never versioned.** Silver tables and dbt models are versioned and managed in the data platform. The design keeps digests per machine and outside git. That matches XDG state ("not ... portable enough") but no data-layer convention.
- **Disposal after processing isn't defined.** Ahrens throws fleeting notes away once processed, and GTD empties capture by clarifying. The design calls digests disposable but doesn't say whether triage deletes them.
- **A summary, not a trace.** OTel and Langfuse model a session as spans or observations for each turn and tool call. The design's digest summarizes the session instead, with no standard for fields such as decisions, outcomes or follow-ups.
- **The name.** No source read calls this layer a "digest". The nearest established names are in section 7.
- **Per machine, with no sync.** Atuin syncs per-machine history across machines by default, and Langfuse and OTel send data to a central backend. The design keeps digests on each machine, so triage can only see the digests on that machine.

## Gaps and caveats

- Ahrens's book wasn't read directly. Its quotes come from a reader's verbatim excerpts, without page numbers.
- The OpenTelemetry GenAI conventions are in Development and may change. The pages read were on the `main` branch of the new repo, not a tagged release.
- Atuin's move to `~/.atuin` was read on its `main` branch; whether a release ships it wasn't checked.
- The format of `/insights` cached per-session data isn't documented and wasn't inspected.
- The bash man page read was the copy shipped with macOS (bash 3.2); `HISTFILE`'s default is the same in current GNU bash, but the current GNU manual page returned HTTP 429 and wasn't read.
- The Atuin docs site (`docs.atuin.sh`) returned 404 for its configuration page; defaults were read from source instead.
- No tool was installed or run for this research.
