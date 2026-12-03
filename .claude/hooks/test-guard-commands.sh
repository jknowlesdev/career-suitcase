#!/bin/bash
# Cases for guard-commands.sh: block, ask, or none (no opinion).
# usage: .claude/hooks/test-guard-commands.sh [hook]; exits non-zero on any FAIL
hook="${1:-$(dirname "$0")/guard-commands.sh}"; fails=0
t() { # expected command
  out=$(jq -n --arg c "$2" '{tool_input:{command:$c}}' | "$hook" 2>/dev/null); code=$?
  if [ $code -eq 2 ]; then got=block; elif [[ "$out" == *'"ask"'* ]]; then got=ask; else got=none; fi
  if [ "$got" = "$1" ]; then echo "PASS $got  | $2"; else echo "FAIL want=$1 got=$got | $2"; fails=$((fails+1)); fi
}
t ask   'git push origin main'
t ask   'git -C /Users/x/repo push origin main'
t ask   'cd /x && git status && git push -q origin main && git log --oneline -1'
t ask   'git -c core.x=y push'
t ask   'FOO=1 git push'
t block 'git push --force origin main'
t block 'git push -f'
t block 'git push --force-with-lease'
t block 'git reset --hard HEAD~1'
t block 'git clean -fd'
t block 'git clean -df'
t block 'git branch -D old'
t block 'git checkout .'
t block 'git restore .'
t none  'git status'
t ask   'git commit -m "push the button"'
t ask   'git -C /x commit --amend -m m'
t ask   'git add a && git commit -m m'
t none  'echo git push'
t none  'git log --grep push'
t none  'git branch -d merged'
t none  'git reset --soft HEAD~1'
t none  'gh issue comment 5 --body "x"'
t none  'gh issue create --title t --body b'
t none  'gh pr create --title t --body-file x'
t none  'gh api --paginate repos/o/r/issues/1/sub_issues --jq .'
t none  'gh api repos/o/r/issues/5 --jq .id'
t ask   'gh api --method POST repos/o/r/issues/5/sub_issues -F sub_issue_id=1'
t ask   'gh api repos/o/r/issues/5/sub_issues -F sub_issue_id=1'
t ask   'gh api -X DELETE repos/o/r/git/refs/heads/x'
t ask   'gh pr merge 30 --squash'
t ask   'gh -R o/r pr merge 30'
t ask   'gh repo delete o/r'
t none  'gh repo view --json nameWithOwner'
t ask   'gh label create foo'
t none  'gh label list'
t ask   'gh secret set X'
t ask   'gh issue delete 5'
echo "fails=$fails"
[ "$fails" -eq 0 ]
