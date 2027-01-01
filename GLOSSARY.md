# Glossary

The shared vocabulary for career-suitcase: the public home of the **Steering Engine** and of the work built on it.

## Language

### People

**User**:
The person interacting with career-suitcase: they work with its agents, run its commands and keep their **Notes** in the **private store**. One person for now; someone who only reads the repo is a visitor.
_Avoid_: owner, me, the person's name

### career-suitcase, the Steering Engine, and where they run

**career-suitcase**:
The public repo the **User** works from: the **Steering Engine**, the definitions of **Note kinds** and the tools that check and create **Notes**, the guards against leaks, and room for apps such as the showcase. It holds none of the **User**'s **Notes**: those live in the **private store**. Its only Notes are public or demo ones, such as those in the **demo store**.
_Avoid_: suitcase (alone), toolkit, the repo (when another repo could be meant)

**Steering Engine**:
The rules, **Skills**, and decisions that steer how agents work with the **User**, wherever the User works, revised on purpose as the User learns what works. It names no employer. "Engine" alone is its short form, used only right after the full name in the same paragraph or piece; write the full name by default.
_Avoid_: Engine (as the default name), harness, setup, rules (one part of it), playbook, foundation, framework, hub, home repo, workbench, dotfiles

**Private store**:
Wherever the **User**'s private **Notes** and **Plain files** live, such as the **Fact bank** and private **Impact log** entries, whatever form it takes. When career-suitcase works with it, its **Notes** follow definitions kept there. There is one private store; career-suitcase finds it through one setting on each machine, and it also holds the **User**'s private lists that guard against leaks, such as the blocked terms.
_Avoid_: private repo, data store, database, record store, note store (it holds more than **Notes**), "store" alone in UI code (see **Store**), Vault, notes Vault (retired: career-suitcase names the store, not the folder or project that fills it), user config, Suitcase folder (retired: the private store holds those lists)

**Demo store**:
A fictional, public stand-in for the **private store**, kept in career-suitcase at `demo-store/`, with the same layout: **Note folders** whose **Notes** all pass the check, and **Plain folders** beside them. It is the default store for career-suitcase's commands, the passing baseline the tests copy, and the data the showcase runs on. Everything in it is made up and written fresh, such as **Demo Academy, LLC**; it grows to one linked example of every **Note kind**.
_Avoid_: mock store, mock data (a mock is a test double), sample store, example store, note store (it holds more than Notes), "store" alone in UI code (see **Store**)

**Store**:
The **private store** or the **demo store**: whichever one a career-suitcase command, `load` or `save` works on, named by `--store` or `storeDir`. A test's store is a temporary folder: empty, or a copy of the demo store. In UI code, "store" means UI state instead; there, name this one in full.
_Avoid_: data store, database, note store (it holds more than **Notes**), mock store

**Skill**:
An agent skill: a packaged set of instructions an agent loads to do one kind of job.
_Avoid_: using "skill" for anything the **User** can do (that is a **Competency**)

**Skill extension**:
The rules that extend an installed **Skill**, part of the **Steering Engine**, kept apart so the **Skill** stays as installed.
_Avoid_: "extension" alone, which reads as a file extension

**Competency**:
Something the **User** can do or show: a language, a practice, a domain, or a behavior such as ownership or handling disagreement. Interview questions probe these, behaviors most of all. A resume may still call the non-behavior ones "skills".
_Avoid_: skill, ability, tech stack

**Working with the User**:
The way agents work with the **User**: a partner toward four goals (productive, learning, in the loop, not overwhelmed), with honest pushback, narrated actions, and questions offered rather than imposed. It is part of the **Steering Engine**, written as the section of that name in `AGENTS.md`. It was an output style from 2026-12-08 to 2026-12-09.
_Avoid_: Teaching mode (its name until 2026-12-11), teaching style (the retired output style), tutor mode

### Evidence

