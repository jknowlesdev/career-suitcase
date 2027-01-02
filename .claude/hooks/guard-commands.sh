#!/bin/bash
# PreToolUse hook for Bash. Interim, until the guard checker is built
# (ticket: What guards protect the public repo?).
#   block (exit 2): destructive git commands
#   ask (dialog):   every git push, hard-to-undo gh writes, in-place shell
#                   edits (sed -i, perl -pi), and every git commit except a
#                   plain one off main by a subagent, or in a session the User
#                   switched the dialog off for (docs/agents/commits.md)
#   no output:      everything else, left to settings.json
# Each part of a chained command (&&, ||, ;, |, newline) is checked on its own,
# and options before the subcommand (git -C <path>, gh -R <repo>) are skipped.
# Tests: .claude/hooks/guard-commands.test.sh (run it after any change here).
#
# Known gaps, and who owns each:
#   bash -c "...", scripts and $(...) go unseen: the full guard (#8)
#   a quoted && or ; still splits the command, so text inside quotes can be
#     read as a command; that errs toward asking or blocking: the full guard (#8)
#   what a push holds is not checked here: .githooks/pre-push (#21)

INPUT=$(cat)
COMMAND=$(jq -r '.tool_input.command // empty' <<< "$INPUT")

ASK_REASON=""
COMMITS=0

block() {
  echo "BLOCKED: '$1' is destructive. The User has prevented agents from running it." >&2
  exit 2
}

ask() {
  # each distinct reason once, joined with "; "
  [[ "; $ASK_REASON; " == *"; $1; "* ]] || ASK_REASON="${ASK_REASON:+$ASK_REASON; }$1"
}

# No dialog for a plain "git commit" off main, by a subagent or in a session the User switched it off for.
commit_without_dialog() {
  local cwd branch agent session
  [[ "$COMMAND" == "git commit "* && "$COMMAND" != *"git switch"* && "$COMMAND" != *"git checkout"* ]] || return 1
  cwd=$(jq -r '.cwd // empty' <<< "$INPUT")
  branch=$(git -C "${cwd:-.}" symbolic-ref --short -q HEAD) && [ "$branch" != main ] || return 1
  agent=$(jq -r '.agent_id // empty' <<< "$INPUT")
  session=$(jq -r '.session_id // empty' <<< "$INPUT")
  [ -n "$agent" ] || [[ -n "$session" && -f "$CLAUDE_PROJECT_DIR/.scratch/commits-ok-$session" ]]
}

check_git() {
  # $@: words after "git"
  while [ $# -gt 0 ]; do
    case "$1" in
      -C|-c|--git-dir|--work-tree|--namespace) shift 2 ;;
      -*) shift ;;
      *) break ;;
    esac
  done
  local sub="$1"; shift
  local args=" $* "
  case "$sub" in
    push)
      case "$args" in
        *" --force"*|*" -f "*|*" --mirror "*) block "git push $*" ;;
      esac
      ask "git push: the User approves every push" ;;
    commit)
      COMMITS=$((COMMITS + 1))
      { [ "$COMMITS" -eq 1 ] && commit_without_dialog; } || ask "git commit: the User reviews each commit message" ;;
    reset)   [[ "$args" == *" --hard"* ]] && block "git reset $*" ;;
    clean)   [[ "$args" =~ \ (-[a-zA-Z]*f[a-zA-Z]*|--force)\  ]] && block "git clean $*" ;;
    branch)  [[ "$args" =~ \ (-D|-[a-zA-Z]*D[a-zA-Z]*)\  ]] && block "git branch $*" ;;
    checkout|restore) [[ "$args" == *" . "* ]] && block "git $sub $*" ;;
  esac
}

