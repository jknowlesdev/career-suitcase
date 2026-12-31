# Implement a spec in view

An extension to the installed `/implement-spec` Skill: how the User follows a run, and the order it ends in. The integration branch stays local until its PR opens in **Finish** step 5, in place of the Skill's early draft PR.

## Each ticket

**Batches.** Before building, group the tickets into batches of two or three and show the User the list, with the one thing each ticket makes work. Recommend which tickets to build with the User through `/implement`: the ones they would most want to explain. Run `/code-review` on each batch before its recap. End each batch with a recap: one small diagram, one real example the User can run, and the decisions made inside it. When the batch changed a diagram in `docs/architecture.md` or `docs/architecture/`, recap from it. Then answer the User's questions, for as long as they have any. The next batch starts when the User says go.

1. **Brief.** Run up to three implementers at once, per `docs/agents/subagents.md`. Beyond the ticket, each brief says:
   - Commit with plain `git commit` from inside the worktree. The guard hook skips its dialog only for that form; `git -C <path> commit` stops the User at every commit.
   - Save the report in the worktree's own `.scratch/<task>/`; the main session copies it to the main checkout.
   - Open the report with any reason the User typed when declining a commit, since only that implementer saw it.
2. **Report.** Show the User the implementer's full report before merging its work.
3. **Merge.** A ticket is clean when the main session's own rerun of the checks passes, the work stayed in its ticket, and it leaves the User no decision. Merge a clean one into the integration branch without asking; for any other, stop and ask.
4. **Record.** Post the merge comment and check off the criteria that passed (**Check off criteria** in `docs/agents/issue-tracker.md`). The ticket stays open until the branch reaches `main`; merged into the integration branch counts as unblocked.

## Finish

Once every ticket is merged, in this order:

1. **Review.** Run `/code-review` on the branch. One fresh implementer fixes what it and the User find, and its work merges as a ticket's does.
2. **Architecture.** Read `docs/architecture.md`, and every page and full diagram in `docs/architecture/`, end to end against the code, and fix what is stale.
3. **Condense** the history once, after the last fix, per **Settled: ready to merge** in `docs/agents/commits.md`. Keep the old tip as a `backup/` branch; done when `git diff` between the two is empty.
4. **Reading guide.** Give the User the order to read the commits in, what to look for and what to skip, in short sittings.
5. **PR.** Build its body from the reading guide, per **Link a PR to its issue** in `docs/agents/issue-tracker.md`, and name each commit that changes a rule or an agent doc. The push and the merge into `main` each need their own yes.
6. **Close** the tickets, then the spec, each with its resolution comment.
7. **Clean up** the worktrees with the User's OK, and give the User the command that deletes the branches, since agents are blocked from `git branch -D`. Then offer `/retro`.

## Between sessions

At each pause, post a comment on the spec saying what is done, what is next, and which earlier comment it replaces, so a fresh session resumes from the newest one.

Done when the spec and all its tickets are closed, and no worktree or backup branch of the run remains.