**Impact log**:
A running record of the **User**'s outcomes and the evidence behind each one.
_Avoid_: brag document, brag doc, win log, achievements list, log (alone, as a noun: in code, a log is program output; as a verb it is fine, as in an edit's log, which adds one History line)

**Fact bank**:
The **User**'s approved claims about themselves, each with its wording, the source behind it, and how the User would defend it. Anything written for others (resumes, applications, interviews, profiles, the portfolio) draws its claims only from here. An **Impact log** entry becomes a fact only with the User's approval. "Fact" alone always means one of its entries.
_Avoid_: brag doc, master resume, achievements list, candidate claim (an entry awaiting approval is just a proposed **Impact log** entry), fact for anything not about the User (that is a finding)

### Notes

**Note**:
One file that passes the rules of a kind career-suitcase defines: no **Problem** in it is an error. A file in a **Note folder** that fails them is a file, not a Note, until it is fixed; career-suitcase reports it, and refuses to create one. Most hold the **User**'s private data; some are public (**Career questions**) or demo data. Each Note names its own kind and keeps a dated history; one whose kind has a lifecycle, such as a **Job opportunity**, also carries a status.
_Avoid_: record, record file (retired names), document, entry (one item inside a **Note** that holds many, such as a fact in the **Fact bank**), "note" or Vault file (retired) for any file in a store (say file); "Notes" alone for a wayfinder map's `## Notes` section (say the wayfinder map's `## Notes` section)

**Plain file**:
A file in a **Plain folder**, so it has no **Note kind** and career-suitcase never checks it.
_Avoid_: Informal note (retired), plain note, raw note, unstructured note, scratch note, loose note, kindless file

**Original**:
A file kept as it arrived, such as a **Job posting**'s PDF or an **Interview round**'s take-home brief, kept beside the **Note** it fed. career-suitcase never checks it.
_Avoid_: attachment, source file (**source** is where a **Job opportunity** came from)

**Note kind**:
A sort of **Note** that career-suitcase defines, such as a **Job opportunity** or the **Fact bank**: what a Note of that kind holds, which statuses it may take, and how its file is named. "Kind" alone always means a Note kind.
_Avoid_: type, note type, record kind (retired), schema (a schema defines a Note kind; it is not the kind)

**Note id**:
A **Note**'s name, unique across its store and equal to its file name without the extension.
_Avoid_: unlinked id, plain id, slug, file id

**Note link**:
One **Note** pointing to another, written as the target's **Note id** in double brackets, so Obsidian shows it as a link. A **Problem** if written without brackets or if no Note has that id.
_Avoid_: unlinked id (a Note id written where a Note link belongs), ref, reference, wikilink (any `[[…]]`, including body text that is never checked)

**Note folder**:
A folder whose Markdown files must all be **Notes**, apart from its generated views: in the **private store**, or in career-suitcase for public and demo Notes. **Originals** sit in it beside the Notes they fed, and are never checked.
_Avoid_: schema folder, checked area, Record folder (retired)

**Plain folder**:
A folder of the **User**'s **Plain files** with a stated purpose, which career-suitcase never checks. "Plain" means kindless: it is not a **Note kind** but the lack of one, and its files become **Notes** only once a kind is defined for them.
_Avoid_: loose notes, unsorted, inbox, kindless folder

**Problem**:
One broken rule that a career-suitcase check reports, or the reason a create is refused: where (a file, a folder, or nothing yet), which rule, how serious, and one plain sentence. A warning is a Problem too; a check passes when no Problem is an error.
_Avoid_: error (one severity), issue (a GitHub issue), finding, violation, diagnostic

### Job search

**Job search**:
The **User**'s process of finding, judging and pursuing roles, from first sight of a role to its close.
_Avoid_: job hunt, role search

**Job opportunity**:
One possible role at one company that the **User** has looked at, followed from first sight to its close, whether or not they applied. "Opportunity" alone is its short form. A role skipped at first look is still a Job opportunity, closed as skipped.
_Avoid_: application (a Job opportunity may never be applied to; software is an "app"), job, lead (a recruiter lead is a Job opportunity that started with a recruiter)

**Quiet**:
Said of a **Job opportunity** that is still open after the **User** applied, with no contact from the **Company** for 14 or more days. Checked from the dates each time the opportunity is looked at; never saved in the Note.
_Avoid_: stale (reads as out-of-date data), gone quiet, ghosted (a guess at why)

**Company**:
One organization the **User** might work for, such as a business, school or nonprofit, with what they have learned about it. Every **Job opportunity** there links to it. A recruiting agency that pitches the role is not its Company. While a recruiter won't name the client, the **Job opportunity** links a stand-in Company for that agency's unnamed client, replaced once the client is named.
_Avoid_: employer (in **Employer material** it means where the User works), organization, org, firm

