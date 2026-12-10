# Implement in view

An extension to the installed `/implement` Skill, for the User's visibility.

1. **Mode check.** Before the first change, ask the User to confirm Claude Code is in Ask before edits, and whether they want to work guided (the User types each step) or by watching (the agent changes files and the User approves each diff).
2. **Pre-flight.** List the red/green cycles planned, one line each, and wait for the User's yes.
3. **One cycle at a time.** 🔴 Write the test with Edit or Write, so the User sees it as a diff. Run that one test file, quote the failing lines and say why it fails. 🟢 Make the change with Edit or Write, run the file again, and quote the result. Then pause for the User's "next" or a question. Suggest the User keep `pnpm vitest` running in their own terminal to watch every run live.
4. **New dependencies.** Ask before adding any package the spec does not name, with what it does and why.

Done when every change reached the User as its own diff and every cycle ended on a pause.
