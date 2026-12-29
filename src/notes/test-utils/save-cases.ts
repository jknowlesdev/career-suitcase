/**
 * The tables of cases that `index.save.test.ts` runs against `save`.
 */
import type { Change, RuleId } from '../index.ts';
import { answerPath, companyPath, opportunityPath } from './store.ts';

/** Each row asks `save` for one change to the demo store that it must refuse. */
export const refusedChanges: { rule: RuleId; why: string; change: Change; path: string }[] = [
  { rule: 'kind-unknown', why: 'a create of an unknown kind', change: { create: 'nope', name: 'demo-academy' }, path: '' },
  {
    rule: 'name-invalid',
    why: 'a create named with something other than a kebab-case slug',
    change: { create: 'job-opportunity', name: '../x' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of a Company named with a dot',
    change: { create: 'company', name: 'demo-academy.2' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of a Job opportunity whose word holds a dot',
    change: { create: 'job-opportunity', name: 'demo-academy', word: 'data.engineer' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create with an empty word',
    change: { create: 'job-opportunity', name: 'demo-academy', word: '' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of a Company with a word, which its kind does not take',
    change: { create: 'company', name: 'demo-academy', word: 'two' },
    path: ''
  },
  { rule: 'name-invalid', why: 'a create of a Company with no name', change: { create: 'company' }, path: '' },
  {
    rule: 'name-invalid',
    why: 'a create of the Fit criteria with a name, which its one Note does not take',
    change: { create: 'fit-criteria', name: 'demo-academy' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of the Fit criteria with an empty name',
    change: { create: 'fit-criteria', name: '' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of the Fit criteria with a word',
    change: { create: 'fit-criteria', word: 'two' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a posting named with two dots',
    change: { create: 'job-posting', name: 'demo-academy.data.engineer' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a posting named with a slash',
    change: { create: 'job-posting', name: 'demo-academy./x' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a posting given a word',
    change: { create: 'job-posting', name: 'demo-academy', word: 'data-engineer' },
    path: ''
  },
  {
    rule: 'link-unresolved',
    why: 'a round for a missing opportunity',
    change: { create: 'interview-round', name: 'b-co', word: 'screening' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a round named with a slash in its opportunity\'s prefix',
    change: { create: 'interview-round', name: 'demo-academy./x', word: 'screening' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of a tailored Career answer with no question',
    change: { create: 'career-answer', name: 'demo-academy' },
    path: ''
  },
  {
    rule: 'name-invalid',
    why: 'a create of a tailored Career answer whose question holds a dot',
    change: { create: 'career-answer', name: 'demo-academy', word: 'why.us' },
    path: ''
  },
  {
    rule: 'link-unresolved',
    why: 'a tailored Career answer for a missing opportunity',
    change: { create: 'career-answer', name: 'b-co', word: 'cover-letter' },
    path: ''
  },
  {
    rule: 'id-duplicate',
    why: 'a second answer to the same question',
    change: { create: 'career-answer', name: 'demo-academy', word: 'cover-letter' },
    path: answerPath
  },
  {
    rule: 'link-form',
    why: 'an edit that sets question to a Note link, not a Note id, which save would bracket twice',
    change: { edit: 'demo-academy.answer.cover-letter', set: { question: '[[why-us.question]]' } },
    path: answerPath
  },
  {
    rule: 'answer-within-limit',
    why: 'an edit that makes an answer ready and sets a limit_words it is over',
    change: { edit: 'demo-academy.answer.cover-letter', set: { status: 'ready', limit_words: 50 } },
    path: answerPath
  },
  {
    rule: 'id-duplicate',
    why: 'a create of an id that already exists',
    change: { create: 'job-opportunity', name: 'demo-academy' },
    path: opportunityPath
  },
  { rule: 'id-unknown', why: 'an edit of an id no Note has', change: { edit: 'nope.opportunity', log: 'contact: emailed' }, path: '' },
  {
    rule: 'field-invalid',
    why: 'an edit that sets a field the schema refuses',
    change: { edit: 'demo-academy.opportunity', set: { status: 'pending' } },
    path: opportunityPath
  },
  {
    rule: 'field-invalid',
    why: 'an edit that sets a value with a line break',
    change: { edit: 'demo-academy.opportunity', set: { role: 'Lead\nPlatform' } },
    path: opportunityPath
  },
  {
    rule: 'stage-in-history',
    why: 'an edit that logs a move and sets no stage',
    change: { edit: 'demo-academy.opportunity', log: 'interviewing: booked a screen' },
    path: opportunityPath
  },
  {
    rule: 'stage-in-history',
    why: 'a move of stage logged as a contact, which names no stage',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'interviewing' }, log: 'contact: recruiter booked a screen' },
    path: opportunityPath
  },
  {
    rule: 'stage-known',
    why: 'a move to a stage that is not one of the ten',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'screening' } },
    path: opportunityPath
  },
  {
    rule: 'reason-required',
    why: 'a move to skipped with no log to say why',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'skipped', close_reason: 'pay' } },
    path: opportunityPath
  },
  {
    rule: 'close-reason-known',
    why: 'a move to a closed stage with no close_reason',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'skipped' }, log: 'posted pay below the floor' },
    path: opportunityPath
  },
  {
    rule: 'status-matches-stage',
    why: 'a move of stage that sets a status other than the stage\'s',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'interviewing', status: 'closed' } },
    path: opportunityPath
  },
  {
    rule: 'applied-matches-history',
    why: 'a move to applied that sets an applied date other than its line\'s',
    change: { edit: 'demo-academy.opportunity', set: { stage: 'applied', applied: '2026-12-09' } },
    path: opportunityPath
  },
  {
    rule: 'derived-not-stored',
    why: 'an edit that stores quiet',
    change: { edit: 'demo-academy.opportunity', set: { quiet: true } },
    path: opportunityPath
  },
  {
    rule: 'last-contact-matches-history',
    why: 'an edit that logs a contact and sets a last_contact other than its date',
    change: { edit: 'demo-academy.opportunity', set: { last_contact: '2026-12-09' }, log: 'contact: recruiter emailed' },
    path: opportunityPath
  },
  {
    rule: 'link-unresolved',
    why: 'a create of a Job opportunity whose Company has no Note',
    change: { create: 'job-opportunity', name: 'b-co' },
    path: 'job-search/companies/b-co/b-co.opportunity.md'
  },
  {
    rule: 'link-unresolved',
    why: 'a posting for a missing opportunity',
    change: { create: 'job-posting', name: 'b-co' },
    path: ''
  },
  {
    rule: 'link-unresolved',
    why: 'an edit that links a Company with no Note',
    change: { edit: 'demo-academy.opportunity', set: { company: 'b-co.company' } },
    path: opportunityPath
  },
  {
    rule: 'link-wrong-kind',
    why: 'an edit that links a Note of another kind as the Company',
    change: { edit: 'demo-academy.opportunity', set: { company: 'demo-academy.opportunity' } },
    path: opportunityPath
  },
  {
    rule: 'link-wrong-kind',
    why: 'an edit that links a Company as the hiring_manager',
    change: { edit: 'demo-academy.opportunity', set: { hiring_manager: 'demo-academy.company' } },
    path: opportunityPath
  },
  {
    rule: 'field-invalid',
    why: 'an edit that sets a list of links to one Note id',
    change: { edit: 'demo-academy.opportunity', set: { recruiters: 'dana-example.contact' } },
    path: opportunityPath
  },
  {
    rule: 'history-format',
    why: 'an edit whose log holds a line break, which would add two History lines',
    change: { edit: 'demo-academy.opportunity', log: 'contact: emailed\n- 2026-12-11: contact: called' },
    path: opportunityPath
  }
];

/**
 * Each row moves one demo store Note from `from` to another Company's folder, `to`, linking that Company when `relinked`,
 * then asks for a create of the id it still has, whose own path is now free.
 */
export const heldIds: { why: string; from: string; to: string; relinked: boolean; change: Change }[] = [
  {
    why: 'an opportunity that belongs in another Company\'s folder',
    from: opportunityPath,
    to: 'job-search/companies/example-freight/demo-academy.opportunity.md',
    relinked: true,
    change: { create: 'job-opportunity', name: 'demo-academy' }
  },
  {
    why: 'a misplaced Company Note',
    from: companyPath,
    to: 'job-search/companies/example-freight/demo-academy.company.md',
    relinked: false,
    change: { create: 'company', name: 'demo-academy' }
  }
];

/** Each row asks for a round of the demo opportunity with `word` as its category, which `save` must refuse, listing the categories. */
export const refusedCategories: { why: string; word?: string }[] = [
  { why: 'a category outside the list', word: 'phone' },
  { why: 'a category with a capital', word: 'Screening' },
  { why: 'no category' }
];

/** Each row replaces `from` with `to` in the demo answer, a draft, whose Citations must then keep it from becoming ready. */
export const unreadyCitations: { why: string; from: string; to: string }[] = [
  { why: 'a passage that is not in Answer', from: '| I also mentor newer teammates', to: '| I also manage newer teammates' },
  // Read against the store's Job postings, not the answer alone.
  { why: 'a posting quote no Job posting holds', from: '| Time spent teaching or mentoring. |', to: '| Time spent leading a team. |' }
];

/**
 * Each row first replaces `from` with `to` in the demo opportunity (when given), then edits it with `set`,
 * and expects the file to change only by `before` becoming `after`.
 */
export const setEdits: { why: string; from?: string; to?: string; set: Record<string, string | null>; before: string; after: string }[] = [
  { why: 'fills an empty value', set: { fit: 'strong' }, before: 'fit:\n', after: 'fit: strong\n' },
  { why: 'writes null as an empty value', set: { source: null }, before: 'source: company_site\n', after: 'source:\n' },
  {
    why: 'keeps a trailing comment and its spacing',
    from: 'fit:',
    to: 'fit: weak  # since the call',
    set: { fit: 'strong' },
    before: 'fit: weak  #',
    after: 'fit: strong  #'
  },
  {
    why: 'single-quotes a value that needs quotes',
    set: { role: 'Lead: Platform' },
    before: 'role: Senior Software Engineer\n',
    after: 'role: \'Lead: Platform\'\n'
  },
  {
    why: 'replaces a multi-line value that another field follows',
    from: 'role: Senior Software Engineer',
    to: 'role: |\n  Senior\n  Engineer',
    set: { role: 'Engineer' },
    before: 'role: |\n  Senior\n  Engineer\n',
    after: 'role: Engineer\n'
  },
  {
    why: 'keeps a value longer than 80 characters on one line',
    set: { role: 'Senior Software Engineer, Platform and Developer Experience, remote across North America' },
    before: 'role: Senior Software Engineer\n',
    after: 'role: Senior Software Engineer, Platform and Developer Experience, remote across North America\n'
  },
  {
    why: 'counts offsets past a byte order mark',
    from: '---\nschema',
    to: '\uFEFF---\nschema',
    set: { fit: 'strong' },
    before: 'fit:\n',
    after: 'fit: strong\n'
  }
];

/** Each row puts a file that fails its own check in a store with one opportunity, then expects `next` as its next Job posting's id. */
export const numbersInUse: { why: string; file: string; next: string }[] = [
  {
    why: 'a first posting that fails its check',
    file: 'job-search/companies/demo-academy/demo-academy.posting.md',
    next: 'demo-academy.posting.2'
  },
  {
    why: 'a numbered file that fails its check',
    file: 'job-search/companies/demo-academy/demo-academy.posting.7.md',
    next: 'demo-academy.posting.8'
  },
  {
    why: 'a file in another folder',
    file: 'job-search/companies/other-co/demo-academy.posting.3.md',
    next: 'demo-academy.posting.4'
  },
  {
    why: 'no number in an Original',
    file: 'job-search/companies/demo-academy/demo-academy.posting.5.original.pdf',
    next: 'demo-academy.posting'
  },
  {
    why: 'no number of another opportunity\'s',
    file: 'job-search/companies/demo-academy/demo-academy.data-engineer.posting.5.md',
    next: 'demo-academy.posting'
  }
];