check_gh() {
  # $@: words after "gh"
  while [ $# -gt 0 ]; do
    case "$1" in
      -R|--repo|--hostname) shift 2 ;;
      -*) shift ;;
      *) break ;;
    esac
  done
  local group="$1" action="$2"
  [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift
  local args=" $* "
  case "$group" in
    pr)       [[ "$action" =~ ^(merge|close|lock|unlock|revert)$ ]] && ask "gh pr $action: hard to undo" ;;
    issue)    [[ "$action" =~ ^(delete|transfer|lock|unlock|pin|unpin)$ ]] && ask "gh issue $action: hard to undo" ;;
    repo)     [[ "$action" =~ ^(view|list|clone)$ ]] || ask "gh repo $action: changes a repo" ;;
    label)    [[ "$action" =~ ^(list)$ ]] || ask "gh label $action: changes labels" ;;
    release)  [[ "$action" =~ ^(view|list|download)$ ]] || ask "gh release $action: changes a release" ;;
    secret|variable) [[ "$action" =~ ^(list|get)$ ]] || ask "gh $group $action: changes repo settings" ;;
    workflow) [[ "$action" =~ ^(view|list)$ ]] || ask "gh workflow $action: runs or changes a workflow" ;;
    run)      [[ "$action" =~ ^(view|list|watch|download)$ ]] || ask "gh run $action: changes a run" ;;
    api)
      # api has no action word: $action is the endpoint, $args the rest
      local all=" $action $* "
      if [[ "$all" =~ \ (-X|--method)[\ =]*([A-Za-z]+) ]] && [ "$(printf '%s' "${BASH_REMATCH[2]}" | tr a-z A-Z)" != "GET" ]; then
        ask "gh api ${BASH_REMATCH[2]}: writes to GitHub"
      elif [[ "$all" =~ \ (-f|-F|--field|--raw-field|--input)[\ =] ]] && ! [[ "$all" =~ \ (-X|--method)[\ =]*[Gg][Ee][Tt] ]]; then
        ask "gh api with fields: writes to GitHub"
      fi ;;
  esac
}

EDIT_REASON="in-place edit: use Edit so the User sees the diff"

check_sed() {
  # $@: words after "sed"; -i may follow the script, so every word is checked.
  # GNU -i and BSD -I, alone or ending a flag cluster; --in matches any
  # abbreviation of --in-place, which GNU accepts
  local word
  for word in "$@"; do
    [[ "$word" =~ ^(-[aEnrsuzl]*[iI]|--in) ]] && ask "$EDIT_REASON"
  done
}

check_perl() {
  # $@: words after "perl"; -i inside a cluster of switches that take no argument
  local word
  for word in "$@"; do
    [[ "$word" =~ ^-[aclnpsTtuUwW0-9]*i ]] && ask "$EDIT_REASON"
  done
}

while IFS= read -r part; do
  read -ra words <<< "$part"
  # skip leading VAR=value assignments, wrappers and shell keywords
  while [ ${#words[@]} -gt 0 ] && [[ "${words[0]}" =~ ^[A-Za-z_][A-Za-z0-9_]*=|^(env|command|time|nohup|if|then|elif|else|while|until|do|!|\{)$ ]]; do
    words=("${words[@]:1}")
  done
  [ ${#words[@]} -eq 0 ] && continue
  case "$(basename -- "${words[0]}")" in
    git) check_git "${words[@]:1}" ;;
    gh)  check_gh "${words[@]:1}" ;;
  esac
  # an in-place editor can sit behind a keyword or wrapper (do, then, xargs,
  # sudo, find -exec), so any word naming one is checked with the words after it
  for i in "${!words[@]}"; do
    case "${words[i]##*/}" in
      sed|gsed) check_sed "${words[@]:i+1}" ;;
      perl)     check_perl "${words[@]:i+1}" ;;
    esac
  done
done < <(printf '%s\n' "$COMMAND" | perl -pe 's/(&&|\|\||;|\|)/\n/g')

if [ -n "$ASK_REASON" ]; then
  jq -n --arg r "$ASK_REASON" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $r}}'
fi
exit 0
