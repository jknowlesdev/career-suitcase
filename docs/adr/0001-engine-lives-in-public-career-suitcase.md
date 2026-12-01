# The Engine lives in career-suitcase, a public repo

The **Engine** moves out of the `notes` Vault into career-suitcase, a public GitHub repo that is its single source of truth. The notes Vault's own ADR 0001 kept the Engine inside the Vault until "a second vault, a second machine, or publishing"; publishing has now arrived. Because the repo is public, no **Sensitive material** enters it, and nothing is copied from the `notes` git history: only fresh copies of files cleared as public-safe.

## Considered Options

- **Keep the Engine in `engine/` inside the notes Vault** (the previous decision). Dropped: it can't be published or reused from other workspaces without exposing the Vault.
- **A separate private repo.** Rejected: the Engine is meant to be shown, and to serve as portfolio evidence of agentic engineering.

## Consequences

- The notes Vault keeps only Sensitive material and private records, and loads the Engine from career-suitcase. Its `engine/`, its ADR 0001 and its wayfinding setup (`tickets/foundation/`) are retired once their content has moved.
- The previous map named publishing as the trigger for the Memcrate rework (notes ADR 0002), so that rework is now in play.
