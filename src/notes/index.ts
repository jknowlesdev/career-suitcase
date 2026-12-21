// The notes module: create and check Notes in a store. #119 replaces createNote and checkNotes with load and save.
export { checkNotes } from './check-notes.ts';
export { createNote, type CreateResult } from './create-note.ts';
export { kindIds } from './kinds/note-kinds-roster.ts';
export { load } from './load.ts';
export type { Note } from './note.ts';
export type { Change } from './change.ts';
export { save, type SaveResult } from './save.ts';
export { ruleIds, type Problem, type RuleId } from './problem.ts';
