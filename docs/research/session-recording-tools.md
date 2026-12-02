# What existing skills or tools record agent sessions?

Researched 2026-12-01 against primary sources: Claude Code docs (code.claude.com), the source repos of each skill, and the skills.sh registry via `npx skills find`. This file gathers the options for the ticket "Keep, adapt, or drop the Memcrate flow, and what record of work lives in career-suitcase?". It makes no recommendation.

Terms follow `GLOSSARY.md`: a **Secret** is a credential, and **Sensitive material** covers job search details, Employer material, finances, and personal details.

## Summary

Three kinds of thing turned up:

1. **Raw recorders.** These capture everything automatically: Claude Code transcripts, prompt history, and OpenTelemetry export.
2. **Summarisers.** These write a short record on request: `/export`, handoff skills, session-log skills, devlog skills, `receipts`, and `/insights`.
3. **Readers and indexers.** These search the raw transcripts after the fact: `cass`, daymade's history readers, `retro`, and openclaw's `agent-transcript`.

No surveyed option produces public-safe output by default. A raw record can hold Secrets and Sensitive material. A summary is only as safe as its redaction and a human review.

| Option | Records | Where | Kept for | Public-safe? |
| --- | --- | --- | --- | --- |
| Claude Code transcripts | Every message, tool call and tool result, plus system prompt, tool definitions, request params | `~/.claude/projects/<project>/<session>.jsonl` (plus `subagents/`, `tool-results/`) | `cleanupPeriodDays`, default 30 days | No. Plaintext; holds anything a tool touched |
| `history.jsonl` | Typed prompts with timestamp and project path | `~/.claude/history.jsonl` | Until deleted | No |
| `file-history/` | Pre-edit file snapshots (checkpoints) | `~/.claude/file-history/<session>/` | `cleanupPeriodDays` | No |
| `/export` | Current conversation as plain text | A file you name, or the clipboard | Until deleted | No, unless reviewed and redacted |
| `/insights` | HTML report analysing recent sessions | `~/.claude/usage-data/report.html` (+ timestamped copies) | `cleanupPeriodDays` | Probably not: it describes your projects and friction points |
| `/feedback`, `/bug`, `/share`, survey "Yes" | Transcript sent to Anthropic | Anthropic (Google Cloud Storage) | 5 years (feedback); up to 6 months (survey) | No. Leaves the machine |
| Hooks (`SessionEnd`, `Stop`, `PreCompact`, ...) | Whatever your script copies; hooks get `transcript_path` | Wherever your script writes | Your script decides | It depends on your script |
| OpenTelemetry export | Metrics; events; prompts, tool details and raw API bodies only if you opt in | Your own collector | Your backend decides | Metrics yes; content no |
| `autoUploadSessions` / Remote Control / cloud sessions | Session mirrored to claude.ai, or run there | Anthropic servers | Account retention policy | No |
| Matt Pocock `handoff` / `claude-handoff` | Redacted summary for the next agent | OS temp dir | Until OS clears it | Closer: asks for redaction |
| Matt Pocock `retro` | Nothing; it reads session logs | n/a | n/a | n/a |
| Matt Pocock `teach` learning records | What the learner has learned | `./learning-records/NNNN-*.md` in the workspace | In git | Yes, if written carefully |
| `zhaono1/agent-playbook@session-logger` | Bounded, redacted summary (counts, last prompt, up to 12 commands/files) | `~/.agent-playbook/sessions/<project-id>/` | No stated limit | It tries to be; redaction is "risk reduction" |
| `michalparkola/tapestry-skills@session-log` | Summary bullets appended to a weekly log | `YYYY-wWW Agent Log.md` | Until deleted | It depends on content; no redaction step |
| `devlog` skills (bgalush, maoruibin) | ADR / plan / research / gap records, or categorised dev notes | `devlog/` or `.devlog/` in repo, or a global dir | In git | Yes, if written carefully |
| `anthropics/claude-plugins-official@receipts` | Usage and impact report mined from transcripts | `~/claude-code-receipts-<dates>.md` and `.html` | Until deleted | Aggregate; check before sharing |
| `cass` (coding agent session search) | Search index over local history of 23 agents | Local index | Until deleted | No (indexes raw transcripts) |
| daymade history readers | Nothing new; reads and exports transcripts | n/a | n/a | No (output quotes raw transcripts) |
| openclaw `agent-transcript` | Trimmed, redacted transcript for a PR or issue | Inserted into a GitHub PR or issue on request | Lives with the PR | Only after manual trim and review |

## 1. Claude Code built-ins

### Session transcripts

