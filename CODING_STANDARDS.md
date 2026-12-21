# Coding standards

How code in career-suitcase is written. `/code-review` checks each change against this file; `tsconfig.json` enforces the compiler rules (erasable syntax only, strict types) and is not repeated here.

Each rule ends with the ticket where it was decided, linked. A rule that follows an accepted convention links it; a rule that departs from one names it and says why. Conventions still being decided live in [Conventions for career-suitcase's code: what they are, what enforces them, what code review checks (#64)](https://github.com/jknowlesdev/career-suitcase/issues/64); a new rule starts there.

## Modules

- **Modules return results; CLI wrappers print.** A module returns structured values (a `Problem` list, `{ ok, … }`); only the scripts in `src/cli/` print and set the exit code. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), story 36)
- **One result shape.** A refusal is reported as a `Problem`, the same shape a check returns. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), story 37)
- **The notes module names no kind.** What belongs to one Note kind lives in that kind's module under `src/notes/kinds/`. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), story 38)
- **Pass time in.** A module takes `today` as a parameter and never reads the clock. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49))
- **Ids that callers match on come from one typed list,** such as rule ids; code uses the typed id, so a typo fails `pnpm typecheck`. ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- **An entry file only exports.** A module's `index.ts` holds its exports and one comment on what the module is for. The logic lives in files named for the one thing each holds (`load.ts` holds `load`, `rules.ts` the rules, `note-kind.ts` the `NoteKind` type), never in one named after the module, so a name predicts its file; files inside a module import each other directly, never through its `index.ts`. ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66), [#99](https://github.com/jknowlesdev/career-suitcase/issues/99))
- **Generalize when reuse is clear and cheap.** When code is written for one case of something that has others (a rule that names `History`, though it fits every declared section), write it for all of them, as long as that costs about the same code and breaks no other rule here. Reuse is clear when the other cases exist now or a ticket plans them; an abstraction for cases that only might come still waits for them (**A second caller extracts**; `/code-review`'s Speculative Generality smell). Write only the one case when the general form would do something unwanted, and say why in a comment. ([#99](https://github.com/jknowlesdev/career-suitcase/issues/99))

## Where knowledge lives

Why: a second copy of one piece of knowledge drifts from the first, and every later change has to find every copy; that drift is how software rots. Deep modules and DRY agree: DRY says where knowledge lives (one place), a deep module says how it is reached (a small interface). Sources: DRY, *The Pragmatic Programmer*; deep modules, *A Philosophy of Software Design* ([`docs/influences.md`](docs/influences.md)); seams and adapters, the [`codebase-design` Skill](.agents/skills/codebase-design/SKILL.md).

- **Knowledge lives once.** Each piece of knowledge (a file format, a rule, a folder layout) has one home module, and other code calls it. ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- **A second caller extracts.** When new code needs knowledge another module keeps private, the same PR moves it behind that module's interface or a new one. This is about callers; a seam for swappable implementations still waits for its second adapter. ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- **A deferred move is backed.** Moving it in a later PR is fine when the PR says why now is the wrong time, and both the code comment and the ticket's plan name that ticket and step. ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66))

## Names

