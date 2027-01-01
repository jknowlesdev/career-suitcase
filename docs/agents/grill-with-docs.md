# Grilling: goal and past decisions first

An extension to the installed `/grill-with-docs` Skill. Before the first round:

1. **Goal.** Run the **Scope check** in `docs/agents/issue-tracker.md` against the ticket's parent, whichever Skill started the work. The first question confirms that the parent's Destination still names what the User wants next.
2. **Past decisions.** For each thing the ticket would decide, search the ADRs, and open and closed tickets with the command in step 1 of `docs/agents/ticket-check.md`. In the first round, name each past decision that bears on it, and any two that disagree.

Done when the goal is confirmed, and each question names the past decision it builds on or says none was found.
