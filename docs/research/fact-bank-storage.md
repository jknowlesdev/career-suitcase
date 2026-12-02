# How should the Fact bank and Impact log be stored?

Researched 2026-12-02 against primary sources: the JSON Resume schema, the Open Badges 3.0 spec, Julia Evans's brag-document post, Obsidian Help (Properties, Bases), Anthropic's Claude docs and engineering blog, the SQLite and SQLCipher docs, the git docs, the git-crypt README and the Zod docs. This file answers the ticket [How should the Fact bank and Impact log be stored?](https://github.com/jknowlesdev/career-suitcase/issues/22), which blocks [Where does the Fact bank live, and should it change?](https://github.com/jknowlesdev/career-suitcase/issues/9).

Terms follow `GLOSSARY.md`. The **Fact bank** is today one Markdown file of about 930 lines. Each entry is an approved career claim with paste-ready wording, a backing source and an interview justification, and the file ends with a "Do not claim" section. An agent reads the whole file at the start of each application-writing session. The **Impact log** is planned: a dated raw-capture log of outcomes plus evidence links, whose reviewed entries are promoted into the Fact bank once the **User** approves them. Both live in the private notes **Vault** (Obsidian, in git). Their format can be defined in this public repo, but their contents are **Sensitive material** and never enter it.

Statements marked *judgement* are this research's reasoning, not a source's claim.

## Summary

- **No public schema fits a vetted claim.** JSON Resume has no id, source, status or justification fields. Open Badges 3.0 has a useful `Evidence` shape. Brag documents have no schema at all. A small custom schema is needed, and it can borrow names from these.
- **Text beats a database on everything that matters here.** Text gives readable git diffs, Obsidian editing, plain file reads for agents, and works with any Vault encryption. SQLite is a binary file: git cannot merge it, diffs need a `textconv` workaround, and an encrypted SQLite file puts a key (a **Secret**) in the agent's path.
- **Whole-file reading is right at this size, with ids added.** About 930 lines is roughly 15k–25k tokens (*estimate*), well inside the context window. Anthropic's guidance for long documents is to put them at the top, tag them with sources, and ground answers in quotes, which suits a whole-file read. A database or retrieval step pays off only once the file stops fitting comfortably.
- **The citation check wants stable ids, not a database.** Give every fact an id such as `F-0042`. Have drafts carry `[F-0042]` markers, and have the TypeScript checker confirm each id exists, is approved and is not on the "Do not claim" list.
- **Recommendation:** structured Markdown checked by a schema. The **Fact bank** stays one Markdown file, with each fact in a fixed shape under a stable id. Each **Impact log** entry becomes its own note with YAML frontmatter, so Obsidian Bases can show a review queue. The schema (Zod, exported to JSON Schema) and the checker live in this public repo; the data stays in the Vault. Leave SQLite out until one of the triggers in [Scale](#5-scale-when-a-database-earns-its-place) is hit.

## 1. Existing schemas and how well they fit

The fields a Fact bank entry needs are wording, source, interview justification, status, and membership of a "do not claim" list. The Impact log needs date, outcome and evidence links.

| Format | What it is | Has id / source / status / justification? | Fit |
| --- | --- | --- | --- |
| JSON Resume | Schema for rendering a résumé | None of them | Poor as storage. Possible as an *output* target. |
| Open Badges 3.0 `Evidence` | Evidence attached to an issued credential | `id` (URL), `narrative`, `name`, `description`, `genre` | A good model for evidence links in the Impact log. Its credential and issuer machinery is unneeded. |
| Brag document (Julia Evans) | A yearly narrative document | No schema | Matches the Impact log's *purpose*, not its structure. |
| Career-claim / "do not claim" format | — | — | No public format found. |

**JSON Resume.** The schema is JSON Schema draft-07. Its sections are `basics`, `work`, `volunteer`, `education`, `awards`, `certificates`, `publications`, `skills`, `languages`, `interests`, `references`, `projects` and `meta`. A `work` item has `name`, `location`, `description`, `position`, `url`, `startDate`, `endDate`, `summary` and `highlights`. `awards` has `title`, `date`, `awarder` and `summary`. Nothing holds an id, a source, a status or a justification. The nearest fields are `url` and free-text `summary`. Every item object sets `"additionalProperties": true`, so extra fields are allowed. [JSON Resume schema.json](https://raw.githubusercontent.com/jsonresume/resume-schema/master/schema.json)

*Judgement:* JSON Resume describes a finished résumé: claims already chosen and grouped by job. The Fact bank is a pool of vetted claims to choose *from*. Extending `work[].highlights` from plain strings into objects would break JSON Resume themes. So JSON Resume is worth keeping in mind only as an export format, perhaps generated from approved facts later.

**Open Badges 3.0.** The spec defines `Evidence` as "Descriptive metadata about evidence related to the achievement assertion". Its properties are:
- `id`: "The URL of a webpage presenting evidence of achievement"
- `narrative`: Markdown describing "the evidence and process of achievement"
- `name`
- `description`
- `genre`
- `audience`

It notes "This class can be extended with additional properties." The spec "aligns with the conventions of the Verifiable Credentials Data Model v2.0", and from this version on an Assertion is also a Verifiable Credential. [Open Badges 3.0](https://www.imsglobal.org/spec/ob/v3p0/)

*Judgement:* Open Badges assumes an issuer signs a claim about a learner, which is the wrong trust model for self-recorded outcomes. Its `Evidence` field names are still a sensible vocabulary for the Impact log's evidence links.

**Brag documents.** Julia Evans recommends "one brag document per year", updated in a "single marathon session every 6 months or every year". The template's headings are Goals for this year, Goals for next year, Projects, Collaboration & mentorship, Design & documentation, Company building, What you learned, and Outside of work. She suggests drawing on pull requests, tickets, launch emails and design docs, and adding "graphs/charts / screenshots". The post defines no fields. Her bar for accuracy is "Just make it sound exactly as good as it is!" [Julia Evans: Get your work recognized: write a brag document](https://jvns.ca/blog/brag-documents/)

*Judgement:* the brag document is narrative and written for a manager. The Impact log is raw capture that feeds a vetted Fact bank. The glossary already tells agents to avoid "brag doc" as a synonym for the Impact log.

## 2. Living in a private git Vault

### Diffs and merges

- **Markdown and YAML** diff line by line. YAML block scalars (`|`) keep multi-line prose as plain lines. *Judgement:* JSON stores multi-line wording as one string with `\n` escapes, so changing one sentence of paste-ready wording shows up as a one-line diff of the whole paragraph. JSON also has no comments. That makes JSON a poor home for data people edit by hand.
- **SQLite** is a binary file to git. Git can show a readable diff of a binary file through a `textconv` program (for example one that runs `sqlite3 file .dump`), but "diffs generated by textconv are *not* suitable for applying", and only `git diff` and the `git log` family use them. A file treated as binary is never merged: git keeps "the version from your branch in the work tree, but leave[s] the path in the conflicted state". [gitattributes](https://git-scm.com/docs/gitattributes) Edits from two devices therefore cannot be merged, only chosen between.

### Editing in Obsidian

- **Properties** are "YAML format at the top of the file". The supported types are Text, List, Number, Checkbox, Date, Date & time and Tags. Nested properties are not supported, and Markdown is not rendered inside properties, because properties are for "small, atomic bits of information". [Obsidian Help: Properties](https://obsidian.md/help/properties)
- **Bases** is a core plugin that "lets you create database-like views of your notes", where you can "view, edit, sort, and filter files and their properties". "All the data in Obsidian Bases is stored in your local Markdown files and their properties." In a table, each row is a file and each column a property. [Obsidian Help: Bases](https://obsidian.md/help/bases) A `.base` file "must be valid YAML". Note properties come from frontmatter, and file properties (such as `file.size`) work for any file. [Obsidian Help: Bases syntax](https://obsidian.md/help/bases/syntax)

*Judgement:* Bases works one note per row. A single-file Fact bank therefore cannot be a Base, while an Impact log with one note per entry can. Long prose such as paste-ready wording or an interview justification belongs in the note body, not in properties: properties are flat and do not render Markdown. Obsidian cannot open a SQLite file at all.

### Backup and encryption at rest

The earlier research [private-vault-hosting](https://github.com/jknowlesdev/career-suitcase/blob/research/private-vault-hosting/docs/research/private-vault-hosting.md) compares options for an encrypted Vault. How each one meets the storage format:

- **Whole-repo encryption** (git-remote-gcrypt, an encrypted disk, restic): the working tree stays plaintext on the machine. All three formats behave as they would unencrypted. Format is neutral here.
- **git-crypt** encrypts chosen files "when committed, and decrypted when checked out". It does not hide file names, commit messages, "the length of a file, or the fact that two files are identical". "Even the smallest change to an encrypted file requires git to store the entire changed file, instead of just a delta." The README calls it "not the best tool for encrypting most or all of the files in a repository". [git-crypt README](https://github.com/AGWA/git-crypt) *Judgement:* one note per Impact log entry would show entry dates and count through file names, unless the names are kept neutral.
- **SQLCipher** encrypts SQLite itself: "All data in the main database file is encrypted", page by page, with "256-bit AES in CBC mode". [SQLCipher design](https://www.zetetic.net/sqlcipher/design/) *Judgement:* every agent read would then need the database key. That key is a **Secret**, and the glossary says agents never read a Secret. With text files, encryption stays below the file layer and agents read plain files.

## 3. Grounding AI drafts

### Whole file or records by id

Anthropic's docs make these points:

- **Long-document guidance applies above about 20k tokens.** "When working with large documents or data-rich inputs (20k+ tokens)": "Place your long documents and inputs near the top of your prompt, above your query, instructions, and examples." "Queries at the end can improve response quality by up to 30 percent in tests". The docs also say to wrap each document in `<document>` tags with `<source>` and other metadata, and to "ask Claude to quote relevant parts of the documents first". [Prompting best practices: long context](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Grounding techniques.** The reduce-hallucinations guide lists:
  - "Allow Claude to say 'I don't know'"
  - "Use direct quotes for factual grounding", for documents ">20k tokens"
  - "Verify with citations": "If it can't find a quote, it must retract the claim"
  - "External knowledge restriction": "only use information from provided documents"

  It adds that these techniques "don't eliminate them entirely". [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
- **Context rot.** As context grows, "the model's ability to accurately recall information from that context decreases", and context is "a finite resource with diminishing marginal returns". The blog recommends a hybrid: some data "up front for speed", the rest retrieved just in time. Its example is Claude Code, where "CLAUDE.md files are naively dropped into context up front" while glob and grep find files at runtime. The advice ends: "do the simplest thing that works". [Anthropic: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

*Judgement:* the Fact bank is small, stable, and relevant as a whole to every application, which is the "up front" case. A whole-file read also lets the model see the "Do not claim" list next to the approved claims. Fetching records by id would hide that list unless every fetch included it. At about 15k–25k tokens the file sits around Anthropic's 20k threshold, so add the quote-first step: have the model pull the facts it will use, by id, before it drafts.

### Building the "every claim cites a fact id" check

Steps for the planned TypeScript checker (*judgement*, built on the guidance above):

1. **Stable ids.** Each fact carries an id that never changes or gets reused (for example `F-0042`). The checker rejects duplicate ids. Entries on the "Do not claim" list get ids too (for example `X-0007`).
2. **Inline markers.** The drafting prompt requires a `[F-0042]` marker after every factual sentence, and tells the model it may write `[NO FACT]` when no fact backs a sentence, rather than inventing one ("Allow Claude to say 'I don't know'").
3. **Mechanical checks.** The checker parses the Fact bank, then the draft:
   - Each marker must point to a fact that exists, whose status is `approved`, and which is not on the "Do not claim" list.
   - A sentence with no marker, or marked `[NO FACT]`, is flagged.
   - Optionally, any number in the sentence must also appear in the cited fact's wording.
   - When paste-ready wording is used, the checker can confirm it matches the stored wording exactly.
4. **Strip and ship.** After the check passes, the markers are removed for the final document.

**Citations API option.** If drafting later moves to the API, the Citations feature can do step 3's pointer check natively. In a custom content document "each text block that you provide is one chunk, the smallest unit that Claude can cite". Citations come back as block indices, and are "guaranteed to contain valid pointers to the provided documents". `cited_text` "does not count toward output tokens". In Anthropic's evaluations the feature was "significantly more likely to cite the most relevant quotes" than prompt-based citing. [Citations](https://platform.claude.com/docs/en/build-with-claude/citations) With one fact per content block, each block index maps to a fact id. This needs no change to how facts are stored, only one block per fact.

## 4. The three options compared

| | Plain Markdown (today) | Structured text + schema (recommended) | SQLite |
| --- | --- | --- | --- |
| Git diff | Good | Good | Binary; `textconv` view only |
| Git merge | Normal | Normal | None (conflict, pick a side) |
| Obsidian editing | Good | Good. Bases works where there is one note per record | None |
| Agent reads it | Plain file read | Plain file read | Needs a SQL tool. SQLCipher would add a key in the agent path |
| Citation check | Fragile: no ids, prose has to be parsed | Ids and fields are parsed and validated | Easy queries |
| Encryption fit | Any | Any | Any; SQLCipher adds its own key |
| Tooling cost | None | A schema plus a parser in the checker | Schema, migrations, an editor UI or CLI |

**Schema tooling.** Zod 4 converts a Zod schema to JSON Schema with `z.toJSONSchema()`, which targets draft 2020-12 by default, or draft-07, draft-04 or OpenAPI 3.0. `z.fromJSONSchema()` exists but is "not considered part of Zod's stable API". [Zod: JSON Schema](https://zod.dev/json-schema) *Judgement:* write the schema in Zod, since the checker is TypeScript. Export JSON Schema from it as the public, language-neutral contract that sits in this repo.

## 5. Scale: when a database earns its place

SQLite describes itself this way: "SQLite does not compete with client/server databases. SQLite competes with fopen()". It works "particularly well as a replacement for these *ad hoc* data files". SQLite's own reasons to move to a client/server database are a network between the data and the application, "many concurrent writers", and data too big for one file. [SQLite: Appropriate Uses](https://www.sqlite.org/whentouse.html) None of these is close to applying here, so the choice is only between text files and SQLite.

*Judgement:* triggers that would justify adding SQLite. The likely shape is a **derived index built from the text files** and never hand-edited, so the text stays canonical:

- **The whole-file read stops being comfortable.** For example the Fact bank grows past roughly 100k tokens, or the model starts missing "Do not claim" entries. Drafting then needs retrieval by query rather than a whole-file read.
- **Cross-record queries become routine.** For example: which facts went into which applications, how often each fact is used, which facts are going stale. Running those by hand over text becomes slow.
- **Automated, high-volume capture.** For example scripts writing many Impact log entries a day from several sources at once.
- **A real UI or multi-device writer.** The UI would need transactions that Obsidian plus git cannot give.

Until one of these is hit, a database adds a schema migration path, a binary file in git and a new tool in the agent's path, and buys nothing over text that is validated against a schema.

## 6. Recommendation

1. **Fact bank: one Markdown file in a fixed, checked shape.** Keep a single file, since whole-file reading is right at this size and keeps "Do not claim" in view. Give each fact its own heading carrying a stable id, followed by a small fenced YAML block (`id`, `status`, `source`, `added`, `updated`) and labelled Markdown sections for paste-ready wording and the interview justification. The "Do not claim" entries get ids too. Migrating the current file is a one-time job the User does in the Vault.
2. **Impact log: one note per entry, with frontmatter.** Flat fields: `date`, `status` (`raw` / `reviewed` / `promoted` / `dropped`), `evidence` (a list of links, named after Open Badges `Evidence`), and `promoted_to` (a fact id). The outcome itself goes in the note body. A `.base` file gives the User a review queue that filters on `status`. Promotion means writing a new fact into the Fact bank and setting `promoted_to`, and the checker verifies the link both ways. Keep file names neutral if git-crypt is ever chosen.
3. **Schema and checker in this public repo, data in the Vault.** Write a Zod schema for both record types, export it as JSON Schema, and extend the planned TypeScript checker to validate the Fact bank and Impact log and to run the citation check on drafts (section 3). Only synthetic example data goes in this repo.
4. **No database now.** Revisit SQLite as a derived, read-only index only when a trigger in section 5 is hit.
5. **Revisit the single file if Bases views of facts become important.** If the User wants Bases views over facts (for example filtering by status), split the Fact bank into one note per fact and have the checker join them into a single bundle for the agent's session read. That keeps the benefits of a whole-file read.
