# Ticket check

Tickets stay few and current: work updates the ticket it serves, and a new ticket opens only when no existing one can hold it.

1. **Search** once: `gh issue list --state all --limit 10 --search '<1–3 glossary terms or names> in:title,body,comments'`; if none match, retry once with another term. Read a body only when its title suggests the work solves it.
2. **Report** each open match in one line as *solves*, *solves part* (which part) or *touches*; name a closed match only when it already did or decided this work; report matches only. Open matches stay on the **Open:** line until traced.
3. **New or existing.** Work joins the ticket it serves: a body line when it changes the path, a comment when it traces progress or adds input. A new ticket opens only when its Done-when fits no open ticket and none can widen to take it. A "later" is a step in the ticket that will do it, with its reason.
4. **Trace.** Every body edit gets a brief comment saying what changed and why (**Edit an issue body safely** in `issue-tracker.md`). Each matched ticket gets one trace per session (**Settle and trace** in `end-of-session.md`).

Done when every match is named, and every ticket the work changed has its trace.
