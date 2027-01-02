# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Write a multi-line body (issue, comment or PR) to a file in `.scratch/<task>/` and pass `--body-file`: the guard hook reads text inside a command as commands.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **Read a PR**: off a TTY, `gh pr view <number> --comments` prints only the comments, not the body; read the body with `gh pr view <number>` first.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below). Without sub-issues, put `Part of #<parent>` at the top of the child body. Every open issue has one parent or is top-level; keep about five top-level issues, so What's next reads in one glance. After publishing children under an existing parent, propose the parent's body update (its list of children, its close condition) per **Edit an issue body safely**: `/to-tickets` leaves the parent alone while it publishes, and the parent still shows its current path.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed. A parked ticket is blocked by its trigger: the issue whose closing makes it due, such as the step before it.
- **Count open blockers**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (open blockers only; 0 means startable). The summary can lag right after an edge is added; confirm a new edge with `gh api repos/<owner>/<repo>/issues/<n>/dependencies/blocked_by --jq '.[].number'`. `gh issue view <n> --json blockedBy` also lists closed blockers, so filter it: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Refer to an issue**: link its title and number together, everywhere (issue bodies, comments, repo files): `[Does the Steering Engine need an install step yet? (#13)](https://github.com/jknowlesdev/career-suitcase/issues/13)`; in a list line, `- [<title> (#n)](<url>): <gist>`. The link sets the title apart from the sentence around it, since titles are often questions. GitHub renders it as one link with the issue's hover card; the `#n` inside the link text is not linked again. The title keeps the reference legible in raw text read through `gh`; the `#n` never changes, so it survives a retitle. A squash-merged PR's commit keeps GitHub's suffix, `<subject> (#<PR>)`. A direct commit to `main` names its ticket in a footer, `Refs: #<issue>`, so `(#n)` in a subject always means a PR. Write new references this way; fix old ones when you touch them.
- **Draft tickets** are T1, T2… until published; before publishing, each T-label becomes its issue's link.
- **Comment on an issue**: `gh issue comment <number> --body "..."`. A session trace opens with its timestamp: `**Session 2026-12-15 15:15 EST:**`.
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Check off criteria**: when a ticket's work merges into its branch, check each acceptance criterion that passed, and post the comment naming the test or check behind each one. That comment is the edit's trace. A criterion not met stays unchecked, with the reason in the comment.
- **Close**: first reconcile the ticket's `.scratch/research/` folder, if it has one (`docs/agents/research.md`); then post the explanation with `gh issue comment <number> --body "..."`, then `gh issue close <number>`. On an already-closed issue, `gh issue close --comment` drops the comment and still exits 0.
- **Reword in place**: when a ticket's question changes, retitle it, move the old text to a comment headed `**Superseded <date>:**`, and, when a reader still needs it, end the body with `Earlier framing: <comment link>`, so its history and the links to it survive. Close a ticket only when it is superseded or no longer relevant, with a comment pointing to where each of its parts went.
- **Ticket bodies**: a body follows the template of the Skill that made it (`/to-tickets`, `/to-spec`, `/wayfinder`, `/triage`); a ticket no Skill made takes the nearest Skill's template, chosen with the User. The body holds the current path only, each decision and live input as one line linking its source; every open ticket shows its current path, or names its fog as fog. A comment traces progress; a decision it carries moves into the body in the same session. A wayfinder decision ticket keeps its answer in its resolution comment, per its Skill.
- **Retire superseded input**: when a decision supersedes an input comment on any ticket, edit that comment down to a one-line pointer to its replacement (`gh api --method PATCH repos/{owner}/{repo}/issues/comments/<comment-id> -f body="..."`), so later sessions read only live input.
- **Edit an issue body safely**: other sessions edit bodies too, a map's most of all. Immediately before writing, re-fetch the body (`gh issue view <n> --json body,updatedAt`); if `updatedAt` changed since you last read it, re-apply your edit to the fresh body. Then diff the new body against the fresh one, and write with `gh issue edit <n> --body-file <file>` only when the diff holds exactly the change the User approved and every step that built the file succeeded. Then post a session trace (**Comment on an issue**) naming in one or two lines what changed and why, since a body edit leaves no event in the issue's timeline.
- **Link a PR to its issue**: open the PR body with `Builds [<title> (#<n>)](<url>)`, or `Part of …` when it covers only some of the issue. Leave out GitHub's closing keywords (close, fix, resolve, in any tense): after merge, close the issue by hand with its resolution comment (**Close**, above), once its Done-when checks pass.

## Private work

