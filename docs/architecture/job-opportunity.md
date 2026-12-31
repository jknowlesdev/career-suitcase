# What is a Job opportunity?

[Back to the overview](../architecture.md#3-creating-and-checking-notes)

## Parts

A Job opportunity is one role the [User](../../GLOSSARY.md) looked at, whether or not they applied. Each box below is a kind of Note, and each Note is its own file. An arrow starts at the file that names the other one.

```mermaid
flowchart TB
  PO["<b>Job posting</b><br/>the company's<br/>role description"]
  IR["<b>Interview<br/>round</b><br/>a call, interview<br/>or assessment"]
  CA["<b>Career answer</b><br/>such as a<br/>cover letter"]
  JO["<b>Job<br/>opportunity</b><br/>one role the<br/>User looked at"]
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
  - [Job posting](../../src/notes/kinds/job-posting.ts): a copy saved the day the User captured it. A repost is a new file, so the first copy is never overwritten.
  - [Interview round](../../src/notes/kinds/interview-round.ts): one step in the hiring process, with its own date and outcome.
  - [Career answer](../../src/notes/kinds/career-answer.ts): the text as the User sent it, and where each claim in it comes from.
- **Bottom row, shared:** several opportunities can name the same [Company](../../src/notes/kinds/company.ts) or [Contact](../../src/notes/kinds/contact.ts).

**Links the diagram leaves out:** an Interview round names its interviewers, who are Contacts. A Contact can name the Company they work for. A Career answer names the question it answers, but Career questions aren't built yet.

**Below the fields:** a Job opportunity can have Fit, Messages and Remarks. A Career answer always has Answer, the text exactly as sent, and can have Asked and Citations. Both end with History.

**Full diagram:** [every part, with its fields and links](diagrams/job-opportunity-parts.mmd). A filled diamond marks a part that belongs to the opportunity. A dashed arrow involves something not built yet.

**See a fictional example:** [`demo-academy.opportunity.md`](../../demo-store/job-search/companies/demo-academy/demo-academy.opportunity.md), with its parts in the same folder.

## Stages

A Job opportunity is followed from first look to close. Its `stage` field says where it is now. The square boxes are open stages, and the rounded ones hold the closed stages.

```mermaid
flowchart TB
  DR["<b>drafting</b><br/>getting ready<br/>to apply"]
  AP["<b>applied</b><br/>sent, waiting<br/>to hear"]
  IN["<b>interviewing</b><br/>rounds are<br/>under way"]
  OF["<b>offer</b><br/>the User accepts<br/>or declines"]
  EN(["<b>Closed early</b><br/>skipped,<br/>withdrawn,<br/>rejected or<br/>unresponsive"])
  DO(["<b>Closed</b><br/>accepted<br/>or declined"])

  DR --> AP
  AP --> IN
  IN --> OF
  OF --> DO
  DR --> EN
  AP --> EN
  IN --> EN
  OF --> EN
```

**Closed early** covers four stages:

- `skipped`: the User said no at first look.
- `withdrawn`: the User pulled out later.
- `rejected`: the Company said no.
- `unresponsive`: the Company never answered, or stopped answering.

**What a stage change fills in:** when a change goes through [`save`](../../src/notes/save.ts), it adds a dated line to History and updates the status and dates to match. No other kind does this yet. If the file is edited by hand, `check:note` reports anything that doesn't match.

**What it never fills in:** the close reason. Closing an opportunity as anything but `accepted` needs one, and reopening it needs the field blanked. For `skipped`, `withdrawn` and `declined`, the History line must also say why. `save` refuses the change until that's done.

**The arrows show the usual path, not a rule:** `check:note` doesn't stop an opportunity from jumping from `drafting` to `offer`.

## Decided in

- [Which parts of a Job opportunity get their own Note kind? (#83)](https://github.com/jknowlesdev/career-suitcase/issues/83): the parts.
- [Map: the Job opportunity data model (#80)](https://github.com/jknowlesdev/career-suitcase/issues/80): each kind's fields.
- [What fields and sections does a Job opportunity's root Note carry? (#93)](https://github.com/jknowlesdev/career-suitcase/issues/93): the Job opportunity's own.
