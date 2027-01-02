#!/bin/bash
# Cases for pre-push: each makes a temporary repo, remote and private store, and
# runs a real `git push` through the hook. Every term here is made up.
# usage: .githooks/pre-push.test.sh; exits non-zero on any FAIL
hooks="$(cd "$(dirname "$0")" && pwd)"
work=$(mktemp -d) && trap 'rm -rf "$work"' EXIT
# inside a git hook, these variables name the repo being committed to
unset $(git rev-parse --local-env-vars)
export GIT_CONFIG_NOSYSTEM=1
count=0

# The steps a case is made of, run inside its repo
deny()   { mkdir -p ../store/guards && printf "$1" > ../store/guards/denied-terms.txt; }
change() { mkdir -p "$(dirname "$1")" && printf "$2" > "$1" && git add -Af; } # path text
commit() { git commit -q --allow-empty -m "${1:-docs: a demo change}"; }
add()    { change "$1" "$2" && commit "$3"; } # path text [message]
push()   { git -c core.hooksPath="$hooks" push -q origin "$@" 2>&1; }

test_push() { # expected(pass|block) name steps [text the output must contain]; the last step is the push
  count=$((count + 1)); local id; id=$(printf '%03d' $count)
  (
    mkdir "$work/$id" && cd "$work/$id" || exit 1
    export GIT_CONFIG_GLOBAL="$PWD/gitconfig"
    git config --global user.name Demo; git config --global user.email demo@example.com
    git config --global career-suitcase.privateStore "$PWD/store"
    git init -q -b main repo; git init -q --bare remote.git
    cd repo && git remote add origin ../remote.git
    out=$(eval "$3"); code=$?
    [ $code -eq 0 ] && got=pass || got=block
    [[ $got = block && "$out" != *"Push blocked"* ]] && got="$got, but not by the hook"
    [[ -n "$4" && "$out" != *"$4"* ]] && got="$got, message missing"
    if [ "$got" = "$1" ]; then echo "PASS $got  | $2"; else echo "FAIL want=$1 got=$got | $2 | $out"; fi
  ) > "$work/$id.out" 2>&1 &
  [ $((count % 8)) -eq 0 ] && wait
}

# what matches
test_push block 'a term'                         'deny "Zephyr\n"; add n.md "I met Zephyr.\n"; push main' 'commit'
test_push block 'a term of two words'            'deny "Zephyr Robotics\n"; add n.md "At Zephyr Robotics.\n"; push main'
test_push pass  'one word of a two-word term'    'deny "Zephyr Robotics\n"; add n.md "Zephyr wind\n"; push main'
test_push block 'a term in another case'         'deny "Zephyr\n"; add n.md "ZEPHYR\n"; push main'
test_push block 'a hyphenated term'              'deny "Zephyr Robotics\n"; add n.md "zephyr-robotics\n"; push main'
test_push block 'a term beside an underscore'    'deny "Zephyr\n"; add n.md "zephyr_notes\n"; push main'
test_push block 'a term ending in punctuation'   'deny "Fizz & Co.\n"; add n.md "At Fizz & Co. today\n"; push main'
test_push block 'a term with regex characters'   'deny "Q++ (Guild)\n"; add n.md "The Q++ (Guild) met\n"; push main'
test_push block 'a term with an accent'          'deny "Ren\303\251\n"; add n.md "I met Ren\303\251 today\n"; push main'
test_push pass  'a term inside a longer word'    'deny "Ann\n"; add n.md "Planning the annual review\n"; push main'
test_push pass  'a clean push'                   'deny "Zephyr\n"; add n.md "I met no one\n"; push main'

# where it is
test_push block 'in a commit message'            'deny "Zephyr\n"; add n.md "x\n" "docs: meet Zephyr"; push main'
test_push block 'in a message bullet'            'deny "Zephyr\n"; add n.md "x\n" "docs: a change

- met Zephyr"; push main'
test_push block 'in an empty file'"'"'s name'    'deny "Zephyr\n"; add "a b/Zephyr.md" ""; push main'
test_push block 'in a file holding a NUL byte'   'deny "Zephyr\n"; add n.bin "a\000b Zephyr c\n"; push main'
test_push block 'in a branch name'               'deny "Zephyr\n"; add n.md "x\n"; push main:refs/heads/zephyr-1' 'branch or tag name'
test_push block 'in a tag name'                  'deny "Zephyr\n"; add n.md "x\n"; push main:refs/tags/zephyr-1' 'branch or tag name'

test_push block 'shown as the line that holds it' 'deny "Zephyr\n"; add n.md "x\nLunch with Zephyr\n"; push main' '+lunch with zephyr'

