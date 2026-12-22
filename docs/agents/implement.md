# Implement in view

An extension to the installed `/implement` Skill, for the User's visibility.

1. **Mode check.** Before the first change, ask the User to confirm Claude Code is in Ask before edits, and whether they want to work guided (the User types each step) or by watching (the agent changes files and the User approves each diff).
2. **Pre-flight.** Show the planned red/green cycles as the **cycle table** and wait for the User's yes. Every deliverable the ticket body names, prose included, maps to a cycle row. The table has one row per cycle, with headers **#**, **Cycle**, **Code**, **Test**, **Status**. Code and Test are linked `file:line` (an unlinked path until the file exists), and Status shows ✅ or ⬅️ next. Below it, one **After:** line lists the steps that follow the cycles. A cycle that changes what a test asserts names the source line that produces the asserted output, read before the table goes out; each cycle runs green on its own.
3. **Differential check.** When a ticket swaps an implementation and keeps its behavior (the old code is the spec), run the old and new code over the edge cases in `.scratch/` before the swap commits, comparing the same fields, and list every difference; each one becomes a test or a question for the User ([*Working Effectively with Legacy Code*](../influences.md): pin down how it behaves before changing it).
4. **One cycle at a time.** 🔴 Write the test with Edit or Write, so the User sees it as a diff. Run that one test file, quote the failing lines and say why it fails. 🟢 Make the change with Edit or Write, run the file again, and quote the result. Then pause for the User's "next" or a question, showing the cycle table with fresh line numbers. When answering a question at a pause, name the next cycle in one line in place of the table. Suggest the User keep `pnpm vitest` running in their own terminal to watch every run live.
5. **New dependencies.** Ask before adding any package the spec does not name, with what it does and why.

Done when every change reached the User as its own diff and every cycle ended on a pause.
