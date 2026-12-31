# Where does each Note live?

[Back to the overview](../architecture.md#3-creating-and-checking-notes)

## Folders

These are the folders for the job search, with the fictional Demo Academy as the example. The demo store in this repo already uses them, and the User's private store is moving to them: [Cutover: the private store onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66).

```mermaid
flowchart TB
  JS["<b>job-search/</b><br/>the Notes for<br/>the job search"]
  COS["<b>companies/</b><br/>one folder<br/>per Company"]
  CT["<b>contacts/</b><br/>every Contact,<br/>shared"]
  FC["<b>fit-criteria.md</b><br/>the only one"]
  DA["<b>demo-academy/</b><br/>one Company's<br/>folder"]
  IN["<b>Files inside</b><br/>the Company,<br/>its opportunities<br/>and their parts"]

  JS --> COS
  JS --> CT
  JS --> FC
  COS --> DA
  DA --> IN
```

- **Companies:** each has one folder, holding its own Note, every [Job opportunity](job-opportunity.md) there, and all their parts.
- **Contacts:** they share one folder, because one person can come up at several Companies.
- **Fit criteria:** one file for the whole job search, saying what a role must offer for the User to pursue it.

**Who picks the folder:** `new:note` does, using the rules in [`placement.ts`](../../src/notes/placement.ts). `check:note` reports a Note that's in the wrong folder.

**See the demo store's folders:** [`demo-store/job-search/`](../../demo-store/job-search/).

## File names

A file name has up to four pieces, joined by dots. This example uses all four: `demo-academy.data-engineer.round.1.screening.md` would be the first Interview round, a screening, for the Data Engineer role at Demo Academy.

```mermaid
flowchart LR
  WHO["<b>1. Whose</b><br/>demo-academy"]
  WORD["<b>2. Which role</b><br/>data-engineer<br/><i>only if needed</i>"]
  WHAT["<b>3. What it is</b><br/>round"]
  MORE["<b>4. Which one</b><br/>1.screening<br/><i>only certain<br/>kinds</i>"]

  WHO --> WORD
  WORD --> WHAT
  WHAT --> MORE
```

**Which one** depends on the kind of Note. An Interview round always has a number and a category, and a Career answer always has the question it answers. A Job posting gets a number only from the second one on: `posting`, then `posting.2`. A Company and a Job opportunity never have this piece.

These files are in the [demo store](../../demo-store/job-search/companies/demo-academy/):

| File | What the name says |
|---|---|
| `demo-academy.company.md` | the Company itself |
| `demo-academy.opportunity.md` | the first role there |
| `demo-academy.data-engineer.opportunity.md` | a second role, told apart by a word the User picks |
| `demo-academy.round.1.screening.md` | the first role's first Interview round, a screening |
| `demo-academy.answer.cover-letter.md` | the first role's cover letter |

- **Contacts** are named for the person, as in `dana-example.contact.md`.
- **Fit criteria** is always `fit-criteria.md`, because there's only one.

**Names are for people:** the code finds what belongs together through the links inside the files, never by reading a name. The folders only group them.

## A longer example

This is how `job-search/` could look later on, with two roles at one Company. It's made up: the demo store has only some of these files.

```
job-search/
  companies/
    demo-academy/
      demo-academy.company.md
      demo-academy.opportunity.md
      demo-academy.posting.md
      demo-academy.posting.2.md          a repost
      demo-academy.posting.original.pdf  an Original, beside the Note it fed
      demo-academy.round.1.screening.md
      demo-academy.round.2.assessment.md
      demo-academy.round.2.assessment.brief.pdf  a take-home brief, an Original
      demo-academy.answer.cover-letter.md
      demo-academy.data-engineer.opportunity.md  a second role there
      demo-academy.data-engineer.posting.md
  contacts/
    dana-example.contact.md
  fit-criteria.md                        the one Fit criteria Note
  views/                                 generated, not built yet
```

**Originals:** a file kept as it arrived, such as a posting's PDF, sits beside the Note it fed and starts with that Note's name: `demo-academy.posting.original.pdf`. That shared name is what ties it to the Note, so no field lists it. The word before the extension, in kebab-case, says what it is. `check:note` ignores it, because it reads only `.md` files. Email text goes in the Job opportunity's Messages section, not in a file.

## Decided in

- [Where do a Job opportunity's Notes live, and how are their files named? (#88)](https://github.com/jknowlesdev/career-suitcase/issues/88): the folders.
- [Spec: Cutover phase "Kinds", the Job opportunity's Note kinds (#98)](https://github.com/jknowlesdev/career-suitcase/issues/98): the file names, under Store layout.
- [Where do originals live: a posting's PDF or email, a take-home's brief, and emails beyond Messages? (#96)](https://github.com/jknowlesdev/career-suitcase/issues/96): Originals.
