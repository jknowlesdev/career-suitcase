# Coding standards

How code in career-suitcase is written. `/code-review` checks each change against this file; `tsconfig.json` enforces the compiler rules (erasable syntax only, strict types) and is not repeated here.

Each rule ends with the ticket where it was decided, linked.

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

## Tests

- **Test through the interface.** Tests call `createNote` and `checkNotes` and assert on what they return and the files they write, never on internals. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49))
- **One broken thing per case.** A failing case copies the demo store, changes one thing, and expects one Problem; every rule id has a case. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49), [#66](https://github.com/jknowlesdev/career-suitcase/issues/66))
- **Fixed dates.** Tests pass a fixed `today`. ([#49](https://github.com/jknowlesdev/career-suitcase/issues/49))
