# Subagents

A subagent is any agent this session starts, forks included (a fork keeps this session's model and effort).

## Pick model and effort

Pick from this guide, using judgment for the job at hand. The User may override any pick.

| Job | Model | Effort |
|---|---|---|
| Reading a web page | haiku | low |
| Searching the codebase, docs lookups | sonnet | medium |
| Wayfinder research tickets, `/research` | opus | high |
| Breadth surveys (names, options) | opus | high |
| Judging what is public-safe in the private store | opus | high |
| `/code-review` reviewers | opus | high |
| `/implement-spec` explorer, merger | sonnet | medium |
| `/implement-spec` implementer | sonnet (opus for hard tickets) | high |
| Bulk mechanical edits | haiku | low |

To quote a page word for word, or one past about 40 KB, `curl` it into `.scratch/<task>/` and extract the section: WebFetch hands back a summary past that point.

## Announce and brief

- Before starting one, tell the User in one line what it will do (the brief, in plain words), its model and effort, and whether it runs in the background. Here the Agent tool runs every agent in the background: say so, end the turn, and act on the report when it arrives.
- Wait for the User's OK when the pick is opus at `high` or above, any `xhigh` or `max`, or three or more agents at once. Add one line naming the best alternative and why it isn't the pick. Otherwise go.
- Brief it with the real artifact (file tree, current contents), not only a description of it. Name the `.scratch/<task>/` folder it writes any file to. When its report feeds a decision, save the report there verbatim before acting on it.
- **Sensitive material:** when an agent's task would gain from the private store, ask the User before launch, and quote their grant in its launch brief. Such an agent reads at run time, keeps store content off disk, and reports counts and features only.
- Subagents start their own subagents only at the announce-only tier. When a job needs more, they report back and the main session asks the User.

## Judge the result

If the result is thin, says what it could not check, or contradicts itself, tell the User in one line what is missing and what rerun you would suggest (one level higher; `max` only this way). Rerun only with the User's OK.
