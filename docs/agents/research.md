# Research drafts

An extension to the installed `/research` Skill and to wayfinder's research tickets. It overrides wayfinder's **Chart the map** step 5: findings go to `.scratch/research/`, not a `research/<name>` branch, because those branches were never reconciled and 15 piled up ([Where do research findings live? (#53)](https://github.com/jknowlesdev/career-suitcase/issues/53)).

A finding **deserves** a place in career-suitcase for one of two reasons: a decision rests on it, or later work will keep consulting it beyond that decision (**long-lived research**). Keep only the least that later work needs to know: every kept line can drift from the decisions and code it describes. Everything else is deleted with the draft.

0. **Brief.** Before launching a run, open its brief with two lines. **Decision:** the one choice the findings serve, and who makes it. **Done when:** the shape of the answer, such as one recommendation with a runner-up, yes or no with evidence, or at most N options. Where the lines come from depends on who starts the run:
   - **The User asks for `/research`.** If the ask names no Decision, offer `/grill-with-docs` first and wait. If the User declines, launch with your best-guess Decision stated in the brief.
   - **A wayfinder research ticket.** No User is present, so there is no grilling: quote into the brief the decision the ticket says it waits on. If the ticket names none, the agent reports back instead of guessing.

   When the User raises a question mid-run: it joins the run if its answer could change the Decision; it waits as the next brief if it serves another decision; and if it changes the Decision itself, or would leave the findings off what the User wants, recommend stopping the run, re-grilling, and relaunching fresh.
1. **Draft.** Write the findings, and any scripts the run uses, to `.scratch/research/<issue>-<slug>/`; drop `<issue>-` when no ticket covers the run. The ticket's context pointer names that path.
2. **Reconcile** before the ticket closes: move each finding that deserves a place, with its primary sources, to the home it fits best: an ADR or glossary term (`docs/agents/domain.md`), an agent rule, a `docs/influences.md` row, a doc, or the most relevant ticket, ideally one its related tickets already link to. Then delete the folder.
3. **Long-lived research** is reworded into `docs/research/<slug>.md` on `main`, opening with `**Kept because:** <what later work consults it for>.` When that reason stops holding, delete the doc.

Done when the ticket closes with every finding that deserves a place in its home and its `.scratch/research/` folder deleted.
