# Names for each section of career-suitcase

Research note for [Is "Engine" the right name for what career-suitcase holds and does? (#37)](https://github.com/jknowlesdev/career-suitcase/issues/37), which picks only the [LAYER] term. The folder names here are input to [How is career-suitcase laid out as a monorepo? (#11)](https://github.com/jknowlesdev/career-suitcase/issues/11), which decides the real layout. Researched 2026-12-07.

**Builds on** the earlier note `agent-layer-name.md` (same folder). Its collision facts are reused, not redone: "engine" and "harness" mean the runtime in Claude Code; "career-suitcase" is uncontested on GitHub, npm, PyPI and crates.io; Charter, Working agreement and Carry-on were checked there.

**Method.** Breadth first: 3–4 candidates per slot, short checks each. The checks cover Claude Code's full-text docs export ([llms-full.txt](https://code.claude.com/docs/llms-full.txt), downloaded 2026-12-07; counts are whole-word, case-insensitive), monorepo docs (Turborepo, Nx, pnpm, create-t3-turbo), agent tooling, career tech, GitHub repo-name searches, the npm registry, and this repo's `GLOSSARY.md`.

**Markers.** *(analysis)* marks a fit judgment, not a sourced fact. *(unconfirmed)* marks a claim not traced to its primary source. No winners are picked; front-runners are flagged as *(analysis)* only.

---

## Summary

- **[WHOLE]: keep "career-suitcase".** The prior note found it uncontested. The nearest alternative, "career-os", is taken in the same niche by `ahmadelswify/career-os`, an "AI-native career OS for Claude Code" ([repo](https://github.com/ahmadelswify/career-os)). ([§1](#1-whole-the-repo))
- **[LAYER]: one standard names the layer and its parts.** OMG's Essence standard defines a **practice** as "a repeatable approach to doing something with a specific objective in mind". A **method** is "the composition of a Kernel and a set of Practices", and a team's method describes its **way of working**: "The tailored set of practices and tools used by a team to guide and support their work", which the team continually reflects on and adapts ([Essence 1.2](https://www.omg.org/spec/Essence/1.2/PDF)). That covers all three of the User's families: designed, followed, and refined over time. ([§2](#2-layer-how-agents-work-with-the-user))
- **[LAYER]: each seed has one main snag.**
  - **Practice**: the glossary's **Competency** already lists "a practice" as something the User can do. It also sits next to interview *practice*, and next to the unnamed "practice projects" in #11.
  - **Method**: a function in TypeScript and Java code. Essence also uses it for a different-sized thing.
  - **Way of working**: it is three words long. It clashes with nothing in Claude Code (one plain use).
- **[LAYER]: the new candidates each carry a strong collision.**
  - **Protocol**: MCP and A2A.
  - **Blueprint**: Flask blueprints, NVIDIA AI Blueprints and career-coaching "blueprints".
  - **Craft**: Craft Agents, an agent app built on the Claude Agent SDK.
  - **Kata**: Kata Containers, a sandbox runtime.
  - **Discipline**: HR's disciplinary process.
  - **Doctrine**: a PHP ORM; reads as military.
  - **Standard work**: reads as factory-floor Lean.
- **[BUNDLE]: talk may not need a word.** #37 already says to coin one only if talk needs it *(analysis: Domain-Driven Design agrees)*. Every bundle item sits in `packages/`, so "the packages" names it at no cost. ([§3](#3-bundle-everything-beside-the-layer))
- **Folders: the conventional names fit.** `apps/` + `packages/` is what Turborepo recommends ([Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository)), and Nx documents it as common ([Nx tutorial](https://nx.dev/docs/getting-started/tutorials/crafting-your-workspace.md)). One finding is load-bearing: the installed Skills read `docs/agents/issue-tracker.md` at run time ([mattpocock/skills setup doc](https://github.com/mattpocock/skills/blob/3de4df8e14780aa3dfac669b27d0cc432766d1ef/docs/engineering/setup-matt-pocock-skills.md)), so renaming `docs/agents/` would break them. ([§0](#0-shared-facts-monorepo-conventions), [§10](#10-process-docs-docsagents))
- **Per-package snags:**
  - `guards` is TypeScript's "type guard" ([TS handbook](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)).
  - `records` would wrongly suggest the package holds the User's private Records.
  - `style` collides with Claude Code output styles.
  - Vale's own docs use `House/` as an example style name ([Vale](https://docs.vale.sh/topics/styles)), which matches this repo's "House style".

---

## 0. Shared facts: monorepo conventions

| Source | Convention | Link |
| - | - | - |
| Turborepo | "We recommend starting with splitting your packages into `apps/` for applications and services and `packages/` for everything else, like libraries and tooling." Grouping with `packages/group/*` works, but `packages/**` does not. | [Structuring a repository](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository) |
| Nx | Supports `apps/` + `libs/` (grouped) or a flat `packages/`. Its tutorial calls `apps/` + `packages/` the common JS/TS convention, with `libs/` seen in some workspaces. | [Folder structure](https://nx.dev/docs/kb/folder-structure), [tutorial](https://nx.dev/docs/getting-started/tutorials/crafting-your-workspace.md) |
| pnpm | The docs example glob is `packages/*` only | [Workspaces](https://pnpm.io/workspaces) |
| create-t3-turbo | `apps/`, `packages/`, and a third top-level `tooling/` for "shared configuration" (eslint, prettier, tailwind, typescript) | [repo](https://github.com/t3-oss/create-t3-turbo) |
| Large monorepos (top-level dirs, 2026-12-07) | turborepo: `apps docs examples packages skills plans …`; next.js: `apps contributing docs examples packages skills …`; nx: `docs`-like `astro-docs`, `examples packages tools …` | [vercel/turborepo](https://github.com/vercel/turborepo), [vercel/next.js](https://github.com/vercel/next.js), [nrwl/nx](https://github.com/nrwl/nx) |

*(analysis)* `examples/` is a common top-level name for runnable sample projects, so it is taken by meaning. A Java service also fits `apps/`, because Turborepo's wording covers "applications and services" (#11 needs room for Java beside TypeScript).

---

## 1. [WHOLE]: the repo

| Candidate | Collisions | Might wrongly seem to cover | Scales | Pros | Cons |
| - | - | - | - | - | - |
| **career-suitcase** (keep) | None found on GitHub, npm, PyPI or crates.io; nearest is the book *A Career in Your Suitcase* (prior note §4). npm `career-suitcase` and the `@career-suitcase` scope both return 404 (unclaimed, 2026-12-07). | Luggage; a travel or expat-career product | Works as a monorepo name and as an npm scope (`@career-suitcase/schemas`) | Distinctive; the metaphor says "travels with you" | Two words; tells nothing about agents |
| **career-os** | `ahmadelswify/career-os`: "AI-native career OS for Claude Code: tailored resumes, STAR stories, interview prep and application tracking" (33 stars) ([repo](https://github.com/ahmadelswify/career-os)); also `amartynenko16/careeros` and others ([search](https://github.com/search?q=career-os&type=repositories)) | An operating system; an all-in-one product | Fine | Short | Taken in the exact niche |
| **suitcase** (bare) | npm `suitcase` exists (a 2022 placeholder, "About to publish") ([npm](https://www.npmjs.com/package/suitcase)); Extensis **Suitcase Fusion** is a long-running font manager ([Macworld](https://www.macworld.com/article/179056/suitcasefusion-2.html)) | Fonts; luggage | Fine | Shorter | Loses "career"; collides with a known Mac app |
| **an owner-named monorepo** (`<handle>-monorepo`) | None checked | A personal grab-bag | Unlimited | Common for personal monorepos *(unconfirmed)* | Loses the brand; reads as nothing in particular |

*(analysis)* Keep is the clear front-runner. Nothing found argues for a change.

---

## 2. [LAYER]: how agents work with the User

A glossary term only, not a folder. It covers the process rules (`AGENTS.md`, `docs/agents/`), Skills, the Teaching mode output style, decisions (ADRs) and lenses.

### 2a. One standard that names the layer and its parts

OMG's **Essence** standard (version 1.2, *Kernel and Language for Software Engineering Methods*) defines the three seeds as one hierarchy ([Essence 1.2 PDF](https://www.omg.org/spec/Essence/1.2/PDF), Terms and Definitions; kernel alpha in §8):

- **Practice**: "A practice is a repeatable approach to doing something with a specific objective in mind."
- **Method**: "A Method is the composition of a Kernel and a set of Practices to fulfill a specific purpose. A team's method acts as a description of the team's way-of-working…"
- **Way of Working** (a kernel alpha, something tracked through states): "The tailored set of practices and tools used by a team to guide and support their work. The team evolves their way of working alongside their understanding of their mission… they continually reflect on their way of working and adapt it…"

PMI's Disciplined Agile uses the same phrase as its core idea, and its book is titled *Choose Your WoW!* ([O'Reilly listing](https://www.oreilly.com/library/view/choose-your-wow/9781628257557/)). PMI's own page returned 403, so further details are *(unconfirmed)*.

*(analysis)* By Essence's terms, the layer is a **way of working**, described by a **method** made of **practices**. Each Skill or rule is roughly one practice. So "Practice" (singular) names a part, not the whole, unless it is used as a mass noun ("our practice"), the way a law or medical firm is "a practice". The User's three families map onto this: a method is *designed*, a practice is *followed*, and a way of working is *refined over time*.

### 2b. Candidates

GitHub counts are repo-name searches run on 2026-12-07 (`<term> in:name`). They match name tokens, not exact phrases, so read them as order of magnitude only.

| Candidate | Family | Claude Code docs | Agent tooling / monorepo | Career / HR | career-suitcase glossary and repo | Might wrongly seem to cover | Scales | Pros | Cons |
| - | - | - | - | - | - | - | - | - | - |
| **Practice** (front-runner) | refined | 6× "practice" (plain "in practice"); 81× "practices", mostly the [Best practices](https://code.claude.com/docs/en/best-practices) page. No feature. | `agent-practice`: 1,940 repos, top hits are best-practices guides (`DenisSergeevitch/agents-best-practices`, 2.4k stars; `inmve/agentic-coding-practices`) ([search](https://github.com/search?q=agent-practice+in%3Aname&type=repositories&s=stars)). Essence: a practice is one repeatable approach. | Interview *practice* is everywhere in career services (Big Interview, Hiration, VMock at university career centers) ([Middlebury](https://www.middlebury.edu/center-careers-and-internships/cci-launches-big-interview-new-ai-powered-interview-practice-tool), [FIU](https://career.fiu.edu/resources/mock-interviews/)). "Practice area" and "practice lead" are job titles *(unconfirmed)*. | **Competency** defines "a language, a practice, a domain" as things the User can do. #11 has unnamed "practice projects" (framework skeletons). Career questions and answers invite "practice answers". | A single best practice; exercises; interview rehearsal; a professional firm | "The Practice" grows naturally as Skills are added; the count-noun vs mass-noun ambiguity stays | Says "refined by doing"; engineers and recruiters read it as professional; matches the best-practices vocabulary | Needs a glossary edit to **Competency**; sits next to interview practice in a career repo; singular reads as one part (Essence) |
| **Method** | designed | 195× "method", nearly all code, auth ("authentication method") or input method (IME) | `agent-method`: 227 repos. Essence: a composition of practices. Influences already calls Matt Pocock's approach "the working method itself" (`docs/influences.md`). | "The [X] Method" is common branding for coaching programs *(unconfirmed)* | No glossary clash; but every TypeScript and Java file in the monorepo has methods | A function on a class; HTTP method; one technique | Fine | Exact fit by Essence; short; matches the influences page's wording | The repo's own code makes it ambiguous ("which method?"); grep for it is useless |
| **Way of working** | refined | 1× plain use: each surface "is tuned for a different way of working" ([platforms](https://code.claude.com/docs/en/platforms)) | `ways-of-working`: 54 repos. Essence kernel alpha; Disciplined Agile "WoW". | Corporate "new ways of working" (hybrid work) *(unconfirmed)* | None | Office or hybrid-work policy; team norms only | Fine; plural "ways of working" is natural | Near-exact sourced definition, including "refined over time"; plain English; almost no collisions | Three words; weak as a proper noun ("the Way of working"); "WoW" as a short form is jokey |
| **Blueprint** | designed | 0 | Flask: a blueprint is "a set of operations which can be registered on an application" ([Flask](https://flask.palletsprojects.com/en/stable/blueprints/)). NVIDIA Blueprints are reference AI workflows ([NVIDIA](https://build.nvidia.com/blueprints)). `agent-blueprint`: 624 repos, mostly reference designs. | Career coaching brands: "Career Blueprint Co.", "The Ultimate Job Search Blueprint" (Udemy) ([Udemy](https://www.udemy.com/course/the-ultimate-job-search-blueprint-stand-out-get-hired/)) | None | A plan drawn once; a template to copy; a job-search course | Poorly: blueprints don't evolve | Clear "designed" signal | Static; tutorial/coaching connotations; framework collision |
| **Protocol** | followed | 223×, mostly MCP (16× "Model Context Protocol") | MCP is "an open-source standard for connecting AI applications to external systems" ([MCP](https://modelcontextprotocol.io/docs/getting-started/intro)); A2A is "an open protocol enabling communication… between… agentic applications" ([A2A](https://a2a-protocol.org/latest/)); `agent-protocol`: 1,679 repos | Interview "protocol" in structured interviewing *(unconfirmed)* | None | A wire format between programs | Fine | Strong "followed" signal | In agent vocabulary it means machine-to-machine; engineers will read MCP |
| **Discipline** | followed | 0 | `agent-discipline`: 83 repos, including small ones using it for exactly this (`SpinaBuilds/agent-discipline`: "operating discipline of a coding agent's config", 3 stars) | HR: "progressive discipline", a corrective process ending in termination ([SHRM](https://shrm.org/topics-tools/tools/policies/progressive-discipline-policy)) | None | Punishment; an academic field; a job family | Fine | Says "held to consistently" | HR sense is negative, and recruiters read HR |
| **Doctrine** | followed | 0 | Doctrine is "home to several PHP libraries primarily focused on database storage and object mapping" ([Doctrine](https://www.doctrine-project.org/)). Wardley Mapping uses "doctrine" for universal principles (secondary sources only *(unconfirmed)*). `agent-doctrine`: 15 repos. | None found | None | Dogma; military or religious rules; a PHP ORM | Static | Rare in agent tooling | Rigid tone; contradicts "refined over time" |
| **Craft** | refined | 0 | **Craft Agents** (craft.do): an open-source agent app "built with the Claude Agent SDK and the Pi SDK" (7.3k stars) ([repo](https://github.com/craft-ai-agents/craft-agents-oss)). Software Craftsmanship manifesto ([site](https://manifesto.softwarecraftsmanship.org/); its text was not retrieved). `agent-craft`: 463 repos. | None found | None | The Craft docs app; Craft Agents; a hobby | Fine | Warm; "refined by skill" | Near-collision with a Claude-SDK agent product of the same name |
| **Kata** | refined | 0 | **Kata Containers**: "an open source container runtime, building lightweight virtual machines" ([Kata](https://katacontainers.io/)), the kind of sandbox #11 leaves open. `agent-kata`: 77 repos. | None found | None | A coding exercise (code kata *(unconfirmed)*); a container runtime | Fine: katas are practiced routines, and Toyota Kata ties them to continual improvement ([Wikipedia](https://en.wikipedia.org/wiki/Toyota_Kata); [LEI lexicon](https://www.lean.org/lexicon/Kata)) | Exactly "a routine refined by practice" | Exotic for recruiters; sandbox-runtime collision |
| **Standard work** | refined | 0 | None found | Lean: standardized work is the baseline that ongoing kaizen improves ([LEI lexicon](https://www.lean.org/lexicon/standardized-work)) | None | Factory procedures; "a standard" | Fine | Built-in "refine the baseline" | Two generic words; manufacturing tone |
| *Charter* (comparison) | designed | 0 (prior note) | Spec Kit's "constitution" is its cousin (prior note) | "Team charter" (prior note) | None | A founding document written once | Static | Plain; managers know it | Doesn't hint at Skills |
| *Working agreement* (comparison) | followed | 0 (prior note) | A section heading in Codex's example AGENTS.md (prior note) | Employment contract *(analysis)* | None | Norms only; a contract | Fine | Says "how we work together" | Narrower than the layer |
| *Carry-on* (comparison) | themed | "What carries over from your setup" (prior note) | "CarryOn" agent-context runtime paper (prior note) | None | Fits the suitcase metaphor | A small separate bag | Fine | Ties to the brand | "Carry on" (continue) is ambiguous in agent prose |
| *Agent layer* (comparison) | plain | Not checked this run | Not checked this run | Not checked | #37 uses it as the working term | A software layer in an architecture | Fine | Descriptive; zero learning cost | Not a name; "layer" suggests code |

**Considered and not proposed:**
- **Routine**: Claude Code's scheduled tasks live at `/docs/en/routines` and were formerly called routines (165× "routines" in the docs).
- **Compact**: `/compact` (428 matches).
- **Code of practice**: long, and its legal sense was not checked.
- **Regimen, ritual, covenant**: tone.

**Qualified forms.** "Agent practice" and "working practice" read less like interview practice than bare "Practice" *(analysis)*. "Agent method" is still code-ambiguous.

### 2c. Lenses (`docs/influences.md`) *(analysis)*

- ***Domain-Driven Design*** (one word, one meaning) counts against **Practice** unless **Competency**'s "a practice" is reworded. It counts against **Method** because the code already owns the word. **Way of working** is the only seed with no in-repo meaning.
- **The Microsoft Writing Style Guide** (plain, concise) favors **Practice** and **Way of working** over the themed or exotic words (Kata, Doctrine, Carry-on).
- **Matt Pocock's method** (shared language, lean docs) wants a word that agents read correctly without the glossary. "Protocol" and "Craft" fail that test, because agents know MCP and Craft Agents.
- **A possible new lens, not proposed as a row yet:** the Essence standard gives a sourced vocabulary for the layer and its parts. It would earn a row only if the User adopts its practice / method / way-of-working split.

*(analysis)* The front-runners are **Practice** (best ring; two in-repo collisions to fix), **Way of working** (best sourced fit; clumsy as a proper noun) and **Method** (exact fit; code collision). A hybrid would also work: **Way of working** as the glossary term, with **practices** as its parts, or **Practice** as the term with **Competency** reworded.

---

## 3. [BUNDLE]: everything beside the layer

**First, does talk need a word?** #37 already decided: "No word for the middle bundle unless talk needs one." *(analysis)* Every bundle item (schemas, CLI, guards, prose style) sits in `packages/`, so "the packages" names it with no coinage. Career questions and the mock store sit in `content/` and are not part of the bundle.

| Candidate | Collisions | Might wrongly seem to cover | Scales | Pros | Cons |
| - | - | - | - | - | - |
| **No word / "the packages"** | None | Any future package, including app-specific libraries | As packages grow, "the packages" grows with them, which may blur the bundle | Zero coinage; matches the folder | Stops being precise once packages unrelated to records arrive |
| **Tooling** | create-t3-turbo's `tooling/` means shared lint and tsconfig configs ([repo](https://github.com/t3-oss/create-t3-turbo)); Turborepo puts tooling under `packages/` ([Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository)); 24× in Claude Code docs | Lint and build configs only | Fine | Plain | Undersells the schemas and CLI; collides with a folder convention |
| **Toolchain** | 11× in Claude Code docs, mostly language toolchains *(analysis)* | Compilers and build tools | Fine | Plain | Same as Tooling, stronger |
| **Core** | Claude Code mods use `tier: 'core'` for "Claude Code's own requests" ([docs export](https://code.claude.com/docs/llms-full.txt)) | The essential center, which would demote the layer | Poorly: everything claims to be core | Short | Vague; implies the layer is not core |

*(analysis)* "No word" fits #37's rule best. Revisit if a sentence ever needs to contrast the bundle with both the layer and the apps.

---

## 4. [SCHEMAS]: Record kind definitions

| Candidate (`packages/…`) | Collisions | Might wrongly seem to cover | Pros | Cons |
| - | - | - | - | - |
| **`schemas`** | Generic (452× in Claude Code docs). Astro: "Schemas enforce consistent frontmatter… through Zod validation" ([Astro](https://docs.astro.build/en/guides/content-collections/)), a close analogy. | Database schemas; JSON Schema files only | Conventional; matches the glossary ("a schema defines a record kind") | Generic; hides the domain term |
| **`record-kinds`** | 0× in Claude Code docs; npm `record-kinds` unclaimed (404) | Nothing beyond its job | Matches the glossary term exactly (DDD) | Longer; reads oddly as an import path (`@career-suitcase/record-kinds`) |
| **`kinds`** | **kind** is "a tool for running local Kubernetes clusters using Docker container 'nodes'" ([kind](https://kind.sigs.k8s.io/)) | Kubernetes | Short; the glossary says "Kind alone always means a record kind" | Infra collision; vague outside the glossary |
| **`records`** | None found | **The Records themselves**, i.e. the User's private data (glossary: a Record is "one file of the User's private data") | Short; domain word | Wrongly signals that private data lives in the public repo; a reader may think it leaks |

*(analysis)* The front-runners are `record-kinds` (domain-exact) and `schemas` (conventional). Avoid `records`.

---

## 5. [CLI]: `check` and `new <kind>`

The package folder and the command name are separate choices.

| Candidate | Collisions | Might wrongly seem to cover | Pros | Cons |
| - | - | - | - | - |
| folder **`cli`**, bin TBD | None as a folder | Any CLI for any app | Monorepo convention | Says nothing about the domain |
| bin **`suitcase`** (`suitcase check`, `suitcase new job-opportunity`) | npm `suitcase` is taken by a placeholder ([npm](https://www.npmjs.com/package/suitcase)), so it needs scoped publishing; Suitcase Fusion is a font manager (§1) | Fonts; luggage | Short; carries the brand into every command | Needs a scoped package name; mild app collision |
| bin **`career-suitcase`** | npm name unclaimed (404) | Nothing | Unambiguous | Long to type |
| folder/bin **`records`** (`records check`, `records new …`) | None found | The Records themselves (see §4) | Reads naturally as commands | Same leak-signal problem as §4 |

*(analysis)* A common shape is folder `cli` with a short bin. `suitcase` fits the brand best of the bins.

---

## 6. [GUARDS]: leak checker, deny/allow lists, agent and git hooks

| Candidate | Collisions | Might wrongly seem to cover | Pros | Cons |
| - | - | - | - | - |
| **`guards`** | TypeScript "type guard" ([TS handbook](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)); Angular: "Route guards are functions that control whether a user can navigate…" ([Angular](https://angular.dev/guide/routing/route-guards)); Claude Code mods have a "built-in guard" ([mods admin](https://code.claude.com/docs/en/plugins/mods/admin#know-what-happens-by-default)) | Type-narrowing helpers; route access control | Already the repo's word ([What guards protect the public repo? (#8)](https://github.com/jknowlesdev/career-suitcase/issues/8), [#20](https://github.com/jknowlesdev/career-suitcase/issues/20), [#21](https://github.com/jknowlesdev/career-suitcase/issues/21), `.claude/hooks/guard-commands.sh`) | In a TypeScript repo, `guards/` may first read as type guards |
| **`guardrails`** | Guardrails AI, an open-source framework for LLM input/output validation ([repo](https://github.com/guardrails-ai/guardrails)); OpenAI Agents SDK guardrails run "alongside your agents" on input/output ([docs](https://openai.github.io/openai-agents-js/guides/guardrails/)); 68× in Claude Code docs | Runtime checks on model output | Familiar to engineers | In agent vocabulary it means validating LLM I/O, not leak and git checks |
| **`hooks`** | Claude Code hooks (6,410× "hook(s)" in its docs); git hooks; React hooks *(analysis)* | Only the hooks | Precise for one part | Covers only part of the package (not the leak checker or lists) |
| **`safeguards`** | 58× in Claude Code docs, plain uses *(analysis: not inspected)* | General security | Rare as a code term | Long; vaguer |

*(analysis)* `guards` is the front-runner: the repo's issues and hook files already use it, and the type-guard reading fades once the folder holds hooks. A compound such as `leak-guard` would sharpen it, but it covers only one part.

---

## 7. [PROSE]: Vale house style

Vale's own model: "A rule is one file, and a style is a directory of them, kept under the StylesPath." Its docs example layout has `styles/House/` beside `styles/Microsoft/`. Packages installed with `vale sync` land in the same path ([Vale styles](https://docs.vale.sh/topics/styles)).

| Candidate | Collisions | Might wrongly seem to cover | Pros | Cons |
| - | - | - | - | - |
| **`prose`** | 17× in Claude Code docs, plain uses; proselint is a known prose linter *(unconfirmed)* | Any writing content | Short; names the domain (prose, not code) | Doesn't say "linting" or "style" |
| **`house-style`** | 0× in Claude Code docs; Vale's example style is named `House` | An editorial guide for people | Matches `AGENTS.md`'s **House style** rule and Vale's own example | Two words |
| **`vale-style`** / **`vale`** | 0× in Claude Code docs | Vale itself (the binary) | Says exactly what it is | Ties the name to one tool; renaming if the linter changes ([#23](https://github.com/jknowlesdev/career-suitcase/issues/23) picked Vale) |
| **`style`** | Claude Code **output styles** (Teaching mode is one); CSS | The output style; CSS | Short | Direct collision with the layer's own output style |

*(analysis)* The front-runners are `prose` (short) and `house-style` (matches the existing rule name). Avoid `style`.

---

## 8. [CONTENT]: public Career questions plus a fictional mock store

The #11 input from #34 asks for `career-questions/` "unless its parent already says career" ([#11 comment](https://github.com/jknowlesdev/career-suitcase/issues/11)).

| Candidate (container) | Collisions | Might wrongly seem to cover | Scales | Pros | Cons |
| - | - | - | - | - | - |
| **`content/`** | Astro "content collections" (schema-checked Markdown) ([Astro](https://docs.astro.build/en/guides/content-collections/)), a helpful analogy | Website copy | Good: more question sets and stores slot in | Plain; the analogy is accurate | Generic |
| **`examples/`** | Top-level `examples/` in turborepo, next.js and nx holds runnable sample projects (§0) | Code examples | Fine | Says "not real data" | Clashes with the convention's meaning |
| **`fixtures/`** | Playwright: "Test fixtures are used to establish the environment for each test" ([Playwright](https://playwright.dev/docs/test-fixtures)) | Test-only data | Poor for Career questions (they are product content) | Good for the mock store alone | Wrong for Career questions |
| **`library/`** | None checked | Code libraries (`libs/` in Nx) | Fine | Suggests a curated collection | Near-collision with Nx `libs/` |

**Sub-folder names (within whichever container):**
- **`career-questions/`**: fits #11's rule, since no container above says career.
- **Mock store**: `mock-store/`, `sample-store/` or `demo-store/`. *(analysis)* `demo-store` ties it to the showcase app. `mock-store` matches the working term. All three echo the glossary's **Private store** and make clear this one is fake.

*(analysis)* Avoid `public/`: it is a web-framework static folder, and it would blur the glossary's **Exposure** "public".

---

## 9. [APPS]: a showcase web app now, more later

| Candidate | Collisions | Might wrongly seem to cover | Scales | Pros | Cons |
| - | - | - | - | - | - |
| **`apps/`** | Turborepo, Nx and create-t3-turbo convention (§0) | Mobile apps only | Best: holds web apps, Java services, more | Every monorepo reader knows it | None notable. *(analysis: the glossary avoids "application" for Job opportunity, but `apps/` is code-side)* |
| **`demos/`** | 26× "demo(s)" in Claude Code docs | Throwaway samples | Fits #11's multi-stack portfolio demos | Honest for practice demos | Undersells the real portfolio app |
| **`showcase/`** | 0× in Claude Code docs | Only the portfolio | Poor: a second, non-showcase app doesn't fit | Names the purpose for recruiters | Doesn't scale |
| **`sites/`** | None checked | Websites only | Poor for a Java service | Plain | Too narrow |

*(analysis)* `apps/` is the clear front-runner. It scales, and it pairs with `packages/`.

---

## 10. [PROCESS-DOCS]: `docs/agents/`

**The load-bearing fact.** `setup-matt-pocock-skills` "records the answers as markdown files under `docs/agents/`", and the skills "read `docs/agents/issue-tracker.md` at run time and do what it says" ([setup doc @3de4df8](https://github.com/mattpocock/skills/blob/3de4df8e14780aa3dfac669b27d0cc432766d1ef/docs/engineering/setup-matt-pocock-skills.md)). This repo's three files (`domain.md`, `issue-tracker.md`, `triage-labels.md`) are exactly those outputs.

| Candidate | Collisions | Might wrongly seem to cover | Pros | Cons |
| - | - | - | - | - |
| **`docs/agents/`** (keep) | Claude Code's `.claude/agents/` holds subagent definitions *(analysis: a reader may confuse the two)* | Subagent definitions | The installed Skills look here; no change cost | Name says "for agents" even though the User reads it too |
| **`docs/<layer-word>/`** (e.g. `docs/practice/`) | Inherits the layer word's collisions | Only the layer | Ties folder and term together | Breaks the Skills' fixed path unless they are re-pointed |
| **`docs/process/`** | None checked | Business process docs | Plain | Breaks the Skills' path |
| **`contributing/`** (top-level) | next.js has a top-level `contributing/` (core, docs, repository, turbopack) ([next.js](https://github.com/vercel/next.js/tree/canary/contributing)) | Guidance for outside contributors | Recognizable on GitHub | Wrong audience: this is a one-User repo; breaks the Skills' path |

*(analysis)* Keep `docs/agents/`. Any rename has to re-point the installed Skills, which the upstream tool owns.

---

## Cross-slot note: do the names read as one set? *(analysis)*

- **A plain skeleton plus one term.** The likely folder set is all conventional: `apps/`, `packages/`, `content/`, `docs/`. Engineers skimming the repo read it at once. Only [LAYER] is a coined term, and it lives in the glossary, not the tree. That matches #37's rule: name the layer, leave the rest plain.
- **Package names read as a domain set when they use glossary words.** `@career-suitcase/record-kinds`, `…/cli`, `…/guards`, `…/house-style` (or `…/prose`) read as one product. `schemas` and `prose` are the more generic picks.
- **One brand touchpoint is enough.** A bin named `suitcase` carries the brand into daily use. A themed layer word (Carry-on) would add a second metaphor.
- **The layer word and its neighbors.**
  - If the layer is **Practice**, avoid "practice" anywhere else: #11's practice projects, interview practice in Career answers, and **Competency**'s wording.
  - If it is **Way of working**, its parts are naturally "practices", which matches the Essence vocabulary.
  - If it is **Method**, expect confusion in code review.
- **Singular and plural.** `apps`, `packages`, `schemas`, `guards` are plural collections. `cli`, `prose`, `content` are mass nouns. This mix is normal in monorepos (create-t3-turbo has `api`, `auth`, `db`, `ui` beside `apps`, `packages`), so it is not a coherence problem.

---

## Could not check

- **PMI Disciplined Agile pages** returned 403. The "WoW" details rest on search excerpts plus the O'Reilly book listing.
- **The Software Craftsmanship manifesto** page text did not load (only its title).
- **Wardley's "doctrine"**: only secondary sources were found.
- **Code kata**: not traced to a primary source.
- **Job titles** such as "practice lead", corporate "new ways of working", and "[X] Method" coaching brands: *(unconfirmed)*.
- **"Agent layer"** got no external collision check this run.
- **"safeguards"**: the 58 Claude Code docs hits were counted, not read.
- **GitHub repo counts** match name tokens, not phrases. They are a rough proxy.
- **Trademark registers** were not searched.
- **The Essence PDF** was read via text extraction. Quotes come from its Terms and Definitions section and the §8 Way-of-Working alpha; page numbers were not recorded.
