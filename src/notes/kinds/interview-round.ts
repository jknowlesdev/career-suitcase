import { z } from 'zod';
import { CalendarDate } from '../field-schemas.ts';
import { NoteBase, schemaOf, type Breach, type NoteKind, type RuleInput } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';
import type { Note } from '../note.ts';
import { noteId } from '../placement.ts';
import { jobOpportunity } from './job-opportunity.ts';

const CATEGORIES = ['screening', 'interview', 'assessment'] as const;

/**
 * What sort of round it is; a new round's name ends in it.
 *
 * It gains a value only for a new sort of round, never for a Company's own label for one (#91).
 */
export const RoundCategory = z.enum(CATEGORIES, `must be one of ${CATEGORIES.join(', ')}`);
export type RoundCategory = z.infer<typeof RoundCategory>;

/** Where a round stands. `done` is held, its result pending; `cancelled` is called off by either side. */
const STATUSES = ['unscheduled', 'scheduled', 'done', 'passed', 'rejected', 'cancelled'] as const;

/** An Interview round's front matter: the Zod schema, and as a type the fields it parses to (#91). */
export const InterviewRound = NoteBase.extend({
  schema: z.literal(schemaOf('interview-round')),
  opportunity: NoteLink,
  category: RoundCategory,
  status: z.enum(STATUSES),
  // The day it is held; for an assessment, the day it is due.
  date: CalendarDate.nullable(),
  interviewers: z.array(NoteLink)
}).strict();
export type InterviewRound = z.infer<typeof InterviewRound>;

/** The statuses that need a day. A `cancelled` round may have one or not, since it can be called off before it is scheduled. */
const DATED_STATUSES: readonly InterviewRound['status'][] = ['scheduled', 'done', 'passed', 'rejected'];

function roundDateStatus({ fields: { status, date } }: RuleInput<InterviewRound>): Breach[] {
  // A field the schema refused is absent here, and has its own Problem.
  if (!status || date === undefined) return [];
  if (date === null && DATED_STATUSES.includes(status)) {
    return [{ rule: 'round-date-status', message: `date: must not be blank once the round is ${status}.` }];
  }
  if (date !== null && status === 'unscheduled') {
    return [{ rule: 'round-date-status', message: 'date: must be blank while the round is unscheduled.' }];
  }
  return [];
}

/** The statuses that say the hiring process moved on: a round is coming up, or was held and has not turned the User down. */
const BEYOND_APPLIED_STATUSES: readonly InterviewRound['status'][] = ['scheduled', 'done', 'passed'];

/** Warns on the round, so a check of the file just changed shows it. A round's status never moves the root (#98). */
function stageBehindRounds({ opportunity, status }: InterviewRound, notesById: ReadonlyMap<string, Note>): Breach[] {
  if (!BEYOND_APPLIED_STATUSES.includes(status)) return [];
  // A link to no Note, or to one of another kind, has its own Problem.
  const root = notesById.get(opportunity);
  if (root?.kind !== 'job-opportunity' || root.fields.stage !== 'applied') return [];
  const message = `[[${opportunity}]] is still at stage applied, though this round is ${status}; move its stage, such as to interviewing.`;
  return [{ rule: 'stage-behind-rounds', message, severity: 'warning' }];
}

export const interviewRound = {
  kindId: 'interview-round',
  schema: InterviewRound,
  part: 'round',
  folder: { companyVia: 'opportunity' },
  namedByPrefix: true,
  numbered: 'from-1',
  endingWord: RoundCategory,
  initial({ name, word }) {
    return {
      opportunity: noteId(name, jobOpportunity.part),
      category: word,
      status: 'unscheduled',
      date: null,
      interviewers: []
    };
  },
  rules: roundDateStatus,
  storeRules: stageBehindRounds,
  links: { opportunity: 'job-opportunity', interviewers: 'contact' },
  sections: [
    // What the round is, what to prepare and what to ask; the Company's own name for it opens the section.
    { name: 'Prep', required: false },
    { name: 'Debrief', required: false },
    { name: 'Thank-you', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
