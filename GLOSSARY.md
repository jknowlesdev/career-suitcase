# Glossary

The shared vocabulary for career-suitcase: the public home of the **Engine** and of the work built on it.

## Language

### People

**User**:
The one person career-suitcase belongs to, who works with the agents.
_Avoid_: owner, me, the person's name

### The Engine and where it runs

**Engine**:
The rules, **Skills**, output style, and decisions that define how agents work with the **User**, wherever the User works. It names no employer.
_Avoid_: foundation, framework, hub, home repo, workbench, dotfiles

**Vault**:
A private folder of notes for one area of life or work, which uses the **Engine** but does not hold it. The **notes Vault** is the User's current Vault, the private `notes` folder; it holds Sensitive material and is the current **private store**.
_Avoid_: notebook, notes repo

**Private store**:
Wherever the **User**'s private records live, such as the **Fact bank** and private **Impact log** entries, whatever form it takes. When career-suitcase works with it, its records follow definitions kept there. Today it is the notes Vault, but it need not be a **Vault**.
_Avoid_: private repo, data store, database, using "Vault" when the form doesn't matter

**Skill**:
An agent skill: a packaged set of instructions an agent loads to do one kind of job.
_Avoid_: using "skill" for anything the **User** can do (that is a **Competency**)

**Competency**:
Something the **User** can do, such as a language, a practice, or a domain. A resume may still call these "skills".
_Avoid_: skill, ability, tech stack

**Teaching mode**:
The way agents talk with the **User**: staged explanations, comprehension checks, narrated actions, and a **Takeaway** to close each explanation. It is part of the **Engine** and follows the User wherever they work.
_Avoid_: teaching style (that is only the output style's file name), tutor mode

### Evidence

**Impact log**:
A running record of the **User**'s outcomes and the evidence behind each one.
_Avoid_: brag document, brag doc, win log, achievements list

**Fact bank**:
The **User**'s approved claims about themselves, each with its wording, the source behind it, and how the User would defend it. Anything written for others draws its claims only from here. An **Impact log** entry becomes a fact only with the User's approval.
_Avoid_: brag doc, master resume, achievements list, candidate claim (an entry awaiting approval is just a proposed **Impact log** entry)

### Records

**Record**:
One file of the **User**'s private data, of a kind career-suitcase defines, that career-suitcase can check. Each record names its own kind, carries a status, and keeps a dated history.
_Avoid_: note (any file in a **Vault**), document, entry (one item inside a record that holds many, such as a fact in the **Fact bank**)

**Record folder**:
A folder of the **private store** whose files are all **Records**.
_Avoid_: schema folder, checked area

**Plain folder**:
A folder of the **User**'s notes with a stated purpose but no defined kinds, which career-suitcase never checks. A plain folder's files become **Records** only once their kind is defined.
_Avoid_: loose notes, unsorted, inbox

### Focus

**Profile**:
A short private page of what agents should know about the **User** right now across all their work: current focus and priorities, linking to the records they concern. A deadline belongs to its own record; how the User works belongs to the **Engine**; claims about the User belong to the **Fact bank**.
_Avoid_: Context page, Current State, about me, Journal, Session log (there is no separate record of sessions; a session leaves its trace in the records it touched)

### Privacy

**Secret**:
A credential that grants access to something: a password, API key, token, or `.env` value. Agents never read a Secret. It differs from **Sensitive material** by its risk: a leaked Secret lets someone act as the **User**, so even reading it is too much.
_Avoid_: sensitive, private data

**Sensitive material**:
Job search details, **Employer material**, finances, and personal details. Agents may read it locally when the task needs it, but it never enters career-suitcase. It differs from a **Secret** by its risk: leaking it exposes the **User**'s private life, but grants no access.
_Avoid_: secrets, private data

**Exposure**:
Whether a folder's contents may be seen by anyone (**public**) or only by the **User** and their agents (**private**). It decides where **Sensitive material** must be kept out.
_Avoid_: visibility, access level

**career-suitcase user config**:
The per-machine folder, outside every repo, holding the **User**'s private lists that career-suitcase needs on that machine, such as the blocked terms. It never enters a repo.
_Avoid_: Suitcase folder, Suitcase config, configuration, local config, `.suitcase`

**Employer material**:
Anything that belongs to or comes from an employer. career-suitcase may be used in an employer's folders, but never holds anything from one.
_Avoid_: work notes, company notes
