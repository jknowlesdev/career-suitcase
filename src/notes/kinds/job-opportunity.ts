import { z } from 'zod';
import { NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';
import { noteId } from '../placement.ts';
import { company } from './company.ts';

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
  company: NoteLink,
  role: z.string(),
  status: z.enum(['open', 'closed']),
  stage: z.string(),
  recruiters: z.array(NoteLink),
  hiring_manager: NoteLink.nullable()
});
export type JobOpportunity = z.infer<typeof JobOpportunity>;

export const jobOpportunity = {
  kindId: 'job-opportunity',
  schema: JobOpportunity,
  part: 'opportunity',
  folder: { companyVia: 'company' },
  takesWord: true,
  initial({ name }) {
    return {
      company: noteId(name, company.part),
      role: '',
      status: statusOfStage[FIRST_STAGE],
      stage: FIRST_STAGE,
      recruiters: [],
      hiring_manager: null
    };
  },
  initialHistoryTag: FIRST_STAGE,
  links: { company: 'company', recruiters: 'contact', hiring_manager: 'contact' },
  sections: [
    { name: 'Fit', required: false },
    { name: 'Messages', required: false },
    { name: 'Remarks', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
