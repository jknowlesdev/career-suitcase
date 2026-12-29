import { z } from 'zod';
import { historyLine, historyLineParts, type HistoryLine } from '../body.ts';
import { CalendarDate, NonBlankText } from '../field-schemas.ts';
import { NoteBase, schemaOf, type Breach, type EditWrites, type NoteKind, type RuleInput, type SettleInput } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';
import { PayFigure, PayPeriod, payRangeOrder } from '../pay.ts';
import { noteId } from '../placement.ts';
import type { RuleId } from '../problem.ts';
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

function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && Object.hasOwn(statusOfStage, value);
}

/** A field whose refused values are reported under `rule`, not `field-invalid`. */
function ruledField<Value>(rule: RuleId, accepts: (value: unknown) => value is Value, error: string) {
  return z.custom<Value>(accepts, { error, params: { rule } });
}

const FIRST_STAGE: Stage = 'drafting';

/** Where an opportunity can come from; widened as needed (#84). */
const SOURCES = ['linkedin', 'indeed', 'hiring_cafe', 'company_site', 'recruiter', 'referral'] as const;

/** How well the opportunity suits both sides (**Fit** in GLOSSARY.md): a grade, never a call. */
const FITS = ['strong', 'partial', 'weak'] as const;

/** Why the User closed it: one list for `skipped`, `withdrawn` and `declined`, following the sections of Fit criteria (#95). */
const USER_CLOSE_REASONS = ['role_fit', 'pay', 'location', 'company', 'other_offer', 'other'] as const;

const REJECTED_REASONS = ['not_selected', 'role_filled'] as const;
const UNRESPONSIVE_REASONS = ['no_response', 'responses_stopped'] as const;
const CLOSE_REASONS = [...REJECTED_REASONS, ...UNRESPONSIVE_REASONS, ...USER_CLOSE_REASONS] as const;

type CloseReason = (typeof CLOSE_REASONS)[number];

/** The close reasons each stage takes; a stage not listed, open or `accepted`, takes none. */
const closeReasonsOfStage: Partial<Record<Stage, readonly CloseReason[]>> = {
  rejected: REJECTED_REASONS,
  unresponsive: UNRESPONSIVE_REASONS,
  skipped: USER_CLOSE_REASONS,
  withdrawn: USER_CLOSE_REASONS,
  declined: USER_CLOSE_REASONS
};

function isCloseReason(value: unknown): value is CloseReason | null {
  return value === null || CLOSE_REASONS.some((reason) => reason === value);
}

/** A Job opportunity's front matter: the Zod schema, and as a type the fields it parses to. */
export const JobOpportunity = NoteBase.extend({
  schema: z.literal(schemaOf('job-opportunity')),
  company: NoteLink,
  role: NonBlankText.nullable(),
  source: z.enum(SOURCES).nullable(),
  status: z.enum(['open', 'closed']),
  stage: ruledField('stage-known', isStage, `must be one of ${Object.keys(statusOfStage).join(', ')}`),
  close_reason: ruledField('close-reason-known', isCloseReason, `must be blank or one of ${CLOSE_REASONS.join(', ')}`),
  fit: z.enum(FITS).nullable(),
  applied: CalendarDate.nullable(),
  last_contact: CalendarDate.nullable(),
  recruiters: z.array(NoteLink),
  hiring_manager: NoteLink.nullable(),
  pay_posted_min: PayFigure,
  pay_posted_max: PayFigure,
  pay_ask_min: PayFigure,
  pay_ask_max: PayFigure,
  pay_period: PayPeriod
}).strict();
export type JobOpportunity = z.infer<typeof JobOpportunity>;

function statusMatchesStage({ fields: { stage, status } }: RuleInput<JobOpportunity>): Breach[] {
  if (!stage || !status || status === statusOfStage[stage]) return [];
  const message = `status: ${status} does not match stage: ${stage}, whose status is ${statusOfStage[stage]}.`;
  return [{ rule: 'status-matches-stage', message }];
}

function closeReasonKnown({ fields: { stage, close_reason } }: RuleInput<JobOpportunity>): Breach[] {
  if (!stage || close_reason === undefined) return [];
  const reasons = closeReasonsOfStage[stage];
  if (reasons ? reasons.some((reason) => reason === close_reason) : close_reason === null) return [];
  const message = reasons
    ? `close_reason: at stage ${stage} it is one of ${reasons.join(', ')}.`
    : `close_reason: it must be blank at stage ${stage}.`;
  return [{ rule: 'close-reason-known', message }];
}

/**
 * `role` and `source` are never meant to be blank, but a new Note has neither yet, since a create asks for no field,
 * so a blank one is a warning: the schema, whose Problems are errors, takes it.
 */
function roleAndSourceFilled({ fields }: RuleInput<JobOpportunity>): Breach[] {
  return (['role', 'source'] as const)
    .filter((field) => fields[field] === null)
    .map((field) => ({ rule: 'field-invalid', severity: 'warning', message: `${field}: is blank; fill it in.` }));
}

/** The History line of the latest move: the last one tagged with a stage. */
function latestMove(history: readonly HistoryLine[]): HistoryLine | undefined {
  return history.findLast(({ tag }) => isStage(tag));
}

function stageInHistory({ fields: { stage }, history }: RuleInput<JobOpportunity>): Breach[] {
  if (!stage || !history) return [];
  const move = latestMove(history);
  if (move?.tag === stage) return [];
  const found = move ? `the latest stage line in History is "${move.text}"` : 'no History line names a stage';
  const message = `stage: ${stage}, but ${found}; a move is written - YYYY-MM-DD: ${stage}: <prose>.`;
  return [{ rule: 'stage-in-history', message }];
}

