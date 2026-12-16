# Where commits go

## Branch or `main`

Ticket work goes on its branch. Any change can go straight to `main` when the User agrees, as a fast-forward: rebase its branch onto `main`, then `git merge --ff-only`. The push ask names both routes and recommends one, by size and risk. `main` suits a one-line rule or a doc fix; a branch and PR suit work that will move around, or a change to how agents run (`settings*.json`, `.claude/hooks/`, `.github/workflows/`).

## Branches

Name a branch `<type>/<issue>-<slug>`, such as `refactor/66-check-rule-sets`: the issue's number, left out when no ticket covers the work. Commit in whatever stages help; push the branch whenever a backup or CI run helps.

## Settled: ready to merge

Once the ticket's decision has settled, tidy the history into the fewest commits that each serve one task, with messages that stand alone in `main`'s history. Tidy by `git reset --soft <base>` and re-committing by file: interactive rebase does not run here. Tidying commits already pushed needs `git push --force-with-lease`, asked first per **Pushes and hard-to-undo writes** in `AGENTS.md`.

The merge ask then recommends one:

- `gh pr merge --squash -d`: one commit on `main`.
- `gh pr merge --rebase -d`: each tidied commit kept.
- Moving a commit to its own PR.

`-d` also deletes the PR's branches (the repo's auto-delete is off).

## After a push to `main`

Merge `main` into the active branch, so its agent docs stay current.