GitHub is public, and it holds every ticket and decision, private work included. **Sensitive material** stays only in the private store's Notes: a ticket, map or comment about a **Note** or **Plain file** there cites shapes and counts, never values. A choice about one Job opportunity is a History line on its Note, not a ticket. Find the private store through `git config --get career-suitcase.privateStore`; if the key is unset or `none`, stop and tell the User. When it is unclear whether a ticket's text would reveal Sensitive material, draft it in `.scratch/` and ask the User before writing. Decided in [Does the private store need its career-suitcase plumbing, and is it set up for the skills? (#28)](https://github.com/jknowlesdev/career-suitcase/issues/28); one tracker since [One tracker: all tickets on GitHub, data kept in the private store (#87)](https://github.com/jknowlesdev/career-suitcase/issues/87).

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

GitHub shares one number space across issues and PRs, so an unlinked `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the `## Notes`, Decisions-so-far and Fog sections. `gh issue create --label wayfinder:map`. A standing plan for the map (a close plan, a sequencing) lives in the wayfinder map's `## Notes` section, because sessions load the body, not its comments; comments hold discussion only. Title it `Map: <destination>` and refer to it by name and number, per **Refer to an issue**; maps take no ordinal numbers, since the order of maps changes.
- **Active map**: one at a time, the open `wayfinder:map` with no open blocker. A queued map is blocked by the issue that must finish first, and the wayfinder map's `## Notes` section says so.
- **Size guard**: a map stays readable in one pass: about five open children, and a body of about 40 lines. When work would push it past that, close it at a natural stopping point and chart the next map, rather than growing this one ([Map: build the job search on schemas in career-suitcase (#1)](https://github.com/jknowlesdev/career-suitcase/issues/1) grew too big to read quickly).
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: list the map's open sub-issues with no assignee and no open blocker, in map order; the first wins. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Without sub-issues, read the children from the map's task list instead, and drop any with an assignee or an open issue in its `Blocked by` line.
- **Claim**: `gh issue edit <n> --add-assignee @me`, the first write whenever work starts on a ticket: the one picked in **What's next**, a frontier ticket, or a side thread that becomes the work.
- **Scope check**: right after claiming, re-read the map's Destination and Out of scope, then the ticket's body and every comment. Retire superseded input (under Conventions). If the question has drifted, reframe it with the User: reword it per **Reword in place** (under Conventions), or return it to fog, or rule it out of scope. Then ask the User, as one grilling question, whether the Destination still names what they want next.
- **Resolve**: if the answer links tickets it creates, create and wire them first, so the comment cites real ids. Then `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far.
- **Decisions-so-far lines** read `- [<title> (#n)](<url>): <gist>`, per **Refer to an issue**. This overrides the wayfinder Skill's `[<title>](link)` template.
- **Hand-off**: when the destination is something to build, the wayfinder map's `## Notes` section names `/to-spec` as the hand-off ([ask-matt](../../.agents/skills/ask-matt/SKILL.md), on-ramps). `/to-spec` writes only from the conversation, so first read into the session every child ticket's resolution comment and every input comment on the tickets the map feeds.

## What's next

Run this when the User asks what to work on next, or starts a session without naming a task. Blocking edges set the order; each issue's state names its skill, per the `/ask-matt` router (`.agents/skills/ask-matt/SKILL.md`).

1. List what's in `.scratch/`, handoffs (`.scratch/handoffs/`) first. Handle each handoff before anything else: resume it, or settle it (its open items move to their tickets, per **Settle and trace** in `docs/agents/end-of-session.md`) and delete it. Flag one more than a day old: its tickets may have moved on since. For each other item, name the issue it serves, or recommend a home or deletion, and ask the User.
2. List the open top-level issues with no open blocker. An issue with a parent is reached through that parent (a map's frontier, a spec's tickets), so it is left out here.
   `gh api --paginate 'repos/{owner}/{repo}/issues?state=open&per_page=100' --jq '.[] | select(.pull_request == null and .parent_issue_url == null and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) [\([.labels[].name] | join(","))] \(.title)"'`

   Then list the parked issues, grouped by their open blockers, so each shows what it waits on:
   `gh issue list --state open --limit 200 --json number,title,blockedBy --jq '[.[] | {n: .number, t: .title, b: [.blockedBy.nodes[] | select(.state == "OPEN") | "#\(.number) \(.title)"]} | select(.b | length > 0)] | group_by(.b) | .[] | "waits on \(.[0].b | join(" + ")):", (.[] | "  #\(.n) \(.t)")'`

   Also list the issues in flight, those assigned to the User at any level: `gh issue list --assignee @me --state open --json number,title --jq '.[] | "#\(.number) \(.title)"'`. Recommend resuming one of these before anything new, or setting it down (unassign it).
3. Route each one by this table:

   | Unblocked issue | Skill |
   |---|---|
   | `wayfinder:map` | `/wayfinder <map>`: its **Frontier query** gives the ticket |
   | `ready-for-agent`, a spec with no sub-issues yet | `/to-tickets`, then `/implement-spec` (or `/implement` per ticket) |
   | `ready-for-agent`, a spec with sub-issues | `/implement-spec`, or `/implement` on its first unblocked ticket |
   | `ready-for-agent` ticket | `/implement`, with `/clear` between tickets |
   | `ready-for-human` with decisions still open | `/grill-with-docs`, then `/to-spec` for a multi-session build or `/implement` in the same window |
   | `needs-triage` the User or an agent wrote | `/grill-with-docs` |
   | `needs-triage` someone else wrote | `/triage` |
   | anything else | flag it, route it with the User, and record the routing as a comment on the issue |

4. Recommend one, with its skill and the reason (for example, it unblocks the most other issues). First check that it earns its build at all: name the failure it prevents, and whether a setting, a rule added since or an established outside tool already covers it; try the closest tool on the ticket's own criteria. When one covers all of it, recommend closing it with a comment naming what covers it (**Close**); when one covers part, recommend narrowing it (**Reword in place**); when it is worth doing only later, recommend parking it behind its trigger (**Blocking**). The User picks; claim the issue the work starts on as the session's first write (**Claim**, under Wayfinding operations).

Done when the User has picked and its issue is claimed.