**Job posting**:
A **Company**'s published description of one open role, kept as the **User** captured it and never changed after the day it was captured. Each belongs to one **Job opportunity**, which may have several, such as a repost. "Posting" alone is its short form.
_Avoid_: ad, job ad, listing, JD, job description (one section of a posting)

**Interview round**:
One step in a **Company**'s hiring process for one **Job opportunity**: a screening call, an interview, or an assessment such as a take-home or online test. Each has its own date and outcome.
_Avoid_: interview stage (a stage belongs to the Job opportunity), assessment alone (say which: an Interview round, or the Job opportunity's Fit), screen

**Contact**:
One person the **User** deals with in the **Job search**, such as a recruiter, a hiring manager or an interviewer, with how to reach them. Works at a **Company** or at a recruiting agency; the role they play is named by each **Job opportunity** or **Interview round** that links to them, so one Contact can play different roles.
_Avoid_: person, connection, recruiter or interviewer as a kind (each is a role a Contact plays)

**Fit criteria**:
What a role must clear for the **User** to pursue it: what makes a strong fit, what rules a role out, pay and location targets, and past decisions with the reasons behind them. Learns from each skip the User approves as a lesson. The **User**'s side of each role's **Fit**; the **Job posting**'s requirements are the other.
_Avoid_: fit bar (its old name), anti-goals (one part of it), preferences

**Fit**:
How well one **Job opportunity** suits both sides: the role judged against the **User**'s **Fit criteria**, and the User judged against the **Job posting**'s requirements. A grade, not a decision; passing on a role is its skipped stage.
_Avoid_: match, mutual match, fit verdict

**Resume**:
The document summarizing the **User**'s work history that they send with job applications. Written without accents, in US English.
_Avoid_: résumé, CV

#### Answers

**Career question**:
A question that recurs across applications and interviews, such as "why us" or "tell me about a hard bug": how it is worded, what it tests, which **Competencies** it probes, and what a good answer draws on. "Question" alone is its short form among answers.
_Avoid_: question type ("type" belongs to nothing here; see **Note kind**), question template (its old name, which also held fixed wording)

**Career story**:
One real event from the **User**'s past, told as situation, task, action, result and lesson, with every claim backed by the **Fact bank** and tagged with the few **Competencies** it shows. "Story" alone is its short form among answers.
_Avoid_: user story, job story (both mean other things in software), example

**Career answer**:
The **User**'s answer to a **Career question**, built from **Career stories** and facts. It is either reusable, kept for any opportunity, or tailored to one **Job opportunity**, often starting from a reusable one. "Answer" alone is its short form among answers.
_Avoid_: talk track, spoken answer, tailored answer (each is a Career answer), response

### Focus

**Profile**:
A short private page of what agents should know about the **User** right now across all their work: current focus and priorities, linking to the **Notes** they concern. A deadline belongs to its own **Note**; how the User works belongs to the **Steering Engine**; claims about the User belong to the **Fact bank**.
_Avoid_: Context page, Current State, about me, Journal, Session log (there is no separate log of sessions; a session leaves its trace in the **Notes** it touched)

### Privacy

**Secret**:
A credential that grants access to something: a password, API key, token, or `.env` value. Agents never read a Secret. It differs from **Sensitive material** by its risk: a leaked Secret lets someone act as the **User**, so even reading it is too much.
_Avoid_: sensitive, private data

**Sensitive material**:
Job search details, **Employer material**, finances, and personal details. Personal details are facts about the **User**'s private life, such as their health, family or home address; what they are learning, and their decisions and preferences about the work, are not. Agents may read it locally when the task needs it, but it never enters career-suitcase. It differs from a **Secret** by its risk: leaking it exposes the **User**'s private life, but grants no access.
_Avoid_: secrets, private data

**Exposure**:
Whether a folder's contents may be seen by anyone (**public**) or only by the **User** and their agents (**private**). It decides where **Sensitive material** must be kept out.
_Avoid_: visibility, access level

**Employer material**:
Anything that belongs to or comes from an employer. career-suitcase may be used in an employer's folders, but never holds anything from one.
_Avoid_: work notes, company notes
