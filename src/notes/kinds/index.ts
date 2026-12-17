// Holds the kind list for now: #66 step 2, PR 2 moves it into note-kinds.ts, leaving only exports here (CODING_STANDARDS.md, "An entry file only exports").
import type { KindId, NoteKind } from '../note-kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** Every Note kind, by its id. The type checker refuses a missing or unknown id. */
export const noteKinds: Record<KindId, NoteKind> = {
  'job-opportunity': jobOpportunity
};

export { isKindId, kindIds, schemaOf, type KindId, type NoteKind, type Placement } from '../note-kind.ts';
