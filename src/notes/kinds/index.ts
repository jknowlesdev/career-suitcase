// Holds the kind list for now: #66 step 2, PR 2 moves it into note-kinds.ts, leaving only exports here (CODING_STANDARDS.md, "An entry file only exports").
import type { NoteKind } from '../note-kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** The closed list of Note kinds. Adding a kind is one line here. */
export const noteKinds: readonly NoteKind[] = [jobOpportunity];

export type { NoteKind, Placement } from '../note-kind.ts';
