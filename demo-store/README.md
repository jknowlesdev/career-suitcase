# Demo store

A fictional, public stand-in for the private store, with the same layout. It is the default store for `pnpm new:record` and `pnpm check:record`, the passing baseline the tests copy, and the data the showcase runs on.

## Rules

- **Made up and written fresh.** Every name, company and detail is fictional, such as Demo Academy, LLC. Nothing is copied or adapted from real records.
- **Reserved domains only.** Web and email addresses use `example.com`, `example.org`, `example.net` or the `.example` and `.test` top-level domains, which are reserved for documentation and testing (RFC 2606).
- **Always passes the check.** `pnpm check:record` reports no Problems here. Broken cases live in the tests (`src/**/*.test.ts`), which copy this store and change one thing.
- **No schemas here.** The Record kinds and their schemas live in `src/schemas/`.

## Layout

- `job-search/`: a Record folder. Every `.md` file in it is a Record, except in `job-search/views/`.
- Plain folders, which are never checked, sit beside it as the store grows.
