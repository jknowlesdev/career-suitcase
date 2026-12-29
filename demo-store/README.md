# Demo store

A fictional, public stand-in for the private store, with the same layout. It is the default store for `pnpm new:note` and `pnpm check:note`, the passing baseline the tests copy, and the data the showcase runs on.

## Rules

- **Made up and written fresh.** Every name, company and detail is fictional, such as Demo Academy, LLC. Scenarios may be patterned on real situations, but no real wording, names, numbers or recognizable combination of details crosses over.
- **Reserved domains only.** Web and email addresses use `example.com`, `example.org`, `example.net` or the `.example` and `.test` top-level domains, which are reserved for documentation and testing (RFC 2606).
- **Always passes the check.** `pnpm check:note` reports no Problems here. Broken cases live in the tests (`src/**/*.test.ts`), which copy this store and change one thing.
- **No schemas here.** The Note kinds and their schemas live in `src/notes/kinds/`.

## Layout

- `job-search/`: a Note folder. Every `.md` file in it is a Note, except in `job-search/views/`.
- Plain folders, which are never checked, sit beside it as the store grows.

## Job opportunities

Each one is there to show something:

| Job opportunity | Stage | Shows |
|---|---|---|
| [Demo Academy, Senior Software Engineer](job-search/companies/demo-academy/demo-academy.opportunity.md) | `drafting` | a tailored Career answer whose claims are cited |
| [Demo Academy, Data Engineer](job-search/companies/demo-academy/demo-academy.data-engineer.opportunity.md) | `drafting` | a second role at one Company; pay the posting doesn't state |
| [Sample Clinic, Full-Stack Engineer](job-search/companies/sample-clinic/sample-clinic.opportunity.md) | `interviewing` | a stage change; three Interview rounds |
| [Example Freight, Platform Engineer](job-search/companies/example-freight/example-freight.opportunity.md) | `skipped` | no Job posting; a skip whose lesson went into [Fit criteria](job-search/fit-criteria.md) |
| [Placeholder Press, Web Developer](job-search/companies/placeholder-press/placeholder-press.opportunity.md) | `applied` | one role posted again, as a second Job posting |
