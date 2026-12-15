import type { NoteKind } from '../note-kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** The closed list of Note kinds. Adding a kind is one line here. */
export const noteKinds: readonly NoteKind[] = [jobOpportunity];

export type { NoteKind, Placement } from '../note-kind.ts';
