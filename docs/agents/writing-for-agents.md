# Writing for agents

An extension to the installed `/writing-for-agents` Skill, for changes to `AGENTS.md`, `docs/agents/` and Skills.

0. **Fold first.** Fold a new rule into the rule that already covers it. When an addition would repeat or bloat, push back and offer the lighter option: fold it in, move detail to `docs/agents/` behind a one-line pointer, or a hook for a mechanical check.
1. **Every technique.** Apply each technique the Skill names (context pointers, the two loads, information hierarchy, co-location, completion criteria, leading words, negation, pruning) to every changed section, and list in one line each what it changed, or that it found nothing.
2. **Coverage.** Write `.scratch/<task>/coverage.md`: every removed line with its new home, or marked dropped with its reason; drops wait for the User's OK.
3. **Cited headings.** Before renaming or removing a heading or bold lead-in, search the repo's Markdown and the open issues for it (`gh issue list --state open --search '"<heading>" in:title,body,comments'`); keep it, or update each citation in the same change.

Done when every technique has its line, every removed line has a home or the User's OK, and no citation points at a missing heading.
