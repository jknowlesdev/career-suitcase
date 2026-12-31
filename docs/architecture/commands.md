# What happens when a career-suitcase command runs?

[Back to the overview](../architecture.md#3-creating-and-checking-notes)

career-suitcase has two commands for Notes: `new:note` creates one, and `check:note` checks the ones in a store. The User or an agent can run them.

## How a command is read

```mermaid
flowchart TB
  TYPED["<b>Command</b><br/>new:note<br/>company acme<br/>--store ../mine"]
  SPLIT["<b>1. Sort</b><br/>options from<br/>ordinary words"]
  KNOWN{{"<b>2. Known?</b><br/>--store<br/>or --help"}}
  FOLDER{{"<b>3. Real folder?</b><br/>the one --store<br/>names"}}
  HAND["<b>4. Hand over</b><br/>to save or load"]
  STOP["<b>Stop</b><br/>say why,<br/>exit code 1"]

  TYPED --> SPLIT
  SPLIT --> KNOWN
  KNOWN -- "yes" --> FOLDER
  KNOWN -- "no" --> STOP
  FOLDER -- "yes" --> HAND
  FOLDER -- "no" --> STOP
```

1. **Sort the words:** Node's built-in `parseArgs` splits them, called from [`shared.ts`](../../src/cli/shared.ts). `--store` takes the word after it as its value. The words left over keep their order: for `new:note`, the kind, then the name, then sometimes one more word.
2. **Known option?** Each command lists its options in its own file, such as [`new-note.ts`](../../src/cli/new-note.ts). Anything else that starts with `-` stops the command.
3. **Real folder?** `findStoreDir` in `shared.ts` stops the command unless `--store` names a folder that exists. It never creates one. Without `--store`, the command uses the demo store.
4. **Hand over:** `new:note` calls `save`, and `check:note` calls `load`.

**Dashes:** `--` starts an option's full name (`--help`), and `-` its one-letter form (`-h`). A `--` alone means "no more options": everything after it is read as an ordinary word.

## `new:note`: create a Note

```mermaid
flowchart TB
  TYPED["<b>Command</b><br/>new:note<br/>company acme"]
  CHANGE["<b>1. Pack</b><br/>words become<br/>one request"]
  NAME{{"<b>2. Name</b><br/>kind and<br/>name valid?"}}
  BUILD["<b>3. Build</b><br/>fields, sections,<br/>folder, file name"]
  CHECK{{"<b>4. Check</b><br/>any error?"}}
  WRITE["<b>5. Write</b><br/>the file, then<br/>print its path"]
  STOP["<b>Stop</b><br/>write nothing,<br/>say why"]

  TYPED --> CHANGE
  CHANGE --> NAME
  NAME -- "yes" --> BUILD
  NAME -- "no" --> STOP
  BUILD --> CHECK
  CHECK -- "no" --> WRITE
  CHECK -- "yes" --> STOP
```

1. **Pack:** [`new-note.ts`](../../src/cli/new-note.ts) turns the command's words into one request and hands it to [`save`](../../src/notes/save.ts).
2. **Name:** `save` stops here if the kind doesn't exist or the name isn't valid.
3. **Build:** the kind, such as [`company.ts`](../../src/notes/kinds/company.ts), gives the starting fields and sections. [`placement.ts`](../../src/notes/placement.ts) works out the folder and file name.
4. **Check:** the new file must pass the same checks as `check:note`, and no file may have its name already.
5. **Write:** `save` makes any missing folders, writes the file, and the command prints its path.

**Exit code:** 0 when the file is written, 1 when the command stops. Some fields start blank for the User to fill in, such as a Company's name; `check:note` warns about those until they're filled.

## `check:note`: check the Notes in a store

```mermaid
flowchart TB
  TYPED["<b>Command</b><br/>check:note"]
  READ["<b>1. Read</b><br/>every .md file<br/>in job-search/"]
  ALONE["<b>2. Alone</b><br/>each file against<br/>its kind's rules"]
  TOGETHER["<b>3. Together</b><br/>links, folders,<br/>repeated names"]
  PRINT["<b>4. Print</b><br/>one line for<br/>each Problem"]
  ERR{{"<b>5. Decide</b><br/>any error?"}}
  FAIL["<b>Fails</b><br/>exit code 1"]
  PASS["<b>Passes</b><br/>exit code 0,<br/>warnings or not"]

  TYPED --> READ
  READ --> ALONE
  ALONE --> TOGETHER
  TOGETHER --> PRINT
  PRINT --> ERR
  ERR -- "no" --> PASS
  ERR -- "yes" --> FAIL
```

1. **Read:** [`check-note.ts`](../../src/cli/check-note.ts) calls [`load`](../../src/notes/load.ts), which reads every `.md` file in the store's `job-search/` folder, except its generated `views/`. It never changes a file.
2. **Check alone:** [`rules.ts`](../../src/notes/rules.ts) finds each file's kind and checks its fields, sections and History.
3. **Check together:** [`store-rules.ts`](../../src/notes/store-rules.ts) checks the files that passed against each other: every link names a Note that exists, every Note is in its folder, and no two share a name.
4. **Print:** each Problem is one line: the file, the rule and what's wrong.
5. **Decide:** one error is enough to fail. A warning is worth a look, but doesn't fail the check.

**Checking only some files:** name them, as in `pnpm check:note job-search/fit-criteria.md`. Every file is still read, so links can be checked, but only the named files' Problems are printed and counted. A path that names no file is an error, so a typo never looks like a pass.
