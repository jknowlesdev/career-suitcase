/**
 * The check that spans the notes module's entry points: rule-id coverage. Each entry point's tests are in `index.<entry>.test.ts`.
 * The store fixture and the tables of cases are in `test-utils/`. How they are laid out: **Tests** in CODING_STANDARDS.md.
 */
import { describe, expect, test } from 'vitest';
// The rule-id coverage test needs the full list, which callers of the module don't.
import { ruleIds } from './problem.ts';
import { brokenAnswers, brokenNotes, brokenRounds, movedNotes, unknownPaths } from './test-utils/load-cases.ts';
import { refusedChanges } from './test-utils/save-cases.ts';

describe('rule ids', () => {
  test('every rule id has a failing case', () => {
    const cases = [...refusedChanges, ...brokenNotes, ...brokenRounds, ...brokenAnswers, ...movedNotes, ...unknownPaths];
    const covered = new Set(cases.map(({ rule }) => rule));

    expect(ruleIds.filter((id) => !covered.has(id))).toEqual([]);
  });
});
