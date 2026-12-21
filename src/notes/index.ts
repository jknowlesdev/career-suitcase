// The notes module: `load` reads and checks the Notes in a store; `save` is the only way to write them (ADR 0007).
export type { Change } from './change.ts';
export { kindIds } from './kinds/note-kinds-roster.ts';
export { load } from './load.ts';
export type { Note } from './note.ts';
export { ruleIds, type Problem, type RuleId } from './problem.ts';
export { save, type SaveResult } from './save.ts';
