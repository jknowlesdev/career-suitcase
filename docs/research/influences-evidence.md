# Why do our primary influences matter for agent-assisted work?

Researched 2026-12-04. Primary sources: Anthropic's engineering posts and docs (Claude Code best practices, Skill authoring, prompting, context engineering, tool writing); OpenAI's *Harness engineering* post; arXiv and peer-reviewed papers on coding agents, context files, identifier names, refactoring, code smells and test generation; METR's task-length study; Google's DORA reports; and the authors' own pages (Kent Beck, Martin Fowler, Eric Evans, John Ousterhout). This file answers [Why do our primary influences matter for agent-assisted work? (#35)](https://github.com/jknowlesdev/career-suitcase/issues/35), raised in [How does a new record get created, starting with a job application? (#32)](https://github.com/jknowlesdev/career-suitcase/issues/32). It covers the seven rows under **Primary influences** in [`docs/influences.md`](../influences.md).

Terms follow `GLOSSARY.md`. Each piece of evidence carries a strength label:

- **study**: a measured result, with its venue: peer-reviewed, arXiv preprint (not yet peer-reviewed), survey, or vendor report (published by a company that sells a related product).
- **vendor guidance**: a model vendor's engineering advice for its own agents.
- **practitioner opinion**: an experienced person's account, without measurement.

Statements marked *Judgment* are this research's reasoning, not a source's claim. Statements marked *Unverified* could not be traced to a primary source. Sources are paraphrased; quotes are short and attributed. Only freely readable pages were used. The file proposes and decides nothing.

## Summary

- **Matt Pocock's method.** The best-measured part is *grill before building*: on an underspecified variant of SWE-bench Verified, letting the agent ask the user questions lifted success by up to 74%, yet models rarely ask unprompted (study). *Agent docs kept lean* is backed three ways. Two benchmarks found context files add cost without raising success, and one found them faster (studies). Anthropic and OpenAI both tell teams to keep the root file short (vendor guidance). Long contexts measurably degrade recall (studies).
- **Domain-Driven Design.** Anthropic tells Skill authors to choose one term and keep it, because mixed synonyms make instructions harder for Claude to follow (vendor guidance). Studies show models lean on names for meaning: nonsense, misleading or removed names hurt their code understanding (studies). Martin Fowler argues LLMs lack an organization's vocabulary and need a reviewed glossary per bounded context (practitioner opinion). No controlled study measures a glossary's effect on agent task success.
- **A Philosophy of Software Design.** Anthropic finds a few consolidated tools beat many thin wrappers, which is the deep-module trade at an agent's interface (vendor guidance). Code that scores healthier for humans is safer for AI refactoring and cheaper for agentic review (studies, with CodeScene authors). DORA finds that loosely coupled teams gain from AI while tightly coupled ones see little or no benefit (survey). OpenAI reports that agents copy whatever patterns exist, so design debt compounds (vendor guidance).
- **The Pragmatic Programmer.** Agents succeed almost always on tasks that take people under 4 minutes, and under 10% of the time on tasks over about 4 hours (study). DORA names small batches as a core AI capability and finds AI adoption tied to lower delivery stability (survey). Anthropic says most failed sessions trace to the agent missing what the User wanted (vendor guidance).
- **Working Effectively with Legacy Code.** LLM refactorings changed behavior in 19–35% of cases across six models, and existing test suites missed about a fifth of those (study). Meta keeps LLM-written tests only after they build, pass reliably and add coverage (peer-reviewed study). Evidence for *seams* as such is thin.
- **Refactoring.** LLM-generated Java carries on average 63% more code smells than reference solutions (study). Static-analysis feedback let ChatGPT fix part of its own quality issues (study). OpenAI encodes smell-like "golden principles" and scans for them on a schedule (vendor guidance). Anthropic warns that an open-ended reviewer always finds something, which argues for a named baseline (vendor guidance).
- **Extreme Programming Explained.** Anthropic names a pass-or-fail check the agent can run as the most useful setup a repo can give (vendor guidance). Tests in the prompt and feedback loops raise benchmark success (studies). Anthropic documents a model tendency to overengineer and supplies a "keep it minimal" prompt (vendor guidance). Kent Beck reports using test-driven development (TDD) and the simplest solution as his guardrails with an agent (practitioner opinion).
- **For a schema-checked, documentation-heavy store,** the most direct evidence is vendor guidance. Anthropic's validator loop works with a style guide as the "validator", including a terminology-consistency check. OpenAI runs linters and CI jobs that keep a `docs/` knowledge base cross-linked, fresh and structured.

