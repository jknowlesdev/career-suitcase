import { z } from 'zod';
import { NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';

/** Every stage belongs to exactly one status (decided in #41). */
export const statusOfStage = {
  drafting: 'open',
  applied: 'open',
  interviewing: 'open',
  offer: 'open',
  skipped: 'closed',
  withdrawn: 'closed',
  rejected: 'closed',
  unresponsive: 'closed',
  declined: 'closed',
  accepted: 'closed'
} as const;

export type Stage = keyof typeof statusOfStage;

const FIRST_STAGE: Stage = 'drafting';

/** A Job opportunity's front matter: the Zod schema, and as a type the fields it parses to. */
export const JobOpportunity = NoteBase.extend({
  schema: z.literal(schemaOf('job-opportunity')),
  company: z.string(),
  role: z.string(),
  status: z.enum(['open', 'closed']),
  stage: z.string()
});
export type JobOpportunity = z.infer<typeof JobOpportunity>;

export const jobOpportunity = {
  kindId: 'job-opportunity',
  schema: JobOpportunity,
  async place(name) {
    return { folder: `job-search/companies/${name}`, id: `${name}.opportunity` };
  },
  initial({ name }) {
    return { company: name, role: '', status: statusOfStage[FIRST_STAGE], stage: FIRST_STAGE };
  },
  initialHistoryTag: FIRST_STAGE,
  sections: [
    { name: 'Fit', required: false },
    { name: 'Messages', required: false },
    { name: 'Remarks', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
