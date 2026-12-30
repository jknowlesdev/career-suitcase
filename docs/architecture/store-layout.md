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

**See the real folders:** [`demo-store/job-search/`](../../demo-store/job-search/).
