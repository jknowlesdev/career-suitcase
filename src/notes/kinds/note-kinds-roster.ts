import { schemaOf, type NoteKind } from '../note-kind.ts';
import { careerAnswer } from './career-answer.ts';
import { company } from './company.ts';
import { contact } from './contact.ts';
import { fitCriteria } from './fit-criteria.ts';
import { interviewRound } from './interview-round.ts';
import { jobPosting } from './job-posting.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** Every kind id: the closed list. Adding a kind adds its id here and its entry in `noteKinds`. */
export const kindIds = ['job-opportunity', 'job-posting', 'interview-round', 'career-answer', 'company', 'contact', 'fit-criteria'] as const;

export type KindId = (typeof kindIds)[number];

/** Narrows a string from outside (the CLI, a file) to a KindId. */
export function isKindId(value: unknown): value is KindId {
  return kindIds.includes(value as KindId);
}

/**
 * Every Note kind, by its id. The type checker refuses a missing or unknown id,
 * and an entry whose `kindId` differs from its key; `satisfies` keeps each
 * kind's own schema type, which `Note<Kind>` reads.
 */
export const noteKinds = {
  'job-opportunity': jobOpportunity,
  'job-posting': jobPosting,
  'interview-round': interviewRound,
  'career-answer': careerAnswer,
  company,
  contact,
  'fit-criteria': fitCriteria
} satisfies { [Id in KindId]: NoteKind & { kindId: Id } };

/** The Note kind whose `schema:` value is `schema`; undefined when no kind's is. */
export function kindOfSchema(schema: unknown): NoteKind | undefined {
  return Object.values(noteKinds).find((kind) => schemaOf(kind.kindId) === schema);
}
