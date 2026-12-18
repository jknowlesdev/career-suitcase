import type { NoteKind } from '../note-kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** Every kind id: the closed list. Adding a kind adds its id here and its entry in `noteKinds`. */
export const kindIds = ['job-opportunity'] as const;

export type KindId = (typeof kindIds)[number];

/** Narrows a string from outside (the CLI, a file) to a KindId. */
export function isKindId(value: unknown): value is KindId {
  return kindIds.includes(value as KindId);
}

/**
 * Every Note kind, by its id. The type checker refuses a missing or unknown id,
 * and an entry whose `kindId` differs from its key.
 */
export const noteKinds: { [Id in KindId]: NoteKind & { kindId: Id } } = {
  'job-opportunity': jobOpportunity
};