# which commits
test_push block 'added, then removed'            'deny "Zephyr\n"; add n.md "Zephyr\n"; add n.md "x\n"; push main'
test_push block 'only in a merge'                'deny "Zephyr\n"; add n.md "x\n"; git switch -q -c side; add s.md "s\n"; git switch -q main; git merge -q --no-ff --no-commit side; add m.md "Zephyr\n"; push main'
test_push pass  'already on the remote'          'deny "Quint\n"; add n.md "x\n"; git branch topic; add n.md "Zephyr\n"; push main; deny "Zephyr\n"; git switch -q topic; add t.md "t\n"; git merge -q --no-edit main; push topic'
test_push pass  'deleting the file that holds it' 'deny "Quint\n"; add zephyr.md "Zephyr\n"; push main; deny "Zephyr\n"; git rm -q zephyr.md; commit; push main'
test_push pass  'deleting the branch it names'   'deny "Quint\n"; add n.md "x\n"; push main:refs/heads/zephyr-1; deny "Zephyr\n"; push --delete zephyr-1'

# the list
test_push block 'missing'                        'add n.md "x\n"; push main' 'denied-terms.txt'
test_push block 'holding only comments'          'deny "# People\n\n"; add n.md "x\n"; push main' 'denied-terms.txt'
test_push block 'holding a regex line'           'deny "Ann\nre:Qu[ai]nt\n"; add n.md "x\n"; push main' 're:'
test_push block 'with no private store set'      'git config --global --unset career-suitcase.privateStore; add n.md "x\n"; push main' 'career-suitcase.privateStore'
test_push pass  'with the private store set to none' 'git config --global career-suitcase.privateStore none; add n.md "x\n"; push main'
test_push block 'with Windows line endings'      'deny "Ann\r\nZephyr\r\n"; add n.md "I met Zephyr\n"; push main'
test_push pass  'takes no term from a comment'   'deny "# People\n\n  Ann  \n"; add n.md "People\n"; push main'

# *.local.* files
test_push block 'a *.local.* file'               'deny "Zephyr\n"; add a/settings.local.json "{}\n"; push main' '.local.'
test_push block 'a *.local.* file, with no private store' 'git config --global career-suitcase.privateStore none; add notes.local.md "x\n"; push main' '.local.'

# spellings of one term
test_push block 'a term after %20 in a link'     'deny "Zephyr\n"; add n.md "[x](notes/Lunch%%20Zephyr.md)\n"; push main' '+[x]'
test_push block 'a term after an escaped line break' 'deny "Zephyr\n"; add n.ts "\"hi\\\\nZephyr\"\n"; push main' '+"hi'
test_push block 'a curly apostrophe for a straight one' 'deny "O'"'"'Zephyr\n"; add n.md "I met O\342\200\231Zephyr\n"; push main' '+i met'
test_push block 'a no-break space in a two-word term' 'deny "Zephyr Robotics\n"; add n.md "At Zephyr\302\240Robotics\n"; push main' '+at'
test_push block 'a space for the hyphen in the list' 'deny "Zephyr-Robotics\n"; add n.md "At Zephyr Robotics\n"; push main' '+at'
test_push block 'a list with a byte order mark'  'deny "\357\273\277Zephyr\n"; add n.md "I met Zephyr\n"; push main' '+i met'
test_push block 'a list line with a comment after the term' 'deny "Ann\nZephyr  # a person\n"; add n.md "x\n"; push main' 'own line'

# settings that would hide a term
test_push block 'allowed by a .gitallowed file'  'deny "Zephyr\n"; add .gitallowed "met\n"; add n.md "I met Zephyr\n"; push main' '+i met'
test_push block 'allowed by the git config'      'deny "Zephyr\n"; git config --global secrets.allowed "(oops"; add n.md "I met Zephyr\n"; push main' '+i met'
test_push block 'in a first commit git is set to hide' 'deny "Zephyr\n"; git config --global log.showRoot false; add n.md "I met Zephyr\n"; push main' '+i met'
test_push block 'in a commit git replace covers' 'deny "Zephyr\n"; add n.md "x\n"; add n.md "I met Zephyr\n"; git replace HEAD HEAD~1; push main' '+i met'

# git-secrets itself
test_push block 'git-secrets not installed'      'deny "Zephyr\n"; add n.md "x\n"; PATH=/usr/bin:/bin push main' 'git-secrets'

wait
cat "$work"/*.out
! grep -q '^FAIL' "$work"/*.out && [ "$(cat "$work"/*.out | grep -c '^PASS')" -eq $count ]