- Path and contents: `projects/<project>/<session>.jsonl` holds the "Conversation transcript: messages, tool calls, and tool results, plus the system prompt, tool definitions, and parameters of the requests Claude Code sent the model". Subagent transcripts sit in `projects/<project>/<session>/subagents/`, and large tool outputs in `.../tool-results/`. [Claude Code: .claude directory, Cleaned up automatically](https://code.claude.com/docs/en/claude-directory#cleaned-up-automatically)
- Format: one JSONL file per session, named by session UUID, under a folder named after the working directory path. Local check, from file names only (no contents read): the project folder holds `<uuid>.jsonl` files, `<uuid>/` subfolders, and `memory/`. `~/.claude/projects` is mode `0700`.
- Retention: deleted once older than `cleanupPeriodDays`. "The default is 30 days and the minimum is 1; setting `0` fails with a validation error." [same page](https://code.claude.com/docs/en/claude-directory#cleaned-up-automatically) The settings schema calls it the "Number of days to retain chat transcripts before automatic cleanup (default: 30) ... use --no-session-persistence to disable transcript writes entirely. Cleanup deletes data only on this computer, not anything stored by Anthropic." (Claude Code settings JSON schema, `cleanupPeriodDays`)
- Exceptions: transcripts of sessions last continued in Claude Desktop or Cowork are kept "at any age" unless `desktopSessionCleanupPeriodDays` is set. With `--bare`, the sweep doesn't run. [same page](https://code.claude.com/docs/en/claude-directory#cleaned-up-automatically)
- To turn writes off: set `CLAUDE_CODE_SKIP_PROMPT_HISTORY` "to skip writing transcripts and prompt history in any mode", or use `--no-session-persistence` with `-p`. [Plaintext storage](https://code.claude.com/docs/en/claude-directory#plaintext-storage)
- Public-safety: "These files are plaintext. Anything that passes through a tool is written to a transcript on disk: file contents, command output, pasted text." Also, "If a tool reads a `.env` file or a command prints a credential, that value is written to `projects/<project>/<session>.jsonl`." [Application data](https://code.claude.com/docs/en/claude-directory#application-data), [Plaintext storage](https://code.claude.com/docs/en/claude-directory#plaintext-storage) So a transcript can hold Secrets and Sensitive material.
- Clearing: `claude purge <path>` deletes one project's transcripts, auto memory, per-session tasks, debug and file-history entries, and matching `history.jsonl` lines. [Clear local data](https://code.claude.com/docs/en/claude-directory#clear-local-data)

### Other local session data

- `history.jsonl`: "Prompts you've typed, with timestamp and project path." It is not swept by age (except under the HIPAA configuration). [Kept until you delete them](https://code.claude.com/docs/en/claude-directory#kept-until-you-delete-them)
- `file-history/<session>/`: pre-edit snapshots for checkpoint restore, swept with `cleanupPeriodDays`. Other swept data: `plans/`, `debug/`, `paste-cache/`, `tasks/`. [Cleaned up automatically](https://code.claude.com/docs/en/claude-directory#cleaned-up-automatically)
- `stats-cache.json`: aggregated token and cost counts for `/usage`, kept until deleted. [same page](https://code.claude.com/docs/en/claude-directory#kept-until-you-delete-them)

### Export and review commands

- `/export [filename]`: "Export the current conversation as plain text. With a filename, writes directly to that file ... Without, opens a dialog to copy to clipboard or save to a file." [Commands](https://code.claude.com/docs/en/commands)
- `/copy [N]`: copies an assistant response; `w` writes the selection to a file. [Commands](https://code.claude.com/docs/en/commands)
- `/insights`: analyses up to 200 recent sessions and "writes the latest report to `~/.claude/usage-data/report.html` and saves a timestamped copy of each run". The reports are deleted on the `cleanupPeriodDays` schedule. The analysis runs on the model and costs tokens. [Costs: Analyze your usage patterns](https://code.claude.com/docs/en/costs#analyze-your-usage-patterns)
- `/resume`, `/rewind`, `/branch`: these use the stored transcripts but don't create a new record. [Commands](https://code.claude.com/docs/en/commands)

### Sending sessions to Anthropic

- `/feedback`, `/bug`, `/share`: "a copy of your conversation history including code is sent to Anthropic." The retention is "Transcripts shared via `/feedback`, or via `/bug` and `/share` ... are retained for 5 years." On third-party providers they write a local archive to `~/.claude/feedback-bundles/` instead. [Data usage](https://code.claude.com/docs/en/data-usage#feedback-using-the-%2Ffeedback-command)
- Session survey follow-up: "Yes" "uploads your conversation transcript, any subagent transcripts, and the raw session log file". Known API key patterns are redacted, but other content is uploaded as-is. It is "retained for up to 6 months". [Data usage: Session quality surveys](https://code.claude.com/docs/en/data-usage#session-quality-surveys)
- `autoUploadSessions`: "Mirror local sessions to claude.ai as view-only (no remote control)". (Claude Code settings JSON schema) The full doc entry was not in the page sections read.
- Remote Control: "while connected, the session transcript is also stored on Anthropic servers to sync the conversation across devices". In cloud sessions, "Anthropic stores the session transcript so you can return to the session later." [Data usage: Data access](https://code.claude.com/docs/en/data-usage#data-access)
- Anthropic-side retention for consumer plans is 30 days, or 5 years if you allow data use for model improvement. Commercial plans get 30 days, with zero data retention available. [Data usage: Data retention](https://code.claude.com/docs/en/data-usage#data-retention)

### Hooks

- Every hook gets `session_id` and `transcript_path` ("Path to conversation JSON"). The transcript "is written asynchronously and may lag the in-memory conversation". For the final text of a turn, use `last_assistant_message` on `Stop` and `SubagentStop`. [Hooks: Common input fields](https://code.claude.com/docs/en/hooks#common-input-fields)
- Relevant events include `SessionEnd` ("When a session terminates"; matcher reasons `clear`, `resume`, `logout`, `prompt_input_exit`, `other`), `Stop`, `PreCompact`, `UserPromptSubmit`, and `PostToolUse`. `SessionEnd` hooks "share a 1.5-second budget". [Hooks: Hook events](https://code.claude.com/docs/en/hooks#hook-events)
- So a hook can copy, summarise or redact the transcript at session end. It records whatever the script chooses, wherever the script writes. Claude Code ships no such hook itself. Third-party examples are `session-logger` (below) and Langfuse's plugin (named in Matt Pocock's `software-factory` notes; not verified here).

### OpenTelemetry

- Turn it on with `CLAUDE_CODE_ENABLE_TELEMETRY=1` plus `OTEL_*` exporters. Data goes to the collector you configure. "Claude Code ignores the OpenTelemetry exporter variables in a repository's `.claude/settings.json` and `.claude/settings.local.json`". [Monitoring](https://code.claude.com/docs/en/monitoring-usage)
- Metrics cover sessions, lines of code, commits, PRs, cost, tokens, and active time. Events cover `user_prompt`, `assistant_response`, `tool_result`, and `api_request`, among others.
- Content is redacted by default. Each opt-in adds more: `OTEL_LOG_USER_PROMPTS`, `OTEL_LOG_ASSISTANT_RESPONSES`, `OTEL_LOG_TOOL_DETAILS`, `OTEL_LOG_TOOL_CONTENT` (traces, beta), and `OTEL_LOG_RAW_API_BODIES` ("Bodies can include the entire conversation history"; `file:<dir>` writes them untruncated to disk). [Monitoring](https://code.claude.com/docs/en/monitoring-usage)
- `user.email` is "Always included when available", so even metrics-only export carries an identity field.

### Separate from transcripts: Anthropic's own telemetry

- Usage metrics sent to Anthropic "never include your code, prompts, or file paths". Error reports redact secrets, paths and emails. Opt out with `DISABLE_TELEMETRY=1` and `DISABLE_ERROR_REPORTING=1`. [Data usage: Telemetry services](https://code.claude.com/docs/en/data-usage#telemetry-services)

## 2. Matt Pocock's skills (upstream `mattpocock/skills`)

Checked at commit `fe3b143` (2026-11-30), the same commit as `skills-lock.json`. A grep of the whole repo found **no skill that logs requests and responses or records sessions**. The closest are:

- `handoff` (productivity): "Write a handoff document summarising the current conversation ... Save to the temporary directory of the user's OS ... not the current workspace." It also says to "Redact any sensitive information". [skills/productivity/handoff/SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md). This repo vendors it at `.agents/skills/handoff/`.
- `claude-handoff` (in-progress): the same summary, then it launches `claude --bg` seeded with it. [skills/in-progress/claude-handoff/SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/in-progress/claude-handoff/SKILL.md)
- `retro`: reads "the primary sources for the session ... This may mean searching through session logs on this machine." It proposes environment fixes. Its docs say "`retro` is not a memory system. It does not store what happened." [skills/engineering/retro/SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md), [docs/engineering/retro.md](https://github.com/mattpocock/skills/blob/main/docs/engineering/retro.md)
- `teach`: keeps durable records in the teaching workspace: `MISSION.md`, `learning-records/0001-*.md` (written like ADRs: "what was learned ... and why it matters"), and `NOTES.md`. It records learning, not sessions. [skills/productivity/teach/SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/teach/SKILL.md)
- `software-factory/OBSERVABILITY-PLATFORMS.md` (in-progress): a survey dated 2026-10, not a recorder. It names five ways to capture agent runs: harness OTel, platform push, SDK wrapper, a hook plugin ("a Claude Code hook reads the session transcript at each Stop and ships it, as in Langfuse's Claude Code plugin"), and a gateway ("a proxy ... that logs every request and response", for example LiteLLM). This is likely the "logs requests and responses" lead. [skills/in-progress/software-factory/OBSERVABILITY-PLATFORMS.md](https://github.com/mattpocock/skills/blob/main/skills/in-progress/software-factory/OBSERVABILITY-PLATFORMS.md)

## 3. Skills from the registry (`npx skills find`)

Searched "session log", "transcript", "conversation history", "session recording", "devlog", and "claude code history". Most hits for "transcript" and "session recording" were about YouTube or podcasts, or about web-analytics session replay. Those are not relevant. The relevant ones, read from source:

- **`zhaono1/agent-playbook@session-logger`** (757 installs). It runs on user request or from a `SessionEnd` hook (`agent-playbook session-log`). It "reads the host-provided JSONL transcript and stores only bounded, redacted details": message counts, the last user prompt (truncated), up to 12 commands and file references, up to 8 questions, and a hashed session reference. The default location is `~/.agent-playbook/sessions/<project-id>/YYYY-MM-DD-<topic>.md`, with owner-only permissions. Writing inside a repo is opt-in. It says: "Treat redaction as risk reduction, not a guarantee". No retention limit is stated. [skills/session-logger/SKILL.md](https://github.com/zhaono1/agent-playbook/blob/main/skills/session-logger/SKILL.md)
- **`michalparkola/tapestry-skills@session-log`** (179 installs). It summarises the current conversation and appends bullets to `YYYY-wWW Agent Log.md`, newest day first, with `CHUNK:` markers for reusable outputs. It has no redaction step. [session-log/SKILL.md](https://github.com/michalparkola/tapestry-skills/blob/main/session-log/SKILL.md)
- **`anthropics/claude-plugins-official@receipts`** (3.4K installs). This is an official plugin. It mines `~/.claude/projects/**/*.jsonl` with a local Node script (no API calls) and cross-checks local `git log`. It writes `~/claude-code-receipts-<since>-to-<until>.md` and `.html`. The output is aggregate (projects, activity, commits), for "justifying Claude Code usage/spend to a manager, self-review". [plugins/receipts/skills/receipts/SKILL.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/receipts/skills/receipts/SKILL.md)
- **`dicklesworthstone/coding_agent_session_search@cass`** (3.5K installs). A CLI and TUI that indexes and searches local history from 23 agents (Claude Code, Codex, Gemini, Cursor, Aider, and more). It reads raw transcripts and records nothing new except its index. [SKILL.md](https://github.com/dicklesworthstone/coding_agent_session_search/blob/main/SKILL.md)
- **`daymade/claude-code-skills`**: `local-conversation-history` (a router) and `read-claude-code-history` (reads, searches and exports Claude Code, Kimi and Antigravity history, and recovers files from file-history). These are readers only; their output quotes raw transcripts. The registry's `claude-code-history-files-finder` was not found at the repo's HEAD. [read-claude-code-history/SKILL.md](https://github.com/daymade/claude-code-skills/blob/main/daymade-claude-code/read-claude-code-history/SKILL.md)
- **`openclaw/openclaw`**: the registry lists `session-logs` (3.5K installs), but no skill by that name was found at HEAD. The repo's `agent-transcript` skill reads local Codex, Claude, Pi and OpenClaw logs and renders a transcript. The model must trim it (dropping system prompts, reasoning, raw tool output, paths and credentials) before inserting it into a PR or issue, and only when the user asks. It says "helper redaction is not sufficient disclosure review." [.agents/skills/agent-transcript/SKILL.md](https://github.com/openclaw/openclaw/blob/main/.agents/skills/agent-transcript/SKILL.md)
- **`devlog` skills**:
  - `bgalush/devlog` keeps `devlog/{adr,plan,dig,gap}/NNN-title.md` in the repo. [skills/devlog/SKILL.md](https://github.com/bgalush/devlog/blob/main/skills/devlog/SKILL.md)
  - `maoruibin/devlog` writes categorised notes (incident, feat, design, ops, bug, learn), to a global dir by default or to `./.devlog/` with `--here`. [SKILL.md](https://github.com/maoruibin/devlog/blob/main/SKILL.md)

  These are hand-written records, not session capture.

## Gaps and caveats

- The **Memcrate flow** (`/load`, `/save`, `/pin`, Context pages, Session logs) was not inspected. It lives outside this repo, and the follow-up ticket owns it.
- The full doc entries for `autoUploadSessions` and the `SessionEnd` input schema were not in the page sections read. `autoUploadSessions` is cited from the settings JSON schema that ships with Claude Code.
- Registry install counts are from skills.sh on the research date and will drift.
- Third-party skills were read as written. Their scripts were not run or audited.
