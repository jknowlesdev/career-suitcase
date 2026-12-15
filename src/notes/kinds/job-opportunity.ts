import { z } from 'zod';
import type { NoteKind } from '../note-kind.ts';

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

export const jobOpportunity = {
  kind: 'job-opportunity',
  schema: z.object({
    schema: z.literal('job-opportunity/v1'),
    id: z.string(),
    company: z.string(),
    role: z.string(),
    status: z.enum(['open', 'closed']),
    stage: z.string()
  }),
  async place(name) {
    return { folder: `job-search/companies/${name}`, id: `${name}.opportunity` };
  },
  initial({ name }) {
    return { company: name, role: '', status: statusOfStage[FIRST_STAGE], stage: FIRST_STAGE };
  },
  sections: ['History']
} satisfies NoteKind;
