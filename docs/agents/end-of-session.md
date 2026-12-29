# End of session

When the User signals the end of a session, work through these in order.

1. **Settle and trace.** Every decision this session reaches its home record before the session ends: an open ticket it changes reads the new path in its body (per **Ticket bodies** in `docs/agents/issue-tracker.md`); new work or a new open question joins the ticket that can hold it, or gets its own per **Route side threads** in `AGENTS.md`; a doc, ADR or glossary entry it changes is edited, or ticketed when the edit is too big for now. Then name each home record the session touched (ticket, ADR, glossary, private-store record), every ticket on the **Open:** line included (one trace each per session, posted at the first push or here, whichever comes first), and write its trace there: a progress comment on the ticket, or a dated entry in the record, naming where the work stopped and the next action. Ask first before writing in the private store. A handoff points at these traces (career-suitcase ADR 0005). A claimed ticket stays assigned while its work carries over; unassign it when the User sets it down, and say why in its trace.
2. **`.scratch/` check.** Delete the `.scratch/commits-ok-*` marker files (**Session switch** in `docs/agents/commits.md`). List anything that exists only in `.scratch/`, with a recommended home or deletion for each. Offer to do the quick ones now, before the User stops. What stays is deliberate carry-over; **What's next** in `docs/agents/issue-tracker.md` lists it at the next start.
3. **Worktrees.** Run `git worktree list`; offer to remove clean agent worktrees (`.claude/worktrees/`) and their `worktree-agent-*` branches.
4. **Digest**, one short block:
   - **Decided:** each decision, one line.
   - **Changed:** each file, commit or PR, linked.
   - **Remote writes:** every one the session made, linked.
   - **Know next:** what the User should know before the next session, and the one next action.
5. **Restart.** If suggesting a new session, follow **Restart when it helps** in `AGENTS.md`.
   A `/handoff` file goes in `.scratch/handoffs/<date>-<topic>.md`, in place of the Skill's `$TMPDIR` (career-suitcase ADR 0005); give the User its path. The session that resumes from it offers to delete it once resumed.

Done when every decision of the session lives in a home record, a fresh session could rebuild the handoff from those records alone, and the digest names each one.
