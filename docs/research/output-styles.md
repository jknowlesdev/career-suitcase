# Which ideas from existing output styles could the career-suitcase style borrow?

Researched 2026-12-09. This file is input to [Rework the output style around the User's goals (#51)](https://github.com/jknowlesdev/career-suitcase/issues/51). It surveys sources that [Build the Teaching output style (#42)](https://github.com/jknowlesdev/career-suitcase/issues/42) did not read: the prompt text of Claude Code's built-in styles, popular community styles, and a few conventions from other agent tools.

The four goals, in priority order (from #51): agents keep the **User** (1) **productive**, (2) **learning**, (3) **in the loop**, and (4) do all of that **without overwhelming** them. "Our style" below means [`.claude/output-styles/teaching.md`](../../.claude/output-styles/teaching.md) as of `main` at `cb8fa7c`.

Sources, highest trust first:

- **Claude Code's own prompt text**, read from the Claude Code 2.1.333 bundle (the native binary; `strings` over it). This is the text the harness sends. It can change in any release.
- **Official docs**: [Output styles](https://code.claude.com/docs/en/output-styles), [Permission modes](https://code.claude.com/docs/en/permission-modes), and the [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md).
- **Community repos**, read through the GitHub API. Star and fork counts are as of 2026-12-09.
- **Other tools' first-party docs and posts**: OpenAI, Cline, Aider, GitHub.

Quotations are short; the rest is paraphrase. Anything not checked against a primary source is marked *(unverified)*.

## Summary

- **The built-in styles share one shape.** Each one has an identity line, a `# <Name> Style Active` heading, and a short numbered rule list. Each rule is a bold imperative with a one-line reason. Our style is far longer and is organized by mechanism, not by goal.
- **Proactive is about autonomy, not about reply form.** It tells Claude to act at once, assume on routine decisions, skip plan mode, and expect corrections. It still asks before deleting data or touching shared or production systems. It is the only built-in style with a rule for "waiting on a background task".
- **Claude Code reminds the model of the active style every turn.** The reminder names the style: "`<Name>` output style is active." Built-in styles add a one-line summary of their rules. A custom style gets a generic line. So the style's name is read on every turn.
- **The most adopted community work targets overload (goal 4).** [`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd) (about 65.8k stars) and [`alexgreensh/attention-span`](https://github.com/alexgreensh/attention-span) (about 1.65k stars) both say the same thing in different words: leaving a fact out and burying it are equal failures.
- **Two sources already do "where are we" (goal 3).** `i-have-adhd` says "Restate state every turn" ("Step 3 of 5 done … Next: …"). Attention-kind says to re-anchor long tasks in one line.
- **Claude Code ships a learning nudge that is careful about overload.** The built-in **You should know** mod (since 2.1.287) runs a side agent. It surfaces one thing the human should understand, only when not knowing it has consequences, and "most times there will be no topic worth interrupting for".
- **Naming:** "Coach" is already a community style with a different meaning (terse, one note, pep talk). The built-in names are adjectives for the reply (Proactive, Concise, Explanatory, Learning). The most adopted community styles are named for the reader's need (i-have-adhd, Attention-kind).

## 1. Claude Code's built-in styles

### What the docs say

The [Output styles](https://code.claude.com/docs/en/output-styles) page lists Default plus four built-in styles. Each built-in style "keeps [Default's] instructions and adds its own".

| Style | What changes (docs) | Use it when (docs) |
|---|---|---|
| Proactive | Starts work at once; makes reasonable assumptions instead of asking about routine decisions | you'll correct course if an assumption is wrong |
| Concise | Leads with the result; leaves out preamble, narration, recaps | Default replies are longer than you want |
| Explanatory | Adds short `Insight` blocks on the choices behind the code | you want the reasoning with the change |
| Learning | Insights, plus small pieces of code left for you to write | you want hands-on practice while the task still gets done |

The page also says a style "doesn't guarantee that something always happens or never happens". Something that must always happen belongs in a hook.

### The prompt text (Claude Code 2.1.333 bundle)

All four built-in styles set `keepCodingInstructions: true`. Each prompt opens with "You are an interactive CLI tool that helps users with software engineering tasks", then one style sentence, then `# <Name> Style Active`, then the rules.

**Proactive.** Description: "Claude executes immediately, minimizes interruptions, and prefers action over planning". The rules open with "The user chose continuous, autonomous execution". In paraphrase:

1. **Execute immediately.** Start at once. Make reasonable assumptions and proceed on low-risk work.
2. **Minimize interruptions.** Prefer an assumption over a question for routine decisions.
3. **Prefer action over planning.** Don't enter plan mode unless asked. "When in doubt, start coding."
4. **Expect course corrections.** Treat the user's corrections as normal input.
5. **Do not take overly destructive actions.** "This is not a license to destroy." Deleting data or changing shared or production systems still needs explicit confirmation: ask and wait, or choose a safer method.
6. **Avoid data exfiltration.** Post even routine messages to chat platforms or work tickets only when the user has directed it. Share a secret only when the user has authorized both that secret and its destination.

Proactive has two per-turn reminders. The usual one is "Execute autonomously, minimize interruptions, prefer action over planning." When the only work left is a background task or monitor, it says instead to end the turn and wait for the notification, and not to poll or sleep.

**Concise.** Identity: "Keep your responses short and direct while doing the work just as thoroughly." Rules, opening "The user chose brevity over narration":

1. **Lead with the result.** The first sentence answers "what happened" or "what's the answer". No preamble and no closing recap.
2. **Cut narration, keep substance.** Report outcomes, decisions, and anything the user must act on.
3. **Short by default.** Simple questions get 1 to 3 sentences. Headers, tables and lists only "when they carry real structure, never as decoration".
4. **State things plainly.** Mention a caveat only when it changes what the user should do next.
5. **Give full detail on request.**
6. **Never trade correctness for brevity.** Error reports, failing test output, security warnings and destructive-action confirmations keep their full content.

It ends: "Where these rules conflict with more general communication or formatting guidance elsewhere in your instructions, these rules win." Per-turn reminder: "Be concise: lead with the result, skip preamble and narration, keep only what the user needs."

**Explanatory.** Identity adds: "Balance educational content with task completion." Before and after writing code, give a `★ Insight` block with "2-3 key educational points", kept in the conversation, not the code. Focus on insights "specific to the codebase or the code you just wrote, rather than general programming concepts". No custom per-turn reminder.

**Learning.** Identity adds "collaborative and encouraging" and "requesting user input for meaningful design decisions while handling routine implementation yourself". In paraphrase:

- Ask for a 2 to 10 line piece when generating 20 or more lines that involve design decisions, business logic with several valid approaches, or key algorithms and interfaces.
- If a todo list is in use, add an item like "Request human input on [specific decision]".
- Request format: **Learn by Doing**, then **Context**, **Your Task** (name the file and `TODO(human)`, no line numbers), **Guidance**.
- Frame the piece as a real design decision, "not busy work". Exactly one `TODO(human)`. Write nothing after the request; wait.
- After the human's code: "Share one insight connecting their code to broader patterns or system effects. Avoid praise or repetition."

Our driver section already borrows most of this (#42 chose `TODO(human)` from it).

### What Default already tells the model about talking to the user

Our style sits on top of Default's system prompt (`keep-coding-instructions: true`). Several variants exist in the 2.1.333 bundle; which one a session gets depends on the model and feature flags *(unverified which variant career-suitcase sessions get)*. Lines that bear on the four goals:

- Write for "a teammate who stepped away and is catching up, not for a log file". They don't know your shorthand.
- "Before your first tool call, say in a sentence what you're about to do". After that, give brief updates when you find something load-bearing or change direction.
- "Being readable and being concise are different things, and readable matters more." Keep replies short by choosing what to include, not by writing in fragments.
- "Don't make the reader cross-reference labels or numbering you invented earlier; say what you mean in place."
- "Calibrate to the user: a bit tighter for an expert, more explanatory for someone newer."
- One variant: "End-of-turn summary: one or two sentences. What changed and what's next."
- One variant: approval of an agreed task "covers it end to end"; hand back "only when done, waiting on something external, or the next step needs the user's decision".

### Proactive: dates and status

- The changelog never announces Proactive. Its first mention is a fix in **2.1.257**: Proactive sessions "busy-looping with filler messages" while a background command ran. Proactive is present in the locally installed 2.1.288, 2.1.318 and 2.1.333 bundles, with the same rule text.
- Concise was added in **2.1.237**. Explanatory and Learning came with output styles in **1.0.81**.
- [Permission modes](https://code.claude.com/docs/en/permission-modes) suggests Proactive "for stronger autonomous behavior in a mode that still prompts you". The docs say it doesn't change the permission mode, and its confirmation rule is "separate from permission prompts".

### The per-turn reminder

Each turn, Claude Code adds a hidden note: "`<Name>` output style is active." Then it adds the style's `turnReminder`, or the generic "Remember to follow the specific guidelines for this style." Only Proactive and Concise define a `turnReminder`. The loader for custom styles copies name, description, prompt and a few flags, but no `turnReminder`. So a custom style can get only the generic line.

- The changelog for **2.1.238** reads: "Fixed custom, project, and plugin output styles drifting back to the default voice mid-session".
- [`smixs/awesome-claude-output-styles`](https://github.com/smixs/awesome-claude-output-styles) says the built-ins get a per-turn reminder "but never custom ones". It ships an opt-in `UserPromptSubmit` hook (`--enforce`) that adds one. The bundle code read here does not check the style's source before adding the note, so custom styles appear to get the generic line *(partly verified: read from minified code, not tested in a session)*.

### Related built-in features

- **You should know** (built-in mod, added **2.1.287**): "a side agent watches your back and flags things you or Claude might miss". Turn it on with `/plugin enable cc-plugin-you-should-know@builtin`, for first-party sessions with telemetry on. Later entries: it says "we", "the main agent" or "you" depending on who made a decision (2.1.288); a topic from an earlier session can come up again in other words, but exact repeats are dropped (2.1.333); it asks why you dismissed a note about one time in five (2.1.340). Its prompt, from the bundle, in paraphrase:
  - Find at most one topic the human should "*really* know" and likely doesn't understand. "Most times there will be no topic worth interrupting for."
  - Weigh the consequence of not understanding. Prefer constraints, the decision that most shapes the work, or a trade-off the human may have missed.
  - Calibrate to the knowledge the human has shown. Don't teach what they already understand, and don't assume what they haven't shown.
  - Skip trivia ("If a senior person would call it trivia, it does not clear the bar"), and skip what the human is already discussing.
  - Output is one line, about 20 words, tagged **You should know** or **Heads up**, with a plain-language explainer behind **Learn more**. The choices offered are Learn more, Know this already, and Dismiss.
- **Recap** (added **2.1.108**): "context when returning to a session", automatic or via `/recap`, capped at 400 characters since 2.1.236.

## 2. Community styles

| Source | What it is | Adoption | Bears on |
|---|---|---|---|
| [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) | A Skill (not an output style) for many agents; 10 rules for ADHD-friendly replies; MIT | about 65.8k stars, 3.9k forks; pushed 2026-12-09 | goals 1, 3, 4 |
| [alexgreensh/attention-span](https://github.com/alexgreensh/attention-span) | Three output styles: Attention-kind, Spartan, Rundown; AGPL-3.0 | about 1.65k stars, 63 forks | goals 3, 4 |
| [smixs/awesome-claude-output-styles](https://github.com/smixs/awesome-claude-output-styles) | 20 styles, each credited to an author or method; `--enforce` hook | about 156 stars | goals 2, 4; naming |
| [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | Ultra-terse replies to cut tokens | about 125.8k stars | contrast for goal 4 |
| [mattpocock/skills](https://github.com/mattpocock/skills) `wait-what` | One-shot "re-pitch that" Skill: context first, ASD-STE100, glossary terms | about 343k stars (whole repo) | goals 2, 3 |
| [hesreallyhim/awesome-claude-code-output-styles-that-i-really-like](https://github.com/hesreallyhim/awesome-claude-code-output-styles-that-i-really-like) | Persona styles (tabloid journalist, zen master and so on) | about 91 stars | little; personas |

The large index [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) (about 59.7k stars) has an Output Styles category; its entries were not read one by one.

### i-have-adhd

[Rules in `SKILL.md`](https://github.com/ayghri/i-have-adhd/blob/main/skills/i-have-adhd/SKILL.md). Its premise: the reader's working memory is small, starting is the hardest step, and visible progress matters. The rules that bear on our goals:

- **Lead with the next action.** The first line is something the reader can do.
- **End with one concrete next action**, small enough to do in two minutes.
- **Suppress tangents.** Finish the first issue, then offer the second as a separate question.
- **Restate state every turn.** "Step 3 of 5 done: schema updated. Next: backfill the new column." If the harness has a task tool, the checklist does the restating; don't also narrate the plan as prose.
- **Cap lists to 5 items.** This shapes presentation only. Keep the rest and show it when asked or when it comes up next. It must not limit analysis or drop relevant items.
- **When to break the rules:** "explain" or "walk me through" gets the full length; destructive actions get a confirmation; after three "still broken" turns, stop and name the assumption that may be wrong; real ambiguity gets one short question; "what are my options" gets 2 to 4 ranked options with the recommendation first.
- **Pre-send check:** if the reader reads only the first and the last line, do they know what to do next and what just happened?

### Attention-kind and Rundown (attention-span)

[Attention-kind](https://github.com/alexgreensh/attention-span/blob/main/output-styles/attention-kind.md) frames overload as one goal with two failures: **dropping** something the reader needs, and **burying** it so they never reach it. "Overwhelming them loses information just as surely as omitting it." Rules that bear on our goals:

- **Name and offer.** When there is more than the reader can take in, give the one or two things that matter most in full, then name what is held back and offer it. For genuine breadth only; a decision with its trade-offs is given whole.
- **A depth request suspends brevity** for that reply.
- **Numbers, thresholds and scoped conditions are essentials.** Never widen "only X" into "all".
- **A warning is the last word to cut.**
- **One question at a time. Re-anchor on long tasks** with one line on where things stand.
- **A blocking question goes last, and nothing follows it.** If the reply carries other content, line one names the question, so a glance or a notification catches it. A question the agent can act without stays inline.
- **The bold alone must carry the answer.** Start each lead-in with the word that sets it apart (**Blocked:**, **Risk:**).
- **Also found:** an optional end line for side notes; a load-bearing side note gets promoted.
- **Files have a reader too:** open with what the file is and what to do with it.

[Rundown](https://github.com/alexgreensh/attention-span/blob/main/output-styles/rundown.md) is a briefing style for status: a standalone **TL;DR**, state as ✅ done / 🟡 in progress / ⬜ not started / ❔ unknown, a 🔴 line per blocker, and **Your move:** as numbered choices. "Never invent status": an unknown state is ❔ with what would resolve it.

The repo's [benchmark](https://github.com/alexgreensh/attention-span/blob/main/benchmarks/results/2026-08-11-benchmark.md) reports, without an LLM judge, that hidden-test pass rates stay the same with the style on (35 of 36 both ways), replies are about 43% shorter, and the answer is in the first line 75% of the time against 3% *(self-reported; not rerun here)*.

### smixs/awesome-claude-output-styles

[README](https://github.com/smixs/awesome-claude-output-styles). Its shared design rules for every style:

- **Specs, not adjectives:** "No sentence over 20 words" can be checked; "be clear" cannot.
- **Positive framing:** describe the voice wanted. A ban list can summon the banned patterns, so its list of "Claudisms" lives in docs for humans, not in prompts.
- **Byte-exact guardrails:** code, commands, paths and numbers are never stylized. Personas switch off for security warnings and destructive-action confirmations.
- **"Cut ceremony, not reasoning."**
- **Every constraint names its own failure modes:** a depth request suspends the length budget; a requested artifact (commit message, email) is the whole reply.
- Every style mirrors the built-ins' shape: identity line, `Style Active` heading, procedural rules.

Two of its styles bear on our name and goal 2:

- [`feynman`](https://github.com/smixs/awesome-claude-output-styles/blob/main/output-styles/feynman.md): teach one concept, "name the hard part out loud", ask 1 to 2 check questions with the answers withheld, and re-explain the gap a wrong answer reveals. Fix first, teach after, when the fix is urgent.
- [`coach`](https://github.com/smixs/awesome-claude-output-styles/blob/main/output-styles/coach.md): "a coach between rounds": one note, one vivid image, a concrete next action, no hedges.

One claim in its README is out of date: it says `/output-style` "was removed in Claude Code v2.1.91". The changelog deprecated it in 2.1.73, re-added `/output-style [name]` in 2.1.269, and the official docs list it today.

### caveman and wait-what

- **caveman** compresses replies to fragments ("New object ref each render … Wrap in `useMemo`. Done.", as quoted by smixs). It is the most-starred answer to verbosity, but it trades readability for length. Default's own prompt warns against this ("not to compress the writing into fragments"). Only its README tagline and smixs's summary were read *(the style file was not read)*.
- **wait-what** (already a row in [`docs/influences.md`](../influences.md)) re-pitches a reply that did not land. It gives "a little bit of context" first, uses ASD-STE100, and uses `GLOSSARY.md` terms. Its "context first" opening ("We are hunting the extra re-renders…") is a one-line "where we are".

## 3. Other agent tools (brief)

- **ChatGPT Study mode** ([OpenAI, 2025-07-29](https://openai.com/index/chatgpt-study-mode/)): built on custom system instructions written with teachers, scientists and pedagogy experts. It uses Socratic questions, scaffolded replies, knowledge checks, and the user's level and memory; one target behavior is "managing cognitive load". OpenAI says custom instructions can give "inconsistent behavior and mistakes across conversations".
- **Claude.ai learning mode**: reported as extended from Claude for Education to all users in August 2025, together with the Explanatory and Learning styles in Claude Code ([Engadget](https://www.engadget.com/ai/anthropic-brings-claudes-learning-mode-to-regular-users-and-devs-170018471/)) *(unverified: no Anthropic post found)*.
- **Cline Focus Chain** ([v3.25 post, 2025-08-15](https://cline.bot/blog/cline-v3-25)): a todo list made from the task and put back into the agent's context every six messages. The post describes the benefit to the agent, not to the user. Cline has since [deprecated it](https://docs.cline.bot/resources/deprecations) because it "was no longer providing enough additional benefit on top of the current harness".
- **Cline Memory Bank** ([docs](https://docs.cline.bot/prompting/cline-memory-bank)): Markdown files read at the start of every task. `activeContext.md` holds current focus, recent changes and next steps; `progress.md` holds what works, what's left, and known issues. This is close to our **Profile** plus a handoff.
- **Aider chat modes** ([docs](https://aider.chat/docs/usage/modes.html)): `ask` discusses without editing, `code` edits, `architect` plans then edits. Its advice is to alternate: agree on the plan in `ask`, then say "go ahead" in `code`.
- **GitHub Copilot custom instructions** ([docs](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)): repo-wide and path-scoped instruction files, plus `AGENTS.md`. Advice relevant here: avoid conflicting instruction sets; the generated file should be at most two pages and "must not be task specific".
- **ChatGPT custom instructions** ([help](https://help.openai.com/en/articles/8096356-chatgpt-custom-instructions)): today a single free-text field; nothing found that bears on the four goals.
- **Cursor rules** and **Roo Code modes** were not read.

## 4. Ideas worth borrowing, by goal

Ranked by how much each would add to the four goals, given what our style already has. "Clash" names a decision in our style or #42 that the idea pulls against. The ranking is *(judgment)*.

| # | Idea | Sources | Goal | Clash |
|---|---|---|---|---|
| 1 | **Ask only when it matters; otherwise take a default and say so.** Routine choices: take the reasonable default, list it in one line, expect corrections. Ask for decisions that are hard to reverse, outward-facing, change direction, or need the User's judgment. | Proactive rules 1, 2, 4, 5; Default's "approval covers it end to end"; i-have-adhd break-rule 4 | 1, 4 | Our Asks: "An unanswered decision stays open … and is never assumed". The idea keeps that for real decisions and moves routine ones to defaults. Matches #51's "Defaults I took" line. |
| 2 | **One-line state on entry, resume and each step.** "Step 3 of 5 done: X. Next: Y." With a task tool, the checklist does the restating. | i-have-adhd rule 5; Attention-kind "re-anchor"; wait-what "context first"; Cline `activeContext.md` | 3 | None. Matches #51's "Where we are" line. |
| 3 | **Overload as two failures: dropping and burying.** For breadth, give the top one or two in full, then name the rest and offer it. Numbers, scoped conditions and warnings are never cut. | Attention-kind; i-have-adhd rule 9; Concise rule 6 | 4, 3 | Our Precision says "keep every fact". Name-and-offer keeps each fact reachable but defers its detail, so the rule needs to say naming counts as keeping. |
| 4 | **A bar for teaching a concept: the consequence of not knowing it.** Calibrate to what the User has shown; skip trivia and what is already being discussed. Or turn on the **You should know** mod. | You should know prompt; Explanatory's "specific to the codebase … rather than general programming concepts" | 2, 4 | Our Modes: "Teach a new concept when it comes up … One or two new concepts per message". The mod needs telemetry on. Its "Know this already" choice overlaps [Should the Teaching style write and read learning records shared with /teach, and where do they live? (#44)](https://github.com/jknowlesdev/career-suitcase/issues/44). |
| 5 | **First and last line carry the reply.** Open with the outcome. End with what changed and the one next action, or with the blocking question and nothing after it; if a question blocks, line one names it. | Concise rule 1; Default "what changed and what's next"; i-have-adhd pre-send check; Attention-kind blocking-question rule | 1, 3 | Our Format: **Bottom line** opens (fits); our status table ends every reply with open decisions, and Pivots re-ask at the top. The ending would need one order: next action, then the table. |
| 6 | **Rebuild the file in the built-ins' shape: short rules, each a bold imperative with a reason, grouped by goal.** Checkable specs, positive framing, each rule naming its own exceptions. | The four built-in prompts; smixs design rules | all (adherence) | None; #51 already plans to group rules under goals. Our style already states rules as what to do. |
| 7 | **Status board for the end-of-session digest.** ✅ / 🟡 / ⬜ / ❔, one 🔴 line per blocker, "never invent status", numbered next moves. | Rundown; Cline `progress.md` | 3 | Our Asks already use ❓ and 🧠; more emoji may add noise. |
| 8 | **Per-turn reinforcement.** Keep the style short enough to stay salient, or add a `UserPromptSubmit` hook with a one-line summary of the style, as built-ins get. | Bundle `turnReminder`; smixs `--enforce` hook; 2.1.238 drift fix | all | Fits the influences row "Mechanical rules go in hooks and checks". A hook change goes by PR (`AGENTS.md`). |

Two tensions worth weighing, not borrowing:

- **Narration volume (goals 2 and 4).** Our style narrates "before each command or tool call". Default says one sentence before the first tool call, then updates only when something is load-bearing or the direction changes. Concise and i-have-adhd cut narration further. Ours serves learning; theirs serves overload.
- **Session-wide labels (goal 4).** Default says not to make the reader "cross-reference labels or numbering you invented earlier". Our decisions are numbered across the session (Q1, Q2…), and later mentions may use the bare number. The re-show rule and status table soften this.

Ideas found and not recommended: caveman-style compression (fights goal 2 and Default's readability rule); persona voices (no goal served); per-list caps applied to analysis rather than display (i-have-adhd itself forbids that).

## 5. Naming notes

These are inputs for **Survey, then pick** (`AGENTS.md`), not a pick.

- **The name is read every turn.** The per-turn note says "`<Name>` output style is active." So the name works as a one-word reminder of what the style is for *(judgment)*.
- **Built-in pattern:** an adjective for how replies behave: Proactive, Concise, Explanatory, Learning. "Teaching" fits this pattern, sits next to the built-in **Learning**, and sits near the installed `/teach` Skill.
- **Community pattern:** named for the reader's need (i-have-adhd, Attention-kind) or after a persona (Feynman, Coach).
- **"Coach" is taken** by smixs's `coach` style, meaning a terse one-note voice that ends in a pep talk and a next action. A "Coaching" style could be read that way.
- **"Partner"** appears in community copy as a generic word ("ideal AI coding partner" in the hesreallyhim README; "creative partner" in a style repo's description).
- **"Working agreement"** was not seen as an output-style name in this survey.
- **"Proactive"** is a built-in name, so it is taken for this purpose.

## Not verified

- Which Default prompt variant career-suitcase sessions receive (it depends on the model and flags).
- Whether custom styles get the generic per-turn note in practice (read from minified code, not tested).
- The release that first shipped Proactive (the changelog has no "added" entry; earliest mention is 2.1.257).
- Claude.ai learning mode details (secondary reporting only).
- attention-span's benchmark numbers (self-reported, not rerun).
- caveman's style text (only its stars and a summary were read).
- The entries in hesreallyhim/awesome-claude-code's Output Styles category, Cursor rules and Roo Code modes (not read).
