#!/bin/bash
# Cases for guard-commands.sh: block, ask, or none (no opinion).
# usage: .claude/hooks/guard-commands.test.sh [hook]; exits non-zero on any FAIL
hook="${1:-$(dirname "$0")/guard-commands.sh}"; fails=0
test_expect() { # expected command [reason the output must contain]
  out=$(jq -n --arg c "$2" '{tool_input:{command:$c}}' | "$hook" 2>/dev/null); code=$?
  if [ $code -eq 2 ]; then got=block; elif [[ "$out" == *'"ask"'* ]]; then got=ask; else got=none; fi
  if [ -n "$3" ] && [[ "$out" != *"$3"* ]]; then got="$got, reason missing"; fi
  if [ "$got" = "$1" ]; then echo "PASS $got  | $2"; else echo "FAIL want=$1 got=$got | $2"; fails=$((fails+1)); fi
}
test_expect ask   'git push origin main'
test_expect ask   'git -C /Users/x/repo push origin main'
test_expect ask   'cd /x && git status && git push -q origin main && git log --oneline -1'
test_expect ask   'git -c core.x=y push'
test_expect ask   'FOO=1 git push'
test_expect block 'git push --force origin main'
test_expect block 'git push -f'
test_expect block 'git push --force-with-lease'
test_expect block 'git reset --hard HEAD~1'
test_expect block 'git clean -fd'
test_expect block 'git clean -df'
test_expect block 'git branch -D old'
test_expect block 'git checkout .'
test_expect block 'git restore .'
test_expect none  'git status'
test_expect ask   'git commit -m "push the button"'
test_expect ask   'git -C /x commit --amend -m m'
test_expect ask   'git add a && git commit -m m'
test_expect none  'echo git push'
test_expect none  'git log --grep push'
test_expect none  'git branch -d merged'
test_expect none  'git reset --soft HEAD~1'
test_expect none  'gh issue comment 5 --body "x"'
test_expect none  'gh issue create --title t --body b'
test_expect none  'gh pr create --title t --body-file x'
test_expect none  'gh api --paginate repos/o/r/issues/1/sub_issues --jq .'
test_expect none  'gh api repos/o/r/issues/5 --jq .id'
test_expect ask   'gh api --method POST repos/o/r/issues/5/sub_issues -F sub_issue_id=1'
test_expect ask   'gh api repos/o/r/issues/5/sub_issues -F sub_issue_id=1'
test_expect ask   'gh api -X DELETE repos/o/r/git/refs/heads/x'
test_expect ask   'gh pr merge 30 --squash'
test_expect ask   'gh -R o/r pr merge 30'
test_expect ask   'gh repo delete o/r'
test_expect none  'gh repo view --json nameWithOwner'
test_expect ask   'gh label create foo'
test_expect none  'gh label list'
test_expect ask   'gh secret set X'
test_expect ask   'gh issue delete 5'
# git and gh behind a shell keyword
test_expect block 'for r in origin; do git push --force $r main; done'
test_expect ask   'if true; then git push origin main; fi'
test_expect ask   'if false; then :; else git push; fi'
test_expect ask   'if git push; then echo ok; fi'
test_expect ask   'if false; then :; elif git push; then :; fi'
test_expect ask   'while git push; do :; done'
test_expect ask   'until git push; do sleep 1; done'
test_expect ask   '! git push'
test_expect ask   '{ git push; }'
test_expect block 'if true; then ! git reset --hard; fi'
test_expect ask   'for r in a; do FOO=1 git push $r; done'
test_expect ask   'for n in 1 2; do gh issue delete $n; done'
test_expect none  'for n in 1 2; do git status; gh issue view $n; done'
test_expect none  'echo then git push'
edit='in-place edit: use Edit so the User sees the diff'
test_expect ask   "sed -i 's/a/b/' f" "$edit"
test_expect ask   "sed -i '' 's/a/b/' f"
test_expect ask   "sed -i.bak 's/a/b/' f"
test_expect ask   "sed --in-place 's/a/b/' f"
test_expect ask   "sed --in-place=.bak 's/a/b/' f"
test_expect ask   "sed -Ei 's/a/b/' f"
test_expect ask   "sed -ni 's/a/b/p' f"
test_expect ask   "sed 's/a/b/' -i f"
test_expect ask   "/usr/bin/sed -i 's/a/b/' f"
test_expect ask   "gsed -i 's/a/b/' f"
test_expect none  "sed -n '1,5p' f"
test_expect none  "sed 's/a/b/' f"
test_expect none  "sed -E 's/a/b/' f"
test_expect ask   "perl -pi -e 's/a/b/' f" "$edit"
test_expect ask   "perl -pi.bak -e 's/a/b/' f"
test_expect ask   "perl -i -pe 's/a/b/' f"
test_expect ask   "perl -0pi -e 's/a/b/' f"
test_expect ask   "perl -i.bak -ne 'print' f"
test_expect none  "perl -ne 'print if /a/' f"
test_expect none  "perl -e 'print 1'"
test_expect none  "perl -lne 'print' f"
test_expect none  "perl -Mstrict -ne 'print' f"
test_expect ask   "cd x && sed -i 's/a/b/' f" "$edit"
test_expect ask   "echo hi; perl -pi -e 's/a/b/' f"
test_expect ask   "ls | sed -i 's/a/b/' f"
test_expect ask   "git status && echo ok; perl -0pi -e 's/a/b/' f"
test_expect ask   "for f in a b; do sed -i 's/a/b/' \$f; done" "$edit"
test_expect ask   "if true; then perl -pi -e 's/a/b/' f; fi"
test_expect ask   "git ls-files | xargs sed -i 's/a/b/'"
test_expect ask   "git ls-files -z | xargs -0 sed -i 's/a/b/'"
test_expect ask   "find . -name '*.md' -exec sed -i 's/a/b/' {} +"
test_expect ask   "sudo sed -i 's/a/b/' f"
test_expect none  "grep -rn 'sed -i' ."
test_expect ask   "sed -I '' 's/a/b/' f" "$edit"
test_expect ask   "sed -I.bak 's/a/b/' f"
test_expect ask   "sed -ai 's/a/b/' f"
test_expect ask   "sed --in 's/a/b/' f"
test_expect ask   "git commit -m m && sed -i 's/a/b/' f" "\"git commit: the User reviews each commit message; $edit\""
test_expect ask   "sed -i 's/a/b/' f && sed -i 's/c/d/' g" "\"$edit\""
# Commits without a dialog: the hook reads the branch at cwd, the agent id, and
# the session's marker file under $CLAUDE_PROJECT_DIR/.scratch.
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git init -q -b main "$tmp/main"; git init -q -b feat/x "$tmp/branch"
mkdir "$tmp/.scratch"; touch "$tmp/.scratch/commits-ok-on"
test_commit() { # expected checkout agent_id session_id command
  out=$(jq -n --arg d "$tmp/$2" --arg a "$3" --arg s "$4" --arg c "$5" \
    '{cwd:$d, session_id:$s, tool_input:{command:$c}} + (if $a == "" then {} else {agent_id:$a} end)' \
    | CLAUDE_PROJECT_DIR="$tmp" "$hook" 2>/dev/null); code=$?
  if [ $code -eq 2 ]; then got=block; elif [[ "$out" == *'"ask"'* ]]; then got=ask; else got=none; fi
  label="$2 agent=${3:-no} session=$4 | $5"
  if [ "$got" = "$1" ]; then echo "PASS $got  | $label"; else echo "FAIL want=$1 got=$got | $label"; fails=$((fails+1)); fi
}
test_commit none  branch a1 off 'git commit -m m'
test_commit none  branch '' on  'git commit -m m'
test_commit ask   branch '' off 'git commit -m m'
test_commit ask   main   a1 off 'git commit -m m'
test_commit ask   main   '' on  'git commit -m m'
test_commit ask   gone   a1 on  'git commit -m m'
test_commit ask   branch a1 on  'git -C ../main commit -m m'
test_commit ask   branch a1 on  'cd ../main && git commit -m m'
test_commit ask   branch a1 on  'git commit -m m && git switch main && git commit -m m'
test_commit ask   branch a1 on  'git commit -m m && git -C ../main commit -m m'
test_commit ask   branch a1 on  'git commit -m m; cd ../main && git commit -m m'
test_commit ask   branch a1 on  'git commit -m m && git push'
test_commit block branch a1 on  'git commit -m m && git push --force'
echo "fails=$fails"
[ "$fails" -eq 0 ]