function reasonRequired({ fields: { stage }, history }: RuleInput<JobOpportunity>): Breach[] {
  // The User's own closings, `skipped`, `withdrawn` and `declined`, are the stages that take the User's reasons.
  if (!stage || !history || closeReasonsOfStage[stage] !== USER_CLOSE_REASONS) return [];
  const move = latestMove(history);
  // A latest move to another stage is `stage-in-history`'s to report.
  if (move?.tag !== stage || move.prose) return [];
  const message = `"${move.text}" does not say why; write the reason after "${stage}:".`;
  return [{ rule: 'reason-required', message }];
}

/** The tags of the History lines that set each date field. Applying counts as the first contact. */
const DATE_TAGS = {
  applied: ['applied'],
  last_contact: ['contact', 'applied']
} as const;

type DateField = keyof typeof DATE_TAGS;

/** What History says a date field holds: the date of the latest line tagged for it, `null` when no line is. */
function dateInHistory(field: DateField, history: readonly HistoryLine[]): { date: string | null; line?: HistoryLine | undefined } {
  const line = history.findLast(({ tag }) => DATE_TAGS[field].some((wanted) => wanted === tag));
  return { date: line?.date?.toString() ?? null, line };
}

/** A date field must hold what History's tagged lines say. */
function dateFromHistory(field: DateField, rule: RuleId) {
  return ({ fields, history }: RuleInput<JobOpportunity>): Breach[] => {
    const stored = fields[field];
    if (stored === undefined || !history) return [];
    const { date, line } = dateInHistory(field, history);
    if (stored === date) return [];
    const message = line
      ? `${field}: must be ${date}, the date of "${line.text}".`
      : `${field}: must be blank: no History line is tagged ${DATE_TAGS[field].join(' or ')}.`;
    return [{ rule, message }];
  };
}

/**
 * The History line of a move to `stage`, with `log` as its prose.
 *
 * A `log` that opens with a tag the rules read, a stage or `contact`, is a whole line, written as given:
 * one that doesn't name `stage` is refused with `stage-in-history`, never buried in another line's prose.
 */
function moveLine(stage: Stage, log: string | undefined, today: string): string {
  if (log !== undefined) {
    const { tag } = historyLineParts(historyLine(today, log));
    if (isStage(tag) || tag === 'contact') return log;
  }
  return [`${stage}:`, log].filter(Boolean).join(' ');
}

/**
 * An edit with what follows from it: a move of stage gets its History line, tagged with the new stage;
 * `status` comes from the stage, and `applied` and `last_contact` from History's tagged lines.
 *
 * A stage is a move only when it differs from the Note's own.
 *
 * A field the caller set keeps their value, and one that already holds what it should is left alone,
 * so the edit changes no other byte.
 */
function settle({ fields, history, edit: { set = {}, log }, today }: SettleInput): EditWrites {
  const line = isStage(set.stage) && set.stage !== fields.stage ? moveLine(set.stage, log, today) : log;
  const historyAfter = line === undefined ? history : [...history, historyLineParts(historyLine(today, line))];

  const stage = set.stage ?? fields.stage;
  const settled: Partial<Pick<JobOpportunity, 'status' | DateField>> = {
    ...(isStage(stage) && { status: statusOfStage[stage] }),
    applied: dateInHistory('applied', historyAfter).date,
    last_contact: dateInHistory('last_contact', historyAfter).date
  };
  const changed = Object.entries(settled).filter(([key, value]) => fields[key] !== value);

  return { set: { ...Object.fromEntries(changed), ...set }, ...(line !== undefined && { log: line }) };
}

/** The kind's own rules, in the order their Problems are reported. */
const ownRules = [
  roleAndSourceFilled,
  statusMatchesStage,
  closeReasonKnown,
  stageInHistory,
  reasonRequired,
  dateFromHistory('applied', 'applied-matches-history'),
  dateFromHistory('last_contact', 'last-contact-matches-history'),
  payRangeOrder([['pay_posted_min', 'pay_posted_max'], ['pay_ask_min', 'pay_ask_max']])
];

export const jobOpportunity = {
  kindId: 'job-opportunity',
  schema: JobOpportunity,
  part: 'opportunity',
  folder: { companyVia: 'company' },
  takesWord: true,
  initial({ name }) {
    return {
      company: noteId(name, company.part),
      role: null,
      source: null,
      status: statusOfStage[FIRST_STAGE],
      stage: FIRST_STAGE,
      close_reason: null,
      fit: null,
      applied: null,
      last_contact: null,
      recruiters: [],
      hiring_manager: null,
      pay_posted_min: null,
      pay_posted_max: null,
      pay_ask_min: null,
      pay_ask_max: null,
      pay_period: null
    };
  },
  initialHistoryTag: FIRST_STAGE,
  rules(note: RuleInput<JobOpportunity>) {
    return ownRules.flatMap((rule) => rule(note));
  },
  settle,
  // **Quiet** is worked out from `status`, `stage` and `last_contact`.
  derived: ['quiet'],
  links: { company: 'company', recruiters: 'contact', hiring_manager: 'contact' },
  sections: [
    // The reasons for `fit`, each side under its own heading.
    { name: 'Fit', required: false, startingText: '### Fit criteria\n\n### Job posting' },
    // Each message is a `###` heading, `### <date>: from <sender>`, then the pasted text; no rule reads it.
    { name: 'Messages', required: false },
    { name: 'Remarks', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