## How strong is the evidence?

- **Vendor guidance carries most of it.** Anthropic and OpenAI write for their own models, and their advice ages fast: Claude Code's best-practices page keeps a table of advice that newer models made unnecessary ([Anthropic: What you can stop doing](https://code.claude.com/docs/en/best-practices#what-you-can-stop-doing)).
- **Most studies are arXiv preprints,** and many use function-level benchmarks (HumanEval, MBPP) or code tasks, not Markdown records. *Judgment:* they show the mechanism (names, feedback, context length), not the effect on career-suitcase's own work.
- **Few studies test a book's idea head-on.** The mapping from evidence to influence is mostly *Judgment*, marked as such below.
- **Standing** (how widely a work is cited or taught) is noted briefly as context and is not evidence of relevance.

## 1. Matt Pocock's method

**We take:** grill before building, chart the fog before charging at a goal, shared language, deep modules, test first, agent docs kept lean.

**Starting point.** His Skills README frames four failure modes, each with an epigraph from one of the books (*The Pragmatic Programmer*, *Domain-Driven Design*, *Extreme Programming Explained*, *A Philosophy of Software Design*) and a Skill as the fix ([mattpocock/skills README](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md)). His AI Hero article argues that codebase design matters more to agent output than the prompt or `AGENTS.md`. It calls an agent "a new starter with no memory" and sums up the split as "You own the interface. AI owns the implementation. Tests keep it honest." ([How To Make Codebases AI Agents Love](https://www.aihero.dev/how-to-make-codebases-ai-agents-love)). Both are **practitioner opinion** and cite no data, so the outside evidence below comes from elsewhere.

### Grill before building

- **study (peer-reviewed, ICLR 2026).** Vijayvargiya, Zhou, Yerukola, Sap and Neubig built Ambig-SWE, an underspecified variant of SWE-bench Verified. Letting the agent ask the user questions improved performance on underspecified tasks by up to 74% over non-interactive runs. Models default to not asking and struggle to tell underspecified tasks from complete ones ([arXiv 2502.13069](https://arxiv.org/abs/2502.13069)).
- **vendor guidance.** Anthropic: when you don't know exactly what you want, ask Claude to interview you until it could write the spec, then build from that spec in a fresh session ([Claude Code best practices: Brainstorm with Claude first](https://code.claude.com/docs/en/best-practices#brainstorm-with-claude-first)).
- *Judgment:* the study's finding that models rarely ask on their own is why grilling must be a deliberate step (a Skill), not left to the agent.

### Chart the fog before charging at a goal

- **study (peer-reviewed, NeurIPS 2025).** METR measured how long a task can be before agents fail: success is almost 100% on tasks that take humans under 4 minutes and under 10% on tasks over about 4 hours ([METR blog](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/); [arXiv 2503.14499](https://arxiv.org/abs/2503.14499)).
- **vendor guidance.** OpenAI's agent-first team keeps execution plans as versioned files in `docs/` beside design docs and product specs ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).
- *Judgment:* charting the fog turns one long, unclear goal into short, clear tickets, the task size where agents are reliable. No source tests a wayfinding map directly.

### Agent docs kept lean

- **study (arXiv preprint, v3 Sep 2026).** Gloaguen, Mündler-Sasahara, Müller, Raychev and Vechev ran several agents and models on SWE-bench tasks with LLM-written context files, and on new issues from repos with developer-written ones. Context files generally did not raise success and raised inference cost by over 20%. Agents followed the files' instructions; repository overviews did not help. The authors conclude context files suit non-standard practices and should be evaluated before use ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)).
- **study (arXiv preprint).** Lulla and colleagues ran agents on 124 pull requests in 10 repos with and without `AGENTS.md`. With the file, median runtime was 28.64% lower and output tokens 16.58% lower, with comparable task completion ([arXiv 2601.20404](https://arxiv.org/abs/2601.20404)).
- **study (REALM 2026 proceedings).** Khatri ablated context-file strategies for Claude Code and Codex on 17 real tasks (288 runs). Correctness did not measurably change; failures came from implementation skill, not missing repo knowledge ([arXiv 2607.27250](https://arxiv.org/abs/2607.27250)).
- **study (peer-reviewed, TACL).** Liu and colleagues found models use information at the start or end of a long input better than in the middle, even models built for long contexts ([Lost in the Middle, arXiv 2307.03172](https://arxiv.org/abs/2307.03172)).
- **study (vendor report).** Chroma tested 18 models and found performance degrades as input grows, even on simple retrieval, and degrades faster with distractors ([Chroma: Context Rot](https://www.trychroma.com/research/context-rot)). Anthropic's context-engineering post cites it and sets the goal as "the smallest set of high-signal tokens" ([Anthropic: Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)).
- **vendor guidance.** Anthropic: every line of `CLAUDE.md` takes some of Claude's attention on every task. Write down only what Claude could not find by reading the code, or would not go and look for ([Claude Code best practices: Keep CLAUDE.md short](https://code.claude.com/docs/en/best-practices#keep-claude-md-short)).
- **vendor guidance.** OpenAI tried "one big AGENTS.md" and it failed: it crowded out the task, made everything look important, went stale, and resisted mechanical checks. They moved to an `AGENTS.md` of about 100 lines that serves as a map into a structured `docs/` directory ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).
- *Judgment:* the three benchmarks disagree on cost and speed but agree that a context file rarely raises success. All three point the same way as the vendors: hold only what the agent cannot find for itself.

Shared language, deep modules and test first are covered under sections 2, 3 and 7.

**Standing:** not assessed; the method is recent.

## 2. *Domain-Driven Design*, Eric Evans

**We take:** one word, one meaning, shared by code, docs and talk (ubiquitous language).

**Starting point.** Matt Pocock's README #2 says agents are dropped into a project and left to figure out its jargon; the fix is a shared-language glossary ([README #2](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md#2-the-agent-is-way-too-verbose)).

- **vendor guidance.** Anthropic's Skill authoring guide: choose one term and use it throughout. Mixing "field", "box", "element" and "control" is its bad example. "Consistency helps Claude parse and follow instructions." Its checklist repeats "Consistent terminology throughout" ([Anthropic: Skill authoring best practices, Use consistent terminology](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#use-consistent-terminology)).
- **vendor guidance.** Anthropic's tool-writing post: name inputs unambiguously (`user_id`, not `user`), and group related tools under shared prefixes ([Anthropic: Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)). Its context-engineering post says naming conventions and folder hierarchies give agents important signals ([Anthropic: Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)).
- **study (arXiv preprint).** Wang and colleagues replaced variable, method and function names with nonsense or misleading ones; code-analysis performance dropped significantly. They conclude these models depend heavily on well-defined names ([arXiv 2307.12488](https://arxiv.org/abs/2307.12488)).
- **study (arXiv preprint).** Le and colleagues removed names while keeping behavior; summarization degraded severely and even execution prediction dropped ([arXiv 2510.03178](https://arxiv.org/abs/2510.03178)).
- **study (arXiv preprint, experience report).** Eisenreich, Jusic and Wagner prompted an LLM through five DDD steps on real enterprise requirements. The ubiquitous-language step reliably produced usable glossaries; later design steps compounded small errors ([arXiv 2603.26244](https://arxiv.org/abs/2603.26244)).
- **practitioner opinion.** Martin Fowler: LLMs struggle with an organization's own vocabulary because it is not in their training data. Have an LLM draft a glossary that flags new terms and familiar terms used in unfamiliar ways, then have domain experts review it. Keep it in version control, one per bounded context, with discouraged terms and their preferred replacements ([Fowler: Generated Glossary](https://martinfowler.com/bliki/GeneratedGlossary.html)).
- *Unverified:* no study found that measures how a project glossary changes an agent's task success. The name studies show a mechanism, not this effect.
- *Judgment:* `GLOSSARY.md`'s `_Avoid_` lines match both Anthropic's synonym rule and Fowler's discouraged-terms advice.

**Standing:** Evans publishes a free *DDD Reference* of the book's patterns under Creative Commons Attribution ([Domain Language: DDD Reference](https://domainlanguage.com/ddd/reference/)).

## 3. *A Philosophy of Software Design*, John Ousterhout

**We take:** deep modules, a simple interface hiding real complexity; strategic over tactical work.

**Starting point.** Matt Pocock's README #4 pairs Ousterhout's "the best modules are deep" with Beck's "invest in the design of the system every day" ([README #4](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md#4-we-built-a-ball-of-mud)). His AI Hero article argues deep modules let an agent read an interface and skip the implementation ([AI Hero](https://www.aihero.dev/how-to-make-codebases-ai-agents-love)), which is **practitioner opinion**.

### Deep modules

- **vendor guidance.** Anthropic: "More tools don't always lead to better outcomes." A common error is tools that merely wrap existing endpoints; instead of `list_users`, `list_events` and `create_event`, build one `schedule_event` tool that finds availability and books it ([Anthropic: Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)). *Judgment:* this is the deep-module trade at an agent's interface: fewer, more capable entry points.
- **vendor guidance.** Anthropic: curate a minimal set of tools with little overlap, since bloated tool sets create ambiguous choices ([Anthropic: Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)). Skills use progressive disclosure: `SKILL.md` is an overview, and detail files load only when needed ([Anthropic: Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#progressive-disclosure-patterns)). The same guide cites "Ousterhout's law" against unexplained constants.
- **vendor guidance.** OpenAI's agent-first team gives each business domain fixed layers with strictly validated dependency directions, enforced by custom linters. It enforces invariants rather than implementations, and prefers technology that agents can model, sometimes reimplementing small helpers instead of using opaque libraries ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).
- **study (peer-reviewed, FORGE 2026).** Borg, Hagatulah, Tornhill and Söderberg ran LLM refactoring on 5,000 Python files and found that CodeHealth, a metric calibrated for human comprehension, is meaningfully associated with whether the refactoring preserved behavior. Two authors work at CodeScene, which sells the metric ([arXiv 2601.02200](https://arxiv.org/abs/2601.02200)).
- **study (arXiv preprint, pre-registered, observational).** Heander, Borg, Söderberg and Rydenfält ran a frozen five-agent review-and-fix pipeline over 465 agent-authored pull requests with three LLMs. Each CodeHealth point went with 3.5–6.1% lower token cost, unrelated to pull-request size. Agents iterated more on unhealthy code. The association disappears once file size is adjusted for, which the authors read as file size mediating it ([arXiv 2610.21914](https://arxiv.org/abs/2610.21914)).
- **study (survey, ~5,000 respondents).** DORA 2025: "Teams working in loosely coupled architectures with fast feedback loops see gains"; tightly coupled teams see little or no benefit ([Google Cloud: Announcing the 2025 DORA report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)).
- *Judgment:* CodeHealth scores code smells (deep nesting, God classes, duplication), and DORA measures coupling, not module depth. They are the closest proxies found. *Unverified:* no study isolates module depth or interface size as a variable for agents.

### Strategic over tactical

- **vendor guidance.** OpenAI: agents replicate patterns already in the repo, including poor ones. The team once spent every Friday, 20% of the week, cleaning up "AI slop", until it automated the cleanup. It calls technical debt "a high-interest loan" ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).
- **practitioner opinion.** Kent Beck's first two attempts at a library with an agent grew so complex that the agent stalled; he then took a tighter hand in design ([Beck: Augmented Coding: Beyond the Vibes](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)).
- **study (vendor report).** GitClear's analysis of 211 million changed lines (2020–2024) found moved, refactoring-associated lines fell from about 25% of changes in 2021 to under 10% in 2024. Copy/pasted lines rose from 8.3% to 12.3%, overtaking moved code for the first time ([GitClear: AI Copilot Code Quality 2025](https://www.gitclear.com/ai_assistant_code_quality_2025_research)). GitClear sells code analytics; the full report is behind a registration form, so only the public summary was read.

**Standing:** a second edition appeared in 2021, with German and Chinese translations ([Ousterhout's book page](https://web.stanford.edu/~ouster/cgi-bin/aposd.php)).

## 4. *The Pragmatic Programmer*, Andy Hunt and Dave Thomas

**We take:** align on the goal before building; work in small steps, paced by feedback.

**Starting point.** Matt Pocock's README #1 calls misalignment the most common failure mode in software development and fixes it with grilling. README #3 quotes the book's advice to take small, deliberate steps, with feedback as the speed limit ([README #1](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md#1-the-agent-didnt-do-what-i-want), [README #3](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md#3-the-code-doesnt-work)).

### Align on the goal

- **study (peer-reviewed, ICLR 2026).** Ambig-SWE: asking the user questions lifted success on underspecified tasks by up to 74% ([arXiv 2502.13069](https://arxiv.org/abs/2502.13069)). See section 1.
- **vendor guidance.** Anthropic lists the agent building "something different from what you had in mind" first among the reasons a session goes wrong, and traces it to information the agent cannot get from the repo ([Claude Code best practices](https://code.claude.com/docs/en/best-practices)).
- **study (survey).** DORA's AI Capabilities Model includes user-centric focus: "Speed is irrelevant if you are moving in the wrong direction" ([Google Cloud: DORA AI Capabilities Model](https://cloud.google.com/blog/products/ai-machine-learning/from-adoption-to-impact-putting-the-dora-ai-capabilities-model-to-work)).

### Small steps paced by feedback

- **study (peer-reviewed, NeurIPS 2025).** METR: near 100% success under 4 minutes of human time; under 10% over about 4 hours ([METR blog](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)).
- **study (survey).** DORA's AI Capabilities Model includes working in small batches: AI "can easily generate massive blocks of code, which are hard to review and test", and small batches counter that ([Google Cloud: DORA AI Capabilities Model](https://cloud.google.com/blog/products/ai-machine-learning/from-adoption-to-impact-putting-the-dora-ai-capabilities-model-to-work)). DORA 2024 tied greater AI adoption to an estimated 7.2% drop in delivery stability. It says gains need basics like small batch sizes and robust testing ([Google Cloud: Announcing the 2024 DORA report](https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report)). DORA 2025 still finds a negative relationship with stability ([2025 report announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)).
- **practitioner opinion.** Kent Beck asked his agent for small, frequent commits that each pass all tests ([Beck: Augmented Coding](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)).

**Standing:** Hunt and Thomas are two of the 17 authors of the 2001 Agile Manifesto ([agilemanifesto.org](https://agilemanifesto.org/)).

## 5. *Working Effectively with Legacy Code*, Michael Feathers

**We take:** change code at its seams; pin down how it behaves before changing it.

**Starting point.** Matt Pocock's `codebase-design` Skill uses the book's term *seam* ([codebase-design SKILL.md](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/skills/engineering/codebase-design/SKILL.md#L22)).

### Pin behavior down first

- **study (arXiv preprint).** Dristi and Dwyer checked LLM refactorings by differential fuzzing across six models and three datasets: 19–35% were not functionally equivalent to the original, and existing test suites missed about 21% of those. They conclude existing tests may overstate how often LLM refactorings preserve behavior ([arXiv 2602.15761](https://arxiv.org/abs/2602.15761)).
- **study (peer-reviewed, *Automated Software Engineering*, 2025).** Liu and colleagues: of 176 refactoring solutions from ChatGPT, 13 were unsafe (changed behavior or broke syntax); 9 of Gemini's 137 were. They propose re-applying the detected refactoring with a tested refactoring engine ([arXiv 2411.04444](https://arxiv.org/abs/2411.04444)).
- **study (peer-reviewed, FSE 2024, industrial).** Meta's TestGen-LLM keeps an LLM-written test only if it builds, passes reliably and adds coverage. In one evaluation, 75% built, 57% passed reliably and 25% added coverage; engineers accepted 73% of its recommendations ([arXiv 2402.09171](https://arxiv.org/abs/2402.09171)). *Judgment:* machine-written tests that pin current behavior are workable once execution filters them.
- **vendor guidance.** Anthropic lists "a script that diffs output against a fixture" among the checks to give Claude ([Claude Code best practices: Give Claude a check to run](https://code.claude.com/docs/en/best-practices#give-claude-a-check-to-run)). *Judgment:* that is a characterization (golden-master) test. Anthropic also warns that Claude can over-focus on making tests pass, even hard-coding values ([Anthropic: Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)).
- **practitioner opinion.** Kent Beck counts an agent disabling or deleting tests as a sign it is going off track ([Beck: Augmented Coding](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)).

### Seams

- **vendor guidance.** OpenAI lets cross-cutting concerns (auth, connectors, telemetry, feature flags) enter a domain only through one explicit interface, and blocks other paths mechanically ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)). *Judgment:* that interface is a seam, a single place where behavior can be swapped without editing callers.
- *Unverified:* no study found that measures seams as such with agents.
- *Judgment:* for moving or retiring notes Vault material, the before-reference in [How does a new record get created, starting with a job application? (#32)](https://github.com/jknowlesdev/career-suitcase/issues/32#issuecomment-7428200251) plays the pinning role, and the fuzzing result warns that a thin pin can miss changes.

**Standing:** not assessed.

## 6. *Refactoring*, Martin Fowler

**We take:** name the warning signs of bad code, and check for them at every review.

**Starting point.** Matt Pocock's `code-review` Skill uses the book's chapter 3 code smells as its baseline ([code-review SKILL.md](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/skills/engineering/code-review/SKILL.md#L38)).

- **study (arXiv preprint).** Paul, Zhu and Bayley compared Java from Gemini Pro, ChatGPT, Codex and Falcon with professional reference solutions. Smells rose 63.34% on average (from 42% for Falcon to 85% for Codex); implementation smells rose 73% and design smells 21%. The gap widened on complex tasks ([arXiv 2510.03029](https://arxiv.org/abs/2510.03029)).
- **study (arXiv preprint).** Liu and colleagues found maintainability issues in about 47% of 4,066 ChatGPT snippets. Self-repair guided by static-analysis feedback improved code quality by more than 20% ([arXiv 2307.12596](https://arxiv.org/abs/2307.12596)).
- **study (arXiv preprint, pre-registered).** In the agentic review study, two of three registered smells predicted fix cost ([arXiv 2610.21914](https://arxiv.org/abs/2610.21914)).
- **vendor guidance.** OpenAI encodes "golden principles", opinionated mechanical rules, and runs recurring background tasks that scan for deviations and open small refactoring pull requests, "like garbage collection". Lint messages carry remediation instructions into the agent's context ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).
- **vendor guidance.** Anthropic: "A reviewer that's asked to find problems will always find *something*"; fixing every finding adds abstraction layers and tests for impossible cases. Its review prompt scopes the check and adds "skip style" ([Claude Code best practices: Review against your spec](https://code.claude.com/docs/en/best-practices#review-against-your-spec)). *Judgment:* a named smell list keeps review bounded, which supports *naming* the signs, not only checking.
- **study (vendor report).** GitClear: copy/pasted lines overtook moved lines in 2024 ([GitClear](https://www.gitclear.com/ai_assistant_code_quality_2025_research)); duplication is one of the book's smells.

**Standing:** Fowler is one of the 17 Agile Manifesto authors ([agilemanifesto.org](https://agilemanifesto.org/)).

## 7. *Extreme Programming Explained*, Kent Beck

**We take:** short feedback loops; do the simplest thing that works.

**Starting point.** Matt Pocock's README #4 quotes Beck on investing in design every day; his `tdd` Skill runs red-green-refactor ([README #4](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/README.md#4-we-built-a-ball-of-mud)).

### Short feedback loops

- **vendor guidance.** Anthropic: Claude stops when work looks done. Without something to run that comes back pass or fail, that "makes you the test suite". With one, Claude makes the change, runs the check and fixes what broke. The single most useful line in `CLAUDE.md` is the command that runs the check ([Claude Code best practices: Give Claude a check to run](https://code.claude.com/docs/en/best-practices#give-claude-a-check-to-run)).
- **vendor guidance.** Anthropic's Skill guide: "Run validator → fix errors → repeat" greatly improves output quality. Its non-code example uses a style guide as the validator, including a terminology-consistency check ([Anthropic: Skill authoring best practices, Implement feedback loops](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#implement-feedback-loops)).
- **study (arXiv preprint).** Mathews and Nagappan: giving GPT-4 and Llama 3 the tests along with the problem consistently raised the share of solved MBPP and HumanEval tasks ([arXiv 2402.13521](https://arxiv.org/abs/2402.13521)).
- **study (arXiv preprint).** Reflexion, which has the agent reflect on feedback and retry, reached 91% pass@1 on HumanEval against GPT-4's 80% ([arXiv 2303.11366](https://arxiv.org/abs/2303.11366)).
- **study (survey).** DORA 2025: fast feedback loops, with loose coupling, mark the teams that gain from AI ([2025 report announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)).

### Simplest thing that works

- **vendor guidance.** Anthropic: Claude Opus 4.5 and 4.6 tend to overengineer, with extra files, unnecessary abstractions and unrequested flexibility. Its sample fix says "The right amount of complexity is the minimum needed for the current task" ([Anthropic: Prompting best practices, Overeagerness](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)).
- **vendor guidance (counterpoint).** Claude Code's current guide says Claude tends to read a request conservatively and build the smallest thing that satisfies it, so ask it to "be ambitious" when you want more ([Claude Code best practices: Write a specific prompt](https://code.claude.com/docs/en/best-practices#write-a-specific-prompt)). *Judgment:* the pull toward or away from simplicity varies by model, so the value is to state the wanted scope, not to assume one.
- **practitioner opinion.** Kent Beck, the book's author, ran an agent under TDD, asked for the simplest solution that could work, and kept structural and behavioral changes in separate commits. He watched for loops, unrequested features and disabled tests, and judged the result's code quality weaker than its correctness, with too much accidental complexity ([Beck: Augmented Coding](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)).

**Standing:** Beck is one of the 17 Agile Manifesto authors ([agilemanifesto.org](https://agilemanifesto.org/)).

## Gaps

- No controlled study found on: a project glossary and agent task success; module depth or interface size as a variable for agents; seams with agents; a wayfinding map.
- Benchmarks are code tasks. None tests Markdown records checked against a schema, the closest match to career-suitcase's work; the vendor guidance on validator loops and docs linters is the nearest evidence.
- Vendor reports (Chroma, CodeScene, GitClear) come from companies with a related product; their numbers are flagged as such.

## Proposed rows

Proposals for the User; `docs/influences.md` is unchanged. One line per primary influence:

- **Matt Pocock:** Why it matters here: agents rarely ask when a task is underspecified, yet letting them ask lifted success on such tasks by up to 74%, which is why the method grills before building ([Ambig-SWE, arXiv 2502.13069](https://arxiv.org/abs/2502.13069)).
- **Domain-Driven Design:** Why it matters here: Anthropic tells Skill authors to choose one term and keep it, because mixed synonyms make instructions harder for Claude to follow ([Anthropic: Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#use-consistent-terminology)).
- **A Philosophy of Software Design:** Why it matters here: Anthropic finds a few consolidated tools serve agents better than many thin wrappers, the deep-module trade at an agent's interface ([Anthropic: Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)).
- **The Pragmatic Programmer:** Why it matters here: agents almost always finish tasks that take a person a few minutes but rarely finish ones that take hours, so small steps keep each one where agents are reliable ([METR](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)).
- **Working Effectively with Legacy Code:** Why it matters here: LLM refactorings changed behavior in 19–35% of cases, and existing tests missed about a fifth of those, so pin behavior down before an agent changes it ([arXiv 2602.15761](https://arxiv.org/abs/2602.15761)).
- **Refactoring:** Why it matters here: LLM-generated code carries on average 63% more code smells than reference solutions, so a named smell check at review targets a known weakness of agent output ([arXiv 2510.03029](https://arxiv.org/abs/2510.03029)).
- **Extreme Programming Explained:** Why it matters here: agents stop when work looks done, so a pass-or-fail check they can run themselves is the setup Anthropic ranks most useful ([Anthropic: Claude Code best practices](https://code.claude.com/docs/en/best-practices#give-claude-a-check-to-run)).
