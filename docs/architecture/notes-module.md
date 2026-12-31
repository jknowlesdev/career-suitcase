# How does the Notes module work?

[Back to the overview](../architecture.md#3-creating-and-checking-notes)

The Notes module is the code in [`src/notes/`](../../src/notes/) that reads, checks and writes Notes. The two [career-suitcase commands](commands.md), in [`src/cli/`](../../src/cli/), use it.

## Files

An arrow means "uses".

```mermaid
flowchart TB
  CMD["<b>Commands</b><br/>new-note.ts,<br/>check-note.ts"]
  IDX["<b>1. Front door</b><br/>index.ts"]
  SAVE["<b>2. Write</b><br/>save.ts"]
  LOAD["<b>3. Read</b><br/>load.ts"]
  CHECKS["<b>4. Check</b><br/>rules.ts,<br/>store-rules.ts"]
  ROSTER["<b>5. List of kinds</b><br/>note-kinds-<br/>roster.ts"]
  KINDS["<b>6. Note kinds</b><br/>one file each,<br/>like company.ts"]

  CMD --> IDX
  IDX --> SAVE
  IDX --> LOAD
  SAVE -- "reads the<br/>store with" --> LOAD
  SAVE --> CHECKS
  LOAD --> CHECKS
  CHECKS --> ROSTER
  ROSTER --> KINDS
```

1. **Front door:** `new:note` and `check:note` reach the rest of the code only through [`index.ts`](../../src/notes/index.ts).
2. **Write:** [`save.ts`](../../src/notes/save.ts) is the only file that writes Notes. It reads the store with `load` first, then checks every change before writing any.
3. **Read:** [`load.ts`](../../src/notes/load.ts) reads the store and never changes it.
4. **Check:** [`rules.ts`](../../src/notes/rules.ts) checks each file alone, and [`store-rules.ts`](../../src/notes/store-rules.ts) checks the files together. `save` and `load` both use them, so a Note is held to the same rules either way.
5. **List of kinds:** [`note-kinds-roster.ts`](../../src/notes/kinds/note-kinds-roster.ts) names every Note kind, so the checks don't need to know any kind by name.
6. **Note kinds:** each has one file in [`kinds/`](../../src/notes/kinds/), with its fields, sections and own rules.

**Not in the diagram:** `save` also uses the list of kinds directly, to start a new Note. Smaller helper files, such as [`placement.ts`](../../src/notes/placement.ts) for folders and file names, are in the [module map](../architecture.md#module-map).

**Full diagram:** [every file, and the main links between them](diagrams/notes-module-files.mmd). There, most arrows point the other way, from a file to the one that uses it. A dashed line is a part not built yet, or a link between types only.

## A Note kind

Each Note kind has one file that says what its Notes hold. This is the Company's, [`company.ts`](../../src/notes/kinds/company.ts).

```mermaid
flowchart LR
  KIND["<b>One Note kind</b><br/>company.ts"]
  FIELDS["<b>1. Fields</b><br/>schema, id,<br/>name, website"]
  SECTIONS["<b>2. Sections</b><br/>Research,<br/>History"]
  START["<b>3. First values</b><br/>name, website:<br/>both blank"]
  PLACE["<b>4. Name, folder</b><br/>name ends in<br/>company; has<br/>its own folder"]
  RULES["<b>5. Own rules</b><br/>warn if name<br/>is blank"]
  EXTRA["<b>6. Extras</b><br/>links, numbers<br/><i>only certain<br/>kinds</i>"]

  KIND --> FIELDS
  KIND --> SECTIONS
  KIND --> START
  KIND --> PLACE
  KIND --> RULES
  KIND -.-> EXTRA
```

1. **Fields:** the lines at the top of a Note, and what each may hold. Every Note has `schema`, which names its kind, and `id`, which matches its file name. A Company adds `name` and `website`.
2. **Sections:** the headings below the fields. Every kind ends with History, the Note's dated record of changes.
3. **First values:** what `new:note` fills in. A new Company's name and website start blank.
4. **Name and folder:** how the Note's file name ends, and which folder it goes in. More in [Where does each Note live?](store-layout.md)
5. **Own rules:** checks that only this kind needs. A Company with a blank name gets a warning. Fit criteria has no rules of its own.
6. **Extras:** parts that only certain kinds use, so the arrow is dashed. A Job posting links to its Job opportunity, and an Interview round has a number. A Company has neither.

**Described as data:** a kind lists its links, its folder and how its files are named, and the shared code does the work. So a new link field needs no change to the shared checks.

**The full shape:** every part a kind can have is listed in [`note-kind.ts`](../../src/notes/note-kind.ts).

**Full diagram:** [the main types, with each kind's fields](diagrams/notes-module-types.mmd). "Deferred" there means not built yet.

**See a fictional example:** [`demo-academy.company.md`](../../demo-store/job-search/companies/demo-academy/demo-academy.company.md).

## From file to Note

A file counts as a Note only once it passes its kind's rules. `checkFile`, in [`rules.ts`](../../src/notes/rules.ts), decides that for one file at a time.

```mermaid
flowchart TB
  FILE["<b>One file</b><br/>demo-academy<br/>.company.md"]
  READ{{"<b>1. Readable?</b><br/>the fields<br/>at the top"}}
  KIND{{"<b>2. Known kind?</b><br/>the one schema<br/>names"}}
  RULES{{"<b>3. Any error?</b><br/>shared rules,<br/>then the kind's"}}
  NOTE["<b>A Note</b><br/>with warnings,<br/>if any"]
  STOP["<b>Not a Note</b><br/>a list of<br/>Problems"]

  FILE --> READ
  READ -- "yes" --> KIND
  READ -- "no" --> STOP
  KIND -- "yes" --> RULES
  KIND -- "no" --> STOP
  RULES -- "no" --> NOTE
  RULES -- "yes" --> STOP
```

1. **Readable?** The lines between the two `---` marks at the top must be fields, such as `name: Demo Academy, LLC`. [`note-candidate.ts`](../../src/notes/note-candidate.ts) reads them.
2. **Known kind?** The `schema` field names the kind, such as `company/v1`. The file stops here if that field is missing or names no kind.
3. **Any error?** The shared rules run first: the fields, the file name, the sections and the History. The [kind's own rules](#a-note-kind) run last. All of them run, so one check finds every Problem in the file.

**Warnings:** a file with only warnings is still a Note.

**After this:** the file is checked against the rest of the store, such as whether its links name Notes that exist. That is step 3 of [`check:note`](commands.md#checknote-check-the-notes-in-a-store). A file that fails there isn't a Note either.

## Decided in

Read these before changing this module's design.

- [ADR 0007](../adr/0007-notes-module-load-and-save.md): `load`, `save` and the types, built in [Cutover phase "Deepen": deepen the notes module to load and save (#114)](https://github.com/jknowlesdev/career-suitcase/issues/114).
- [Which Note kinds does the private store have, and how do they link? (#24)](https://github.com/jknowlesdev/career-suitcase/issues/24): the kinds and their links.
- [How does a new Note get created, starting with a Job opportunity? (#32)](https://github.com/jknowlesdev/career-suitcase/issues/32): what `new:note` does.
- [How are answers to application and interview questions built from structured parts? (#34)](https://github.com/jknowlesdev/career-suitcase/issues/34): Career answers.
- [How should the Fact bank and Impact log be stored? (#22)](https://github.com/jknowlesdev/career-suitcase/issues/22): kinds that aren't built yet.
