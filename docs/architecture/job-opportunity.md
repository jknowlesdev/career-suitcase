# What is a Job opportunity?

[Back to the overview](../architecture.md#3-creating-and-checking-notes)

## What it's made of

A Job opportunity is one role you looked at, whether or not you applied. Each box below is a kind of Note, and each Note is its own file. An arrow starts at the file that names the other one.

```mermaid
flowchart TB
  PO["<b>Job posting</b><br/>the company's<br/>role description"]
  IR["<b>Interview<br/>round</b><br/>a call, interview<br/>or assessment"]
  CA["<b>Career answer</b><br/>such as a<br/>cover letter"]
  JO["<b>Job<br/>opportunity</b><br/>one role you<br/>looked at"]
  CO["<b>Company</b><br/>who the role<br/>is with"]
  CT["<b>Contact</b><br/>a recruiter or<br/>hiring manager"]

  PO -- "belongs to" --> JO
  IR -- "belongs to" --> JO
  CA -- "belongs to" --> JO
  JO -- "is at" --> CO
  JO -- "names" --> CT

  style JO stroke-width:3px
```

- **Job opportunity:** holds the stage, the status and the dated History. Its rules are in [`job-opportunity.ts`](../../src/notes/kinds/job-opportunity.ts).
- **Top row, its own parts:** each belongs to one opportunity and names it. The opportunity doesn't list them, and it can have several of each.
  - [Job posting](../../src/notes/kinds/job-posting.ts): a copy saved the day you captured it. A repost is a new file, so the first copy is never overwritten.
  - [Interview round](../../src/notes/kinds/interview-round.ts): one step in the hiring process, with its own date and outcome.
  - [Career answer](../../src/notes/kinds/career-answer.ts): the text as you sent it, and where each claim in it comes from.
- **Bottom row, shared:** several opportunities can name the same [Company](../../src/notes/kinds/company.ts) or [Contact](../../src/notes/kinds/contact.ts).

**Links the diagram leaves out:** an Interview round names its interviewers, who are Contacts. A Contact can name the Company they work for. A Career answer names the question it answers, but Career questions aren't built yet.

**See a fictional example:** [`demo-academy.opportunity.md`](../../demo-store/job-search/companies/demo-academy/demo-academy.opportunity.md), with its parts in the same folder.
