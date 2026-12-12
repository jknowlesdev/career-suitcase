# Coding standards

How code in career-suitcase is written. `/code-review` checks each change against this file; `tsconfig.json` enforces the compiler rules (erasable syntax only, strict types) and is not repeated here.

Each rule names where it was decided:

- [Spec: step 1, the Job opportunity happy path on demo data (#49)](https://github.com/jknowlesdev/career-suitcase/issues/49)
- [Cutover: notes Vault onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66), step 2

## Modules

- **Modules return results; CLI wrappers print.** A module returns structured values (a `Problem` list, `{ ok, … }`); only the scripts in `src/cli/` print and set the exit code. (#49, story 36)
- **One result shape.** A refusal is reported as a `Problem`, the same shape a check returns. (#49, story 37)
- **The records module names no kind.** What belongs to one Record kind lives in that kind's module under `src/schemas/`. (#49, story 38)
- **Pass time in.** A module takes `today` as a parameter and never reads the clock. (#49)
- **Ids that callers match on come from one typed list,** such as rule ids; code uses the typed id, so a typo fails `pnpm typecheck`. (#66)

## Names

- Domain names come from `GLOSSARY.md`.
- Field and state names are snake_case (`last_contact`); file, kind and rule ids are kebab-case (`demo-academy`, `job-opportunity/v1`, `schema-missing`). (#49)

## Tests

- **Test through the interface.** Tests call `createRecord` and `checkRecords` and assert on what they return and the files they write, never on internals. (#49)
- **One broken thing per case.** A failing case copies the demo store, changes one thing, and expects one Problem; every rule id has a case. (#49, #66)
- **Fixed dates.** Tests pass a fixed `today`. (#49)
