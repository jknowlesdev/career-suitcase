# Where commits go

## Every commit

Group related small changes into one commit; split what the User might keep apart. Before every commit, a squash merge's included, list the files and show the changed lines and the message (for a long diff, what changed per file and the lines that change meaning); run the commit as its own plain command. Pass the message with `-m`, once per paragraph, so the dialog shows it.

**Session switch.** The guard hook shows a dialog for each of the main session's commits. When the User says "commits OK this session", and only then, run `touch .scratch/commits-ok-$CLAUDE_CODE_SESSION_ID` in the main checkout: the dialog stays off for commits off `main` until the session ends or `/clear` gives it a new id. The message still goes in the conversation first. A subagent's commits off `main` never show the dialog.

## Branch or `main`

Ticket work goes on its branch, docs and code alike. Any change can go straight to `main` when the User agrees, as a fast-forward: rebase its branch onto `main`, then `git merge --ff-only`. The push ask names both routes and recommends one, by size and risk. `main` suits a one-line rule or a doc fix; a branch and PR suit work that will move around, or a change to how agents run (`settings*.json`, `.claude/hooks/`, `.github/workflows/`). A series of closely related doc tickets, such as a wayfinder map's, shares one branch named for their parent issue, a commit per ticket, and reaches `main` as one squashed PR once the last of them settles; every session on the series works on that branch.

**Architecture page.** `docs/architecture.md`, the pages in `docs/architecture/` and the full diagrams in `docs/architecture/diagrams/` match the code at every push to `main`. A change that alters what they show updates them on the same branch, and the push or merge ask says what changed there, or that nothing did. Their text says "the User" (`GLOSSARY.md`) when it describes what that person does, and "you" when it explains how to run a command. A diagram inside a page has about ten boxes or fewer, and a box fits about 16 characters on a line: break a longer label with `<br/>`. A diagram too big for that becomes a full diagram: it gets its own `.mmd` file in `diagrams/`, named for its page and what it shows, free of both limits, and linked from the small diagram it expands. The README's "(here now)", "(planned)" and "(ongoing)" labels match what is built, too.

## Branches

Name a branch `<type>/<issue>-<slug>`, such as `refactor/66-check-rule-sets`: the issue's number, left out when no ticket covers the work. Commit in whatever stages help; push the branch whenever a backup or CI run helps. Open its PR with a body per **Link a PR to its issue** in `issue-tracker.md`.

## Settled: ready to merge

Once the ticket's decision has settled, condense the history into the fewest commits that each serve one task, with messages that stand alone in `main`'s history. Condense by `git reset --soft <base>` and re-committing by file: interactive rebase does not run here. Condensing commits already pushed needs `git push --force-with-lease`, which agents are blocked from running: give the User the exact command.

When the ticket swaps an implementation and keeps its behavior, the merge ask quotes its differential check's result (`docs/agents/implement.md`, step 3); if none ran, run it before asking.

The merge ask then recommends one:

- `gh pr merge --squash -d`: one commit on `main`. The squash commit takes the PR title alone (the repo's setting under Settings → Pull Requests), so title the PR as that commit, about 50 characters. When `main`'s history needs a body, pass 2–4 lines on why with `--body-file`; leave out closing keywords, per **Link a PR to its issue** in `issue-tracker.md`.
- `gh pr merge --rebase -d`: each condensed commit kept.
- Moving a commit to its own PR.

`-d` also deletes the PR's branches (the repo's auto-delete is off).

## After a push to `main`

Merge `main` into the active branch, so its agent docs stay current.

Done when the work is on `main` and its ticket has its resolution comment.
