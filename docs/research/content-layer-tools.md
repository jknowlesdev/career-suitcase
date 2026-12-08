# Content layer survey: build on a tool or write our own?

Date checked: 2026-12-08. Primary sources only (npm registry, GitHub repos and their source, official docs). Download counts are npm last-week figures for 2026-12-01 to 2026-12-07. "Unverified" means I could not confirm it from a primary source.

## Comparison

| | Velite | content-collections | Astro content collections | Contentlayer / Contentlayer2 | zod-matter (front matter + Zod) |
|---|---|---|---|---|---|
| Latest release | 0.4.0, 2026-06-17 ([npm](https://registry.npmjs.org/velite)) | core 0.15.5, 2026-12-02 ([npm](https://registry.npmjs.org/@content-collections/core)) | astro 7.4.14, 2026-12-01 ([npm](https://registry.npmjs.org/astro)) | contentlayer 0.3.4, 2023-06-29; contentlayer2 0.5.8, 2025-05-03 ([npm](https://registry.npmjs.org/contentlayer2)) | 0.1.3, 2025-10-16 ([npm](https://registry.npmjs.org/zod-matter)) |
| License, popularity | MIT; 826 stars ([GitHub](https://github.com/zce/velite)); 93.8k/wk | MIT; 1,205 stars ([GitHub](https://github.com/sdorra/content-collections)); 260.7k/wk | MIT on npm (GitHub reports NOASSERTION); 64.6k stars ([GitHub](https://github.com/withastro/astro)); 13.6M/wk | MIT; 3.5k and 425 stars ([contentlayer](https://github.com/contentlayerdev/contentlayer), [contentlayer2](https://github.com/timlrx/contentlayer2)); 19k and 83k/wk | MIT; 30 stars ([GitHub](https://github.com/HiDeoo/zod-matter)); 2.1k/wk |
| Maintained now? | Active: last push 2026-11-30, but last release 6 months ago | Active: release 6 days ago | Very active | Contentlayer: no. README says "no longer maintained due to lack of funding" ([README](https://github.com/contentlayerdev/contentlayer/blob/main/README.md)). Contentlayer2: last release and last push 2025-05-03, so dormant | Dormant (last push 2025-10-16), tiny wrapper |
| Standalone from a Node script or CLI | Yes. `velite` CLI and `build(options)` ([API docs](https://github.com/zce/velite/blob/main/docs/reference/api.md)). Needs a `velite.config.*` file and writes generated output (default `.velite`, `public/static`) ([config.ts](https://github.com/zce/velite/blob/main/src/config.ts)) | Yes. `createBuilder(configPath)` plus a CLI package (`@content-collections/cli` 0.1.10) ([builder.ts](https://github.com/sdorra/content-collections/blob/main/packages/core/src/builder.ts)). Needs a config file and writes generated files to `.content-collections/` | No documented way. Collections are read through the `astro:content` virtual module inside an Astro/Vite build ([docs](https://docs.astro.build/en/guides/content-collections/)). Docs never describe use outside a site build (unverified that it is impossible) | Needs its own CLI/plugin pipeline; defunct or dormant, so not considered further | Yes. Plain function calls, no config, no output files ([README](https://github.com/HiDeoo/zod-matter#readme)) |
| Zod | Vendored copy of the Zod 3 architecture (`ZodType._parse`, `_def`) under `src/schemas/zod`, re-exported as `s`/`z`. Not Zod 4; exact version unverified ([source](https://github.com/zce/velite/tree/main/src/schemas/zod), [docs](https://github.com/zce/velite/blob/main/docs/guide/define-collections.md)) | Any Standard Schema library; Zod is only a devDependency (`^4.1.11`), so you bring your own, Zod 4 works ([package.json](https://github.com/sdorra/content-collections/blob/main/packages/core/package.json), [config docs](https://github.com/sdorra/content-collections/blob/main/docs/configuration.mdx)) | Zod 4, via `astro/zod` ([docs](https://docs.astro.build/en/guides/content-collections/); `zod ^4.6.7` dependency on [npm](https://registry.npmjs.org/astro)) | Not Zod: own `defineDocumentType` field types (no zod dependency on [npm](https://registry.npmjs.org/@contentlayer2/core/latest)) | Peer `zod >=3.0.0` and `gray-matter` ([npm](https://registry.npmjs.org/zod-matter/latest)); Zod 4 compatibility untested by me (unverified) |
| Custom per-file rules (file name pattern, id == file name, required body section) | Schema `transform`/`superRefine` get file info through `context().file` (path, content) ([custom-schema](https://github.com/zce/velite/blob/main/docs/guide/custom-schema.md)). So id == file name and body checks are possible inside a collection schema, but one schema per collection fixes the kind by folder pattern, not by the `schema:` front matter line | Schema validates front matter plus `content` (body) ([config docs](https://github.com/sdorra/content-collections/blob/main/docs/configuration.mdx)). `_meta` (file name, path) is added after validation, so file-name rules go in `transform`, not the schema ([config.ts](https://github.com/sdorra/content-collections/blob/main/packages/core/src/config.ts)). Same folder-pattern problem for choosing the kind | Zod per collection; `glob()` loader with a `base` path; kind chosen by collection, not by front matter | n/a | None. You get parse plus a thrown `ZodError`; every other rule is your code |
| Error reporting | Messages carry file path and property path, logged as warnings by default; `strict: true` throws and stops ([build.ts](https://github.com/zce/velite/blob/main/src/build.ts), [API](https://github.com/zce/velite/blob/main/docs/reference/api.md)). Programmatic structured access: unverified (messages are vfile messages in source) | Failed documents are dropped and an event `transformer:validation-error` carries a `TransformError` (type, message string) ([transformer.ts](https://github.com/sdorra/content-collections/blob/main/packages/core/src/transformer.ts)). Structured per-issue data is flattened into a message string | Build-time errors printed by Astro | n/a | Throws `ZodError`, which has structured `issues` with path and message |
| Raw Markdown body | Yes: `s.raw()` returns the raw body ([schemas](https://github.com/zce/velite/blob/main/docs/guide/velite-schemas.md)). `s.markdown()` renders HTML | Yes: `content` is the raw body string for `frontmatter` parser ([parser.ts](https://github.com/sdorra/content-collections/blob/main/packages/core/src/parser.ts)) | Yes through the entry `body` (docs not re-verified) (unverified) | n/a | Yes: gray-matter result `content` |
| Folder outside the project root | Probably. `root` is `resolve(cwd, root)`, so an absolute path works ([config.ts](https://github.com/zce/velite/blob/main/src/config.ts)). Not tested | Probably. Directories are `path.join(baseDirectory, directory)` where baseDirectory is the config file's folder, so `../../vault` works; an absolute path would not ([collector.ts](https://github.com/sdorra/content-collections/blob/main/packages/core/src/collector.ts)). Not tested | `glob()` `base` described as any filesystem path; examples all inside `src/` (unverified) | n/a | Yes, you pass file contents or paths yourself |
| Scaffolding | None | None | None (`astro add`/templates are site scaffolds) | None | None |
| Fit for our case | Wrong shape: a site-data build tool that emits JSON, vendors Zod 3, and defaults to warn-not-fail | Closest, but still a build step with generated output and string errors; schema runs before file name is known | Not usable without an Astro build | Dead or dormant; skip | Thin and stale; saves about 10 lines over gray-matter + `schema.safeParse` |

## Front matter parsers (the layer we would write against)

| Package | Latest | Notes |
|---|---|---|
| `@11ty/gray-matter` | 3.0.0, 2026-07-29; 1.56M/wk ([npm](https://registry.npmjs.org/@11ty/gray-matter)) | Maintained fork of gray-matter; content-collections depends on it. Returns `data` and raw `content` |
| `gray-matter` | 4.0.3, 2021-04-24; 16.1M/wk ([npm](https://registry.npmjs.org/gray-matter)) | Original; last release 2021, repo last pushed 2025-06-14 ([GitHub](https://github.com/jonschlinkert/gray-matter)). Very widely used but not actively released |
| `vfile-matter` | 5.0.1, 2025-03-19; 2.36M/wk ([npm](https://registry.npmjs.org/vfile-matter)) | Fits if the later remark step shares a vfile. Not otherwise needed |
| `yaml` | dependency of content-collections ([npm](https://registry.npmjs.org/@content-collections/core/latest)) | Alternative: split the `---` block yourself and parse with `yaml` for line/column errors (judgment) |

## Scaffolding from a schema

Nothing maintained scaffolds a Markdown file from a Zod schema end to end.

- Zod 4 has native JSON Schema output, `z.toJSONSchema()` ([Zod docs](https://zod.dev/json-schema)). `zod-to-json-schema` is no longer maintained since November 2025 and tells users to move to Zod 4 ([README](https://github.com/StefanTerdell/zod-to-json-schema#notice-of-deprecation)).
- `zod-empty` 2.2.1 (2026-08-12, zod 4.x peer, 20.4k/wk) generates minimum data from a Zod schema ([npm](https://registry.npmjs.org/zod-empty)). Possible for blank required fields; it would not know our first status, id or History line. Whether it handles literals, enums and `.default()` the way we want: unverified.
- `zod-defaults` 0.2.3 (2025-10-13), same idea, form-oriented ([npm](https://registry.npmjs.org/zod-defaults)).
- `json-schema-faker` 0.6.4 (2026-11-08, 1.29M/wk) generates fake data from JSON Schema ([npm](https://registry.npmjs.org/json-schema-faker)). Random output; wrong tool for blank templates.
- File template generators: `plop` 4.0.5 (2026-01-22, 2.19M/wk, 7.7k stars) ([npm](https://registry.npmjs.org/plop), [GitHub](https://github.com/plopjs/plop)) and `hygen` 6.2.11 (2022-09-07, last push 2024-07-09) ([npm](https://registry.npmjs.org/hygen), [GitHub](https://github.com/jondot/hygen)). They template files from prompts; they do not read Zod. Plop is maintained but adds a prompt/template layer we do not need for one scaffold function.

## Related, for the later steps

- `remark-lint-frontmatter-schema` validates front matter against JSON Schema as a remark-lint rule, but last released 2023-10-15 (3.15.4, 77.8k/wk) ([npm](https://registry.npmjs.org/remark-lint-frontmatter-schema)). Not needed if Zod validates front matter and remark only checks body structure.
- Standard Schema (the spec content-collections uses) lets a validator accept Zod, Valibot or ArkType ([standard-schema](https://github.com/standard-schema/standard-schema)). Useful only if we want the loader to stay schema-library neutral (judgment).

## Recommendation

Write our own on Zod 4 plus a front matter parser. Do not build on Velite, content-collections, Astro or Contentlayer.

Why (judgment, from the table):

1. All the maintained candidates are build tools for a site: a config file, generated output files, a warn-and-continue error model. We need a library function that returns problems as data and runs from a pre-commit hook on an outside folder.
2. Every one picks the kind by collection (folder or glob pattern). We pick it from the `schema:` line in each file and must fail on a missing or unknown one. That check sits outside what these tools model.
3. None gives us file-name rules or the `id == file name` rule in the schema stage, and none scaffolds.
4. Zod 4 support is clean only in content-collections and Astro. Velite vendors Zod 3 code.

What we write ourselves:

- Finder: walk the declared Record folders (or the given paths), read each file.
- Parse: `@11ty/gray-matter` (maintained) or split the front matter and use `yaml`; gives `data` and raw body.
- Kind lookup: read `schema:`, look it up in the closed list of `src/schemas/` files, report unknown or missing.
- Validation: `schema.safeParse(data)`; map `error.issues` (path, message) into `{ path, rule, message }` problems. Add `.superRefine` or a separate pass for naming rule, `id == file name`, status list, and the `## History` section check.
- Scaffold: a function that builds front matter from the kind's schema (hand-written per-kind defaults plus `zod-empty` or `z.toJSONSchema()` if it saves code), a naming-rule function, required body headings, a dated History line, and a duplicate-id check.
- Link checks, Vale and remark later hook in as extra passes over the same loaded Records.

Smallest dependency set: `zod`, `@11ty/gray-matter` (or `yaml`), nothing else. Optional: `zod-empty` for blank fields, after trying it on one real kind.

Closest runner-up if we later want a build-time data layer: content-collections, since it accepts Zod 4 through Standard Schema and is actively released.

## Unverified items

- Velite's exact vendored Zod version and whether its issues are programmatically accessible (not just logged).
- Whether either Velite or content-collections accepts an absolute or outside-the-project content folder in practice (read from source only, not run).
- Astro: raw body field name, and any undocumented standalone use of the content layer.
- `zod-matter` and `zod-empty` behavior with our Zod 4 schemas (not run).
- Contentlayer2 repo activity after 2025-05-03 beyond the npm and GitHub push dates.
