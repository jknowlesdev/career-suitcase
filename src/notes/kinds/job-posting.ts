import { z } from 'zod';
import { CalendarDate, fieldsFilled, NonBlankText, WebUrl } from '../field-schemas.ts';
import { NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';
import { PayFigure, PayPeriod, payRangeOrder } from '../pay.ts';
import { noteId } from '../placement.ts';
import { jobOpportunity } from './job-opportunity.ts';

/**
 * A Job posting's front matter: the Zod schema, and as a type the fields it parses to (#84).
 *
 * It records what the posting said, so a blank field means the posting doesn't say, but for `title`: every posting has one,
 * so a blank one is still to be filled in. It has no lifecycle, so no `status`.
 */
export const JobPosting = NoteBase.extend({
  schema: z.literal(schemaOf('job-posting')),
  opportunity: NoteLink,
  captured: CalendarDate,
  listing_url: WebUrl.nullable(),
  apply_url: WebUrl.nullable(),
  title: NonBlankText.nullable(),
  date_posted: CalendarDate.nullable(),
  valid_through: CalendarDate.nullable(),
  posting_id: z.string().nullable(),
  locations: z.array(z.string()),
  work_mode: z.enum(['remote', 'hybrid', 'onsite']).nullable(),
  employment_type: z.enum(['full_time', 'contract']).nullable(),
  pay_posted_min: PayFigure,
  pay_posted_max: PayFigure,
  pay_period: PayPeriod
}).strict();
export type JobPosting = z.infer<typeof JobPosting>;

/** The kind's own rules, in the order their Problems are reported. */
const ownRules = [
  fieldsFilled(['title']),
  payRangeOrder([['pay_posted_min', 'pay_posted_max']])
];

export const jobPosting = {
  kindId: 'job-posting',
  schema: JobPosting,
  part: 'posting',
  folder: { companyVia: 'opportunity' },
  namedByPrefix: true,
  numbered: true,
  initial({ name, today }) {
    return {
      opportunity: noteId(name, jobOpportunity.part),
      captured: today,
      listing_url: null,
      apply_url: null,
      title: null,
      date_posted: null,
      valid_through: null,
      posting_id: null,
      locations: [],
      work_mode: null,
      employment_type: null,
      pay_posted_min: null,
      pay_posted_max: null,
      pay_period: null
    };
  },
  rules: (note) => ownRules.flatMap((rule) => rule(note)),
  links: { opportunity: 'job-opportunity' },
  sections: [
    { name: 'About the company', required: false },
    { name: 'About the role', required: false },
    { name: 'Responsibilities', required: false },
    { name: 'Requirements', required: false },
    { name: 'Nice to have', required: false },
    { name: 'Pay and benefits', required: false },
    { name: 'How to apply', required: false },
    { name: 'Other', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