- Domain names come from `GLOSSARY.md`; design terms (module, interface, implementation, seam, adapter, depth) come from the [`codebase-design` Skill](.agents/skills/codebase-design/SKILL.md). A design term used alone means the Skill's sense, as in "note-parts' interface". When another sense is meant, name it: "TS `interface`" for the TypeScript keyword, "the file" for one `.ts` file (never "module"). ([#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- Field and state names are snake_case (`last_contact`); file, kind and rule ids are kebab-case (`demo-academy`, `job-opportunity/v1`, `schema-missing`). ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49))
- Follow TypeScript's naming conventions: values camelCase (`noteKinds`, `jobOpportunity`), types PascalCase (`Note`, `NoteKind`). A module-level hardcoded value the code depends on (a magic number, string or pattern), named once so it is explained and found in one place, is CONSTANT_CASE (`NOTE_FOLDER`, `HISTORY_LINE`), as [Google's TypeScript style guide](https://google.github.io/styleguide/tsguide.html) allows; other module-level values, such as data, collections and computed values, are camelCase (`kindIds`, `demoStoreDir`). A Zod schema follows Zod's: PascalCase, named after its inferred type (`const JobOpportunity = z.object(…)`; `type JobOpportunity = z.infer<typeof JobOpportunity>`). Use `interface` for an object shape and `type` for a union, mapped or derived type. ([#72](https://github.com/jknowlesdev/career-suitcase/issues/72))
- Names are full words (`kind`, `noteKind`, `kindId`), never abbreviations (`k`, `nk`), unless the long form makes a line hard to read. A type parameter follows TypeScript's own single letters only in their own sense (`T` a type, `K` a key, `V` a value). ([#99](https://github.com/jknowlesdev/career-suitcase/issues/99))

## Formatting

`/code-review` checks these rules; no tool does, for three reasons. ([#73](https://github.com/jknowlesdev/career-suitcase/issues/73))

- **A formatter would undo the union rule.** Prettier 3.10.3 and Biome 2.6.11 both pull a multi-line union onto one line and drop its parentheses (see it with `pnpm dlx prettier@3.10.3 src/notes/save.ts`), and Prettier adds no options for such cases: "Prettier has a few options because of history. But we won't add more of them." ([Option Philosophy](https://prettier.io/docs/option-philosophy))
- **Linters have handed formatting to formatters.** ESLint deprecated its formatting rules, semicolons among them, in v8.53.0 ([ESLint blog](https://eslint.org/blog/2023/10/deprecating-formatting-rules/)), and typescript-eslint says: "We recommend against using ESLint for formatting." ([What About Formatting?](https://typescript-eslint.io/users/what-about-formatting))
- **Typed linting doesn't support our TypeScript yet.** typescript-eslint 8.76.0 supports TypeScript `>=4.8.4 <6.1.0` ([Dependency Versions](https://typescript-eslint.io/users/dependency-versions)); this repo runs 7.

Revisit when review keeps missing a rule: a pre-commit check for that one rule comes first, the "hook for a mechanical check" that `AGENTS.md` prefers.

- Every statement ends with a semicolon, never relying on automatic semicolon insertion, as [Google's TypeScript style guide](https://google.github.io/styleguide/tsguide.html#automatic-semicolon-insertion) requires.
- Strings use single quotes, with any single quote inside escaped (`'the store\'s Notes'`). A string built from values, or one that spans lines, is a template literal, never `+` concatenation ([Google's TypeScript style guide](https://google.github.io/styleguide/tsguide.html#template-literals)). This follows Google's base rule for quotes ([single quotes](https://google.github.io/styleguide/tsguide.html#use-single-quotes)) but not its exception, which allows double quotes to avoid the escape: for now the code keeps one quote type, and #64 holds the choice open. ([#64](https://github.com/jknowlesdev/career-suitcase/issues/64))
- No trailing comma after the last item of a list, object, parameter list or call that spans several lines. This departs from [Google's JavaScript style guide §5.2.1](https://google.github.io/styleguide/jsguide.html#features-arrays-trailing-comma), which asks for one, because JSON allows none ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259#section-5)) and it is the convention the code already follows and its author is used to.
- A union written over several lines is wrapped in parentheses, each member on its own line starting with `|` (`SaveResult`). No accepted convention covers this.

## Tests

- **Test through the interface.** Tests call `load` and `save` and assert on what they return and the files they write, never on internals. The one exception is the test that counts Markdown parses: "parsed once per `load`" can't be seen through the interface, so it spies on `mdast-util-from-markdown` with [`vi.mock(path, { spy: true })`](https://vitest.dev/api/vi#vi-mock), which keeps the real parser. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), [#119](https://github.com/jknowlesdev/career-suitcase/issues/119))
- **One broken thing per case.** A failing case copies the demo store, changes one thing, and expects one Problem; every rule id has a case. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), [#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- **Fixed dates.** Tests pass a fixed `today`. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49))
