/**
 * The tables of cases that `index.load.test.ts` runs against `load`.
 */
import type { RuleId } from '../index.ts';
import { answerPath, companyPath, contactPath, fitCriteriaPath, opportunityPath, postingPath, roundPath } from './store.ts';

/** Every line between the demo opportunity's `---` fences. */
const demoFields = [
  'schema: job-opportunity/v1',
  'id: demo-academy.opportunity',
  'company: "[[demo-academy.company]]"',
  'role: Senior Software Engineer',
  'source: company_site',
  'status: open',
  'stage: drafting',
  'close_reason:',
  'fit:',
  'applied:',
  'last_contact:',
  'recruiters:',
  '  - "[[dana-example.contact]]"',
  'hiring_manager:',
  'pay_posted_min: 140000',
  'pay_posted_max: 165000',
  'pay_ask_min:',
  'pay_ask_max:',
  'pay_period: year'
].join('\n');

/** The demo opportunity's `recruiters` field, as its file holds it. */
const demoRecruiters = 'recruiters:\n  - "[[dana-example.contact]]"';

/** Another valid opportunity to start a case from: each pair replaces its first string with its second in the demo opportunity. */
export type State = [from: string, to: string][];

/** The demo opportunity moved to `stage`, with the History line that move adds. */
const movedTo = (stage: string, prose = 'called'): State => [
  ['stage: drafting', `stage: ${stage}`],
  ['drafting: created', `drafting: created\n- 2026-12-11: ${stage}: ${prose}`]
];

/** The demo opportunity closed at `stage` for `reason`, which is blank when empty. */
const closedAt = (stage: string, reason: string, prose = 'posted pay below the floor'): State => [
  ['status: open', 'status: closed'],
  ['close_reason:', reason ? `close_reason: ${reason}` : 'close_reason:'],
  ...movedTo(stage, prose)
];

/** The demo opportunity applied for on 2026-12-11, with both dates that the application sets. */
const applied: State = [
  ['applied:', 'applied: 2026-12-11'],
  ['last_contact:', 'last_contact: 2026-12-11'],
  ...movedTo('applied', 'sent the application')
];

/** The demo opportunity with both pay ranges per year: the posted one it holds, and an asked one. */
const paid: State = [
  ['pay_ask_min:', 'pay_ask_min: 160000'],
  ['pay_ask_max:', 'pay_ask_max: 160000']
];

/** The demo opportunity with no pay figure and no period, its posted range blanked. */
const noPay: State = [
  ['pay_posted_min: 140000', 'pay_posted_min:'],
  ['pay_posted_max: 165000', 'pay_posted_max:'],
  ['pay_period: year', 'pay_period:']
];

/** The close reasons each closed stage takes, as #95 lists them; `accepted` takes none. */
const userReasons = ['role_fit', 'pay', 'location', 'company', 'other_offer', 'other'];
const closeReasons = {
  rejected: ['not_selected', 'role_filled'],
  unresponsive: ['no_response', 'responses_stopped'],
  skipped: userReasons,
  withdrawn: userReasons,
  declined: userReasons,
  accepted: ['']
};

/** Each row is an opportunity `load` must accept with no Problems. */
export const validStates: { why: string; state: State }[] = [
  // Only the User's own closings must say why.
  { why: 'closed at rejected by a line that says no why', state: closedAt('rejected', 'not_selected', '') },
  {
    why: 'with a later line whose tag names no stage',
    state: [...movedTo('interviewing'), ['interviewing: called', 'interviewing: called\n- 2026-12-12: thanks: sent a note']]
  },
  { why: 'with both pay ranges, one of them a single figure', state: paid },
  { why: 'with one hourly figure and no other', state: [...noPay, ['pay_posted_max:', 'pay_posted_max: 85.5'], ['pay_period:', 'pay_period: hour']] },
  { why: 'open at applied', state: applied },
  {
    why: 'with a contact after the application',
    state: [
      ...applied,
      ['last_contact: 2026-12-11', 'last_contact: 2026-12-12'],
      ['sent the application', 'sent the application\n- 2026-12-12: contact: recruiter emailed']
    ]
  },
  {
    why: 'with a contact before any application',
    state: [
      ['last_contact:', 'last_contact: 2026-12-11'],
      ['drafting: created', 'drafting: created\n- 2026-12-11: contact: recruiter emailed']
    ]
  },
  ...['interviewing', 'offer'].map((stage) => ({ why: `open at ${stage}`, state: movedTo(stage) })),
  {
    why: 'applied for twice, its applied date the later one',
    state: [
      ...applied,
      ['applied: 2026-12-11\nlast_contact: 2026-12-11', 'applied: 2026-12-12\nlast_contact: 2026-12-12'],
      ['sent the application', 'sent the application\n- 2026-12-12: applied: sent it again']
    ]
  },
  ...Object.entries(closeReasons).flatMap(([stage, reasons]) => {
    return reasons.map((reason) => ({ why: `closed at ${stage} for ${reason || 'no reason'}`, state: closedAt(stage, reason) }));
  })
];

/** Each row breaks the demo opportunity, or `state`, in one way, replacing `from` with `to`. A row with no severity expects an error. */
export const brokenNotes: { rule: RuleId; why: string; state?: State; from: string; to: string; severity?: 'warning' }[] = [
  {
    rule: 'stage-in-history',
    why: 'a stage changed by hand, with no History line for it',
    state: movedTo('interviewing'),
    from: 'stage: interviewing',
    to: 'stage: offer'
  },
  {
    rule: 'stage-in-history',
    why: 'a History with no stage line',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-12-10: created'
  },
  {
    rule: 'stage-in-history',
    why: 'a stage line without its second colon, which is plain prose',
    state: movedTo('interviewing'),
    from: '- 2026-12-11: interviewing: called',
    to: '- 2026-12-11: interviewing'
  },
  ...['skipped', 'withdrawn', 'declined'].map((stage) => ({
    rule: 'reason-required' as const,
    why: `a move to ${stage} whose History line says no why`,
    state: closedAt(stage, 'pay'),
    from: `${stage}: posted pay below the floor`,
    to: `${stage}:`
  })),
  { rule: 'applied-matches-history', why: 'an applied date with no applied line', from: 'applied:', to: 'applied: 2026-12-10' },
  {
    rule: 'applied-matches-history',
    why: 'a blank applied date with an applied line',
    state: applied,
    from: 'applied: 2026-12-11',
    to: 'applied:'
  },
  {
    rule: 'applied-matches-history',
    why: 'an applied date that differs from the applied line\'s',
    state: applied,
    from: 'applied: 2026-12-11',
    to: 'applied: 2026-12-10'
  },
  { rule: 'last-contact-matches-history', why: 'a last contact with no contact line', from: 'last_contact:', to: 'last_contact: 2026-12-10' },
  {
    rule: 'last-contact-matches-history',
    why: 'a blank last contact after applying, which counts as a contact',
    state: applied,
    from: 'last_contact: 2026-12-11',
    to: 'last_contact:'
  },
  {
    rule: 'last-contact-matches-history',
    why: 'a contact line later than the last contact',
    state: applied,
    from: 'sent the application',
    to: 'sent the application\n- 2026-12-12: contact: recruiter emailed'
  },
  { rule: 'pay-range-order', why: 'a posted pay figure with no period', state: noPay, from: 'pay_posted_min:', to: 'pay_posted_min: 140000' },
  { rule: 'pay-range-order', why: 'an asked pay figure with no period', state: noPay, from: 'pay_ask_max:', to: 'pay_ask_max: 170000' },
  {
    rule: 'pay-range-order',
    why: 'a posted minimum above its maximum',
    state: paid,
    from: 'pay_posted_min: 140000',
    to: 'pay_posted_min: 180000'
  },
  {
    rule: 'pay-range-order',
    why: 'an asked minimum above its maximum',
    state: paid,
    from: 'pay_ask_min: 160000',
    to: 'pay_ask_min: 165000'
  },
  // Each of these breaks one thing that other rules read, so only its own rule reports it.
  {
    rule: 'stage-known',
    why: 'an unknown stage on a closed opportunity, with no other stage rule reporting it too',
    state: closedAt('skipped', 'pay'),
    from: 'stage: skipped',
    to: 'stage: passed'
  },
  {
    rule: 'field-invalid',
    why: 'an applied date that does not exist, not also a mismatch with History',
    state: applied,
    from: 'applied: 2026-12-11',
    to: 'applied: 2026-02-30'
  },
  {
    rule: 'history-format',
    why: 'a malformed applied line, not also a mismatch with the applied date',
    state: applied,
    from: '- 2026-12-11: applied',
    to: '- 2026-12-11 applied'
  },
  {
    rule: 'history-order',
    why: 'an applied line out of order, not also a mismatch with the dates',
    state: applied,
    from: '- 2026-12-11: applied',
    to: '- 2026-12-09: applied'
  },
  {
    rule: 'section-missing',
    why: 'no History section on an applied opportunity, not also a mismatch with the dates',
    state: applied,
    from: '## History\n\n- 2026-12-10: drafting: created\n- 2026-12-11: applied: sent the application\n',
    to: ''
  },
  {
    rule: 'section-unknown',
    why: 'a History section written twice, not also a mismatch with whichever one is read',
    state: applied,
    from: '## History',
    to: '## History\n\n## History'
  },
  { rule: 'close-reason-known', why: 'a close reason on an open opportunity', from: 'close_reason:', to: 'close_reason: pay' },
  { rule: 'close-reason-known', why: 'a close reason no stage takes', from: 'close_reason:', to: 'close_reason: bored' },
  {
    rule: 'close-reason-known',
    why: 'another stage\'s close reason',
    state: closedAt('rejected', 'not_selected'),
    from: 'close_reason: not_selected',
    to: 'close_reason: pay'
  },
  {
    rule: 'close-reason-known',
    why: 'a closed opportunity with no close reason',
    state: closedAt('rejected', 'not_selected'),
    from: 'close_reason: not_selected',
    to: 'close_reason:'
  },
  {
    rule: 'close-reason-known',
    why: 'a close reason on an accepted opportunity',
    state: closedAt('accepted', ''),
    from: 'close_reason:',
    to: 'close_reason: other'
  },
  {
    rule: 'front-matter-invalid',
    why: 'front matter that is not valid YAML (a list left unclosed)',
    from: 'role: Senior Software Engineer',
    to: 'role: [unclosed'
  },
  {
    rule: 'front-matter-invalid',
    why: 'front matter that is a list, not key: value lines',
    from: demoFields,
    to: '- job-opportunity/v1\n- demo-academy.opportunity'
  },
  { rule: 'front-matter-invalid', why: 'front matter that is a single value', from: demoFields, to: 'job-opportunity/v1' },
  { rule: 'front-matter-invalid', why: 'front matter with no closing --- line', from: '---\n\n## History', to: '\n## History' },
  { rule: 'schema-missing', why: 'a Note with no schema line', from: 'schema: job-opportunity/v1\n', to: '' },
  { rule: 'kind-unknown', why: 'a schema that names no known kind', from: 'schema: job-opportunity/v1', to: 'schema: nope/v1' },
  { rule: 'field-invalid', why: 'a field of the wrong type', from: 'role: Senior Software Engineer', to: 'role: 42' },
  { rule: 'field-invalid', why: 'a key the kind does not declare', from: 'fit:', to: 'fit:\nsalary: 150000' },
  { rule: 'field-invalid', why: 'a key left out, not blank', from: 'fit:\n', to: '' },
  { rule: 'field-invalid', why: 'an empty string where a blank belongs', from: 'role: Senior Software Engineer', to: 'role: \'\'' },
  { rule: 'field-invalid', why: 'a source that is not on the list', from: 'source: company_site', to: 'source: billboard' },
  { rule: 'field-invalid', why: 'a blank role', from: 'role: Senior Software Engineer', to: 'role:', severity: 'warning' },
  { rule: 'field-invalid', why: 'a blank source', from: 'source: company_site', to: 'source:', severity: 'warning' },
  { rule: 'field-invalid', why: 'a fit that is not a grade', from: 'fit:', to: 'fit: pursue' },
  { rule: 'field-invalid', why: 'a date that does not exist', from: 'applied:', to: 'applied: 2026-02-30' },
  { rule: 'field-invalid', why: 'a pay figure written as text', from: 'pay_posted_min: 140000', to: 'pay_posted_min: 150k' },
  { rule: 'field-invalid', why: 'a pay period that is neither year nor hour', from: 'pay_period: year', to: 'pay_period: month' },
  { rule: 'field-invalid', why: 'a blank link field', from: 'company: "[[demo-academy.company]]"', to: 'company:' },
  {
    rule: 'link-form',
    why: 'a Note id with no brackets in a link field',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: demo-academy.company'
  },
  {
    rule: 'link-form',
    why: 'a Note link without quotes, which YAML reads as a nested list',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: [[demo-academy.company]]'
  },
  {
    rule: 'link-form',
    why: 'a Note link with an alias',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: "[[demo-academy.company|Demo Academy]]"'
  },
  {
    rule: 'link-unresolved',
    why: 'a Note link to an id no file has',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: "[[nope.company]]"'
  },
  {
    rule: 'link-wrong-kind',
    why: 'a company link to a Job opportunity',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: "[[demo-academy.opportunity]]"'
  },
  { rule: 'stage-known', why: 'a stage that is not one of the ten', from: 'stage: drafting', to: 'stage: screening' },
  { rule: 'derived-not-stored', why: 'a stored quiet, which is worked out from the dates', from: 'fit:', to: 'fit:\nquiet: true' },
  { rule: 'status-matches-stage', why: 'a status that is not its stage\'s', from: 'status: open', to: 'status: closed' },
  {
    rule: 'link-wrong-kind',
    why: 'a recruiters entry naming a Company',
    from: demoRecruiters,
    to: 'recruiters:\n  - "[[demo-academy.company]]"'
  },
  {
    rule: 'link-wrong-kind',
    why: 'a hiring_manager link to a Company',
    from: 'hiring_manager:',
    to: 'hiring_manager: "[[demo-academy.company]]"'
  },
  {
    rule: 'link-unresolved',
    why: 'a second recruiters entry that names no Note',
    from: demoRecruiters,
    to: `${demoRecruiters}\n  - "[[nope.contact]]"`
  },
  {
    rule: 'link-form',
    why: 'a Note id with no brackets in a list of links',
    from: demoRecruiters,
    to: 'recruiters:\n  - dana-example.contact'
  },
  {
    rule: 'link-form',
    why: 'a Note id with no brackets in a link field that may be blank',
    from: 'hiring_manager:',
    to: 'hiring_manager: dana-example.contact'
  },
  { rule: 'field-invalid', why: 'a blank list of links, not an empty list', from: demoRecruiters, to: 'recruiters:' },
  { rule: 'field-invalid', why: 'one link where a list of links belongs', from: demoRecruiters, to: 'recruiters: "[[dana-example.contact]]"' },
  { rule: 'field-invalid', why: 'a list of links left out', from: `${demoRecruiters}\n`, to: '' },
  { rule: 'field-invalid', why: 'a link field that may be blank, left out', from: 'hiring_manager:\n', to: '' },
  { rule: 'id-mismatch', why: 'an id that differs from the file name', from: 'id: demo-academy.opportunity', to: 'id: demo-academy.other' },
  {
    rule: 'section-missing',
    why: 'a Note with no History section',
    from: '## History\n\n- 2026-12-10: drafting: created\n',
    to: ''
  },
  { rule: 'section-unknown', why: 'a ## heading the kind does not declare', from: '## History', to: '## Misc\n\n## History' },
  {
    rule: 'section-unknown',
    why: 'a second History section',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-12-10: drafting: created\n\n## History\n\n- 2026-12-11: contact: recruiter emailed'
  },
  { rule: 'section-unknown', why: 'a second Messages section', from: '## History', to: '## Messages\n\n## Messages\n\n## History' },
  {
    rule: 'section-order',
    why: 'a section after one the kind puts later',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-12-10: drafting: created\n\n## Remarks',
    severity: 'warning'
  },
  {
    rule: 'history-format',
    why: 'a History line with no colon after its date',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-12-10 created'
  },
  {
    rule: 'history-format',
    why: 'a History line whose date does not exist',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-02-30: drafting: created'
  },
  {
    rule: 'history-format',
    why: 'a ### heading inside History',
    from: '## History\n',
    to: '## History\n\n### Early days\n'
  },
  {
    rule: 'history-order',
    why: 'a History line dated before the line above it',
    from: '- 2026-12-10: drafting: created',
    to: '- 2026-12-10: drafting: created\n- 2026-12-09: contact: recruiter emailed'
  }
];

/** Each row moves one demo store Note out of the folder it belongs in, from `from` to `to`, and expects one Problem, on the moved file. */
export const movedNotes: { rule: RuleId; why: string; from: string; to: string }[] = [
  {
    rule: 'note-misplaced',
    why: 'a Job opportunity in another folder than its Company\'s',
    from: opportunityPath,
    to: 'job-search/companies/other-co/demo-academy.opportunity.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Job opportunity outside job-search/companies/',
    from: opportunityPath,
    to: 'job-search/demo-academy.opportunity.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Job opportunity in a folder inside its Company\'s',
    from: opportunityPath,
    to: 'job-search/companies/demo-academy/old/demo-academy.opportunity.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Job posting outside its opportunity\'s Company\'s folder',
    from: postingPath,
    to: 'job-search/companies/other-co/demo-academy.posting.md'
  },
  {
    rule: 'note-misplaced',
    why: 'an Interview round outside its opportunity\'s Company\'s folder',
    from: roundPath,
    to: 'job-search/companies/other-co/demo-academy.round.1.screening.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a tailored Career answer outside its opportunity\'s Company\'s folder',
    from: answerPath,
    to: 'job-search/companies/other-co/demo-academy.answer.cover-letter.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Company Note in another folder than its own, reported once, not on the Notes that link it too',
    from: companyPath,
    to: 'job-search/companies/other-co/demo-academy.company.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Company Note outside job-search/companies/',
    from: companyPath,
    to: 'job-search/demo-academy/demo-academy.company.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Company Note in a folder inside its own',
    from: companyPath,
    to: 'job-search/companies/demo-academy/old/demo-academy.company.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Contact in the folder of the Company it links, not in contacts/',
    from: contactPath,
    to: 'job-search/companies/demo-academy/dana-example.contact.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Contact outside job-search/contacts/',
    from: contactPath,
    to: 'job-search/dana-example.contact.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Contact in a folder inside contacts/',
    from: contactPath,
    to: 'job-search/contacts/old/dana-example.contact.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Fit criteria Note in a Company\'s folder, not in the Note folder itself',
    from: fitCriteriaPath,
    to: 'job-search/companies/demo-academy/fit-criteria.md'
  },
  {
    rule: 'note-misplaced',
    why: 'a Fit criteria Note in contacts/',
    from: fitCriteriaPath,
    to: 'job-search/contacts/fit-criteria.md'
  }
];

/** Each row breaks the demo Company in one way, replacing `from` with `to`, and expects one `field-invalid`. A row with no severity expects an error. */
export const brokenCompanies: { why: string; from: string; to: string; severity?: 'warning' }[] = [
  { why: 'a blank name', from: 'name: Demo Academy, LLC', to: 'name:', severity: 'warning' },
  { why: 'an empty string as its name', from: 'name: Demo Academy, LLC', to: 'name: \'\'' },
  { why: 'a name of only spaces', from: 'name: Demo Academy, LLC', to: 'name: \'  \'' },
  { why: 'its name left out, not blank', from: 'name: Demo Academy, LLC\n', to: '' },
  { why: 'a website with no https://', from: 'website: https://demo-academy.example', to: 'website: demo-academy.example' },
  { why: 'a website that is not a web address', from: 'website: https://demo-academy.example', to: 'website: mailto:hello@demo-academy.example' },
  { why: 'a website left out, not blank', from: 'website: https://demo-academy.example\n', to: '' },
  { why: 'a key the kind does not declare', from: 'website: https://demo-academy.example', to: 'website: https://demo-academy.example\nstatus: open' }
];

/** Each row breaks the demo Job posting in one way, replacing `from` with `to`. A row with no severity expects an error. */
export const brokenPostings: { rule: RuleId; why: string; from: string; to: string; severity?: 'warning' }[] = [
  { rule: 'field-invalid', why: 'a blank title', from: 'title: Senior Software Engineer', to: 'title:', severity: 'warning' },
  { rule: 'field-invalid', why: 'an empty string as its title', from: 'title: Senior Software Engineer', to: 'title: \'\'' },
  { rule: 'field-invalid', why: 'a title of only spaces', from: 'title: Senior Software Engineer', to: 'title: \'  \'' },
  { rule: 'field-invalid', why: 'its title left out, not blank', from: 'title: Senior Software Engineer\n', to: '' },
  { rule: 'field-invalid', why: 'a blank captured date', from: 'captured: 2026-12-10', to: 'captured:' },
  { rule: 'field-invalid', why: 'a date that does not exist', from: 'date_posted: 2026-12-08', to: 'date_posted: 2026-02-30' },
  { rule: 'field-invalid', why: 'a date in words', from: 'valid_through:', to: 'valid_through: January' },
  { rule: 'field-invalid', why: 'a listing_url with no https://', from: 'listing_url: https://jobs', to: 'listing_url: jobs' },
  {
    rule: 'field-invalid',
    why: 'an apply_url that is not a web address',
    from: 'apply_url: https://demo-academy.example/careers/senior-software-engineer',
    to: 'apply_url: mailto:jobs@demo-academy.example'
  },
  { rule: 'field-invalid', why: 'a posting_id YAML reads as a number', from: 'posting_id: DA-104', to: 'posting_id: 104' },
  { rule: 'field-invalid', why: 'blank locations, not an empty list', from: 'locations:\n  - United States', to: 'locations:' },
  { rule: 'field-invalid', why: 'an unknown work_mode', from: 'work_mode: remote', to: 'work_mode: distributed' },
  { rule: 'field-invalid', why: 'an unknown employment_type', from: 'employment_type: full_time', to: 'employment_type: part_time' },
  { rule: 'field-invalid', why: 'a pay figure written as text', from: 'pay_posted_min: 140000', to: 'pay_posted_min: 140K' },
  { rule: 'field-invalid', why: 'an unknown pay_period', from: 'pay_period: year', to: 'pay_period: month' },
  { rule: 'pay-range-order', why: 'a pay figure with no period', from: 'pay_period: year', to: 'pay_period:' },
  { rule: 'pay-range-order', why: 'a minimum above its maximum', from: 'pay_posted_min: 140000', to: 'pay_posted_min: 180000' },
  { rule: 'field-invalid', why: 'a key left out, not blank', from: 'valid_through:\n', to: '' },
  { rule: 'field-invalid', why: 'a status, which the kind does not have', from: 'pay_period: year', to: 'pay_period: year\nstatus: open' },
  {
    rule: 'link-form',
    why: 'a Note id with no brackets as its opportunity',
    from: 'opportunity: "[[demo-academy.opportunity]]"',
    to: 'opportunity: demo-academy.opportunity'
  },
  { rule: 'link-unresolved', why: 'an opportunity no file has', from: '[[demo-academy.opportunity]]', to: '[[nope.opportunity]]' },
  { rule: 'link-wrong-kind', why: 'a Company as its opportunity', from: '[[demo-academy.opportunity]]', to: '[[demo-academy.company]]' },
  { rule: 'section-unknown', why: 'a heading outside its eight', from: '## How to apply', to: '## Benefits' },
  { rule: 'section-missing', why: 'no History section', from: '## History\n\n- 2026-12-10: created\n', to: '' }
];

/**
 * Each row breaks the demo tailored Career answer, which is a `draft`, in one way, replacing `from` with `to`.
 * A row with no severity expects an error.
 */
export const brokenAnswers: { rule: RuleId; why: string; from: string; to: string; severity?: 'warning' }[] = [
  { rule: 'link-form', why: 'a Note id with no brackets as its question', from: '"[[cover-letter.question]]"', to: 'cover-letter.question' },
  { rule: 'field-invalid', why: 'a blank question', from: 'question: "[[cover-letter.question]]"', to: 'question:' },
  { rule: 'link-unresolved', why: 'an opportunity no file has', from: '[[demo-academy.opportunity]]', to: '[[nope.opportunity]]' },
  { rule: 'link-wrong-kind', why: 'a Company as its opportunity', from: '[[demo-academy.opportunity]]', to: '[[demo-academy.company]]' },
  { rule: 'field-invalid', why: 'a status it does not take', from: 'status: draft', to: 'status: final' },
  { rule: 'field-invalid', why: 'a blank status', from: 'status: draft', to: 'status:' },
  { rule: 'field-invalid', why: 'a limit of zero', from: 'limit_words: 200', to: 'limit_words: 0' },
  { rule: 'field-invalid', why: 'a limit that is not a whole number', from: 'limit_words: 200', to: 'limit_words: 200.5' },
  { rule: 'field-invalid', why: 'a limit written as text', from: 'limit_chars:', to: 'limit_chars: 2,000' },
  { rule: 'field-invalid', why: 'a key left out, not blank', from: 'limit_chars:\n', to: '' },
  { rule: 'field-invalid', why: 'a sent date, which the kind does not have', from: 'status: draft', to: 'status: sent\nsent: 2026-12-10' },
  { rule: 'answer-within-limit', why: 'more words than limit_words at draft', from: 'limit_words: 200', to: 'limit_words: 50', severity: 'warning' },
  { rule: 'answer-within-limit', why: 'more characters than limit_chars at draft', from: 'limit_chars:', to: 'limit_chars: 300', severity: 'warning' },
  ...['ready', 'sent'].flatMap((status) => [
    {
      rule: 'answer-within-limit' as const,
      why: `more words than limit_words at ${status}`,
      from: 'status: draft\nlimit_words: 200',
      to: `status: ${status}\nlimit_words: 50`
    },
    {
      rule: 'answer-within-limit' as const,
      why: `more characters than limit_chars at ${status}`,
      from: 'status: draft\nlimit_words: 200\nlimit_chars:',
      to: `status: ${status}\nlimit_words: 200\nlimit_chars: 300`
    }
  ]),
  { rule: 'section-missing', why: 'no Answer section', from: '## Answer', to: '### Answer' },
  { rule: 'section-unknown', why: 'a Draft section, which git history holds instead', from: '## Asked', to: '## Draft' },
  { rule: 'citation-broken', why: 'a citation with no fact at draft', from: '| FACT-0007 |', to: '| |', severity: 'warning' },
  {
    rule: 'sentence-uncovered',
    why: 'a sentence no citation covers',
    from: '| I also mentor newer teammates through code review. | Time spent teaching or mentoring. | FACT-0007 | |\n',
    to: '',
    severity: 'warning'
  }
];

/** Each row replaces `from` with `to` in the demo tailored Career answer, which `load` must accept with no Problems. */
export const acceptedAnswers: { why: string; from: string; to: string }[] = [
  // Until phase "Banks" (#116) builds the Career question kind, only the link's form is checked.
  { why: 'a question link to no Note', from: '[[cover-letter.question]]', to: '[[nope.question]]' },
  { why: 'a question link to a Note of another kind', from: '[[cover-letter.question]]', to: '[[demo-academy.company]]' },
  { why: 'a sent status', from: 'status: draft', to: 'status: sent' },
  { why: 'no limit of its own', from: 'limit_words: 200', to: 'limit_words:' },
  { why: 'no Asked section, which is optional', from: '## Asked\n\nCover letter, 200 words at most.\n\n', to: '' }
];

/** The demo answer's Citations row for its "mentor newer teammates" sentence, the only row on that sentence. */
const mentorRow = '| I also mentor newer teammates through code review. | Time spent teaching or mentoring. | FACT-0007 | |';

const citationsHeader = '| Passage | Posting | Facts | Story |';

/** `row` added to the demo answer's Citations table. It covers no sentence that the table's own rows don't. */
const addedRow = (row: string): State => [[mentorRow, `${mentorRow}\n${row}`]];

/** The demo posting's line that the "mentor" row quotes. */
const mentoring = '- Time spent teaching or mentoring.';

/** The demo answer's "mentor" row, quoting `quote` from the posting instead. */
const quoting = (quote: string): State => [['| Time spent teaching or mentoring. |', `| ${quote} |`]];

/**
 * Each row breaks one citation of the demo tailored Career answer, editing its file, and expects one `citation-broken`.
 * None leaves an `Answer` sentence uncovered.
 */
export const brokenCitations: { why: string; answer: State }[] = [
  { why: 'a passage that is not in Answer', answer: addedRow('| I have led a team of ten. | | FACT-0008 | |') },
  { why: 'a passage that differs from Answer in a capital', answer: addedRow('| i also mentor | | FACT-0007 | |') },
  { why: 'a passage cut from inside a word', answer: addedRow('| so mentor newer teammates | | FACT-0007 | |') },
  // Two rows cover this sentence, so breaking one leaves it covered.
  { why: 'a passage that leaves out Answer\'s Markdown marks', answer: [['building web applications', 'building **web** applications']] },
  {
    why: 'a passage that runs from one paragraph into the next',
    answer: addedRow('| people rely on every day. The part of that work | | FACT-0004 | |')
  },
  {
    why: 'a passage that runs across a *** line, which ends a paragraph with no blank line',
    answer: [
      ['rely on every day.\n\nThe part', 'rely on every day.\n***\nThe part'],
      ...addedRow('| people rely on every day. *** The part of that work | | FACT-0004 | |')
    ]
  },
  { why: 'a row with no passage', answer: addedRow('| | | FACT-0007 | |') },
  { why: 'a row with no fact', answer: [['| FACT-0007 |', '| |']] },
  { why: 'a row that stops before its Facts cell', answer: addedRow('| I also mentor | |') },
  { why: 'a row set apart from the table by a blank line', answer: addedRow('\n| I have led a team of ten. | | FACT-0008 | |') },
  { why: 'a | in a cell with no \\ before it, so the row has a cell too many', answer: quoting('Time spent | teaching') },
  { why: 'a column renamed', answer: [[citationsHeader, '| Passage | Posting | Fact | Story |']] },
  { why: 'a column missing', answer: [[citationsHeader, '| Passage | Posting | Facts |']] },
  { why: 'a column too many', answer: [[citationsHeader, '| Passage | Posting | Facts | Story | Notes |']] },
  { why: 'a column named twice', answer: [[citationsHeader, '| Passage | Posting | Facts | Facts |']] },
  { why: 'no line of dashes under the header', answer: [['| --- | --- | --- | --- |\n', '']] },
  { why: 'a posting quote in none of the opportunity\'s Job postings', answer: quoting('Time spent leading a team.') },
  { why: 'a posting quote that is only in the posting\'s History', answer: quoting('created') },
  { why: 'a posting quote that is only in the posting\'s front matter', answer: quoting('DA-104') },
  { why: 'a posting quote cut from inside a word', answer: quoting('Time spent teach') },
  { why: 'a posting quote cut from inside a number', answer: quoting('40,000 to $165,000') },
  { why: 'a posting quote that runs from one list item into the next', answer: quoting('video delivery. Time spent teaching') }
];

/** Each row edits the demo tailored Career answer, and perhaps the demo Job posting, in a way `load` must accept with no Problems. */
export const acceptedCitations: { why: string; answer: State; posting?: State }[] = [
  {
    why: 'an escaped | in a cell, read as a |',
    answer: quoting('Python \\| SQL'),
    posting: [[mentoring, `${mentoring}\n- Python | SQL`]]
  },
  { why: 'columns padded unevenly', answer: [[mentorRow, mentorRow.replaceAll(' | ', '    |  ')]] },
  { why: 'no outer |s on a row', answer: [[mentorRow, mentorRow.slice(2, -2)]] },
  { why: 'an empty row', answer: addedRow('| | | | |') },
  {
    why: 'a quote that spans a line wrapped in Answer',
    answer: [['newer teammates through', 'newer\nteammates through']]
  },
  {
    why: 'a posting quote that spans a line wrapped in the posting',
    answer: [],
    posting: [[mentoring, '- Time spent teaching\n  or mentoring.']]
  },
  {
    why: 'a quote with the Markdown marks its text has',
    answer: quoting('Time spent **teaching**'),
    posting: [[mentoring, '- Time spent **teaching** or mentoring.']]
  },
  {
    why: 'a posting quote of a list item\'s text, its marker left out',
    answer: quoting('Ship weekly'),
    posting: [[mentoring, `${mentoring}\n2) Ship weekly`]]
  },
  {
    why: 'a posting quote from a ### heading inside a section',
    answer: quoting('How we teach'),
    posting: [[mentoring, `${mentoring}\n\n### How we teach`]]
  },
  {
    why: 'a posting quote of a # line in a code fence, which is no heading',
    answer: quoting('# build the page'),
    posting: [[mentoring, `${mentoring}\n\n\`\`\`sh\n# build the page\nmake page\n\`\`\``]]
  },
  { why: 'a Story link with an escaped alias', answer: [['| FACT-0007 | |', '| FACT-0007 | [[mentoring.story\\|mentoring]] |']] },
  { why: 'a line with no | under the table, which is no row', answer: addedRow('\nCheck the mentoring dates before sending.') }
];

/**
 * Each row is an `Answer` section's text, the passages its `Citations` rows quote, and the sentences no row covers,
 * which `load` must warn about, in order.
 */
export const coveredSentences: { why: string; answer: string; passages: string[]; uncovered: string[] }[] = [
  { why: 'an empty table', answer: 'I build pages. I test them.', passages: [], uncovered: ['I build pages.', 'I test them.'] },
  { why: 'a passage of a few words, which covers its sentence', answer: 'I build pages that load fast.', passages: ['load fast'], uncovered: [] },
  { why: 'a passage across two sentences', answer: 'I build pages. I test them.', passages: ['pages. I test'], uncovered: [] },
  {
    why: 'a passage that reaches only the mark before a sentence',
    answer: 'I build pages. I test them.',
    passages: ['. I test'],
    uncovered: ['I build pages.']
  },
  { why: 'a passage that two sentences hold', answer: 'I know SQL. I teach SQL.', passages: ['SQL'], uncovered: [] },
  {
    why: 'question and exclamation marks and an ellipsis',
    answer: 'Why teaching? It matters! I started young… It stuck.',
    passages: ['It matters'],
    uncovered: ['Why teaching?', 'I started young…', 'It stuck.']
  },
  {
    why: 'a sentence that ends inside quotes, brackets or bold',
    answer: 'They said "ship it." I did (twice.) Then **rest.** Done.',
    passages: ['Done.'],
    uncovered: ['They said "ship it."', 'I did (twice.)', 'Then **rest.**']
  },
  {
    why: 'numbers and names with a . inside them',
    answer: 'I cut 2.5 seconds from a Node.js page in v1.2 for $1.50 a day.',
    passages: ['I cut'],
    uncovered: []
  },
  {
    why: 'abbreviations before a lowercase word',
    answer: 'I use tools, e.g. linters, i.e. checks, vs. guesses, etc. daily.',
    passages: ['I use tools'],
    uncovered: []
  },
  {
    why: 'an abbreviation before a capital, which splits its sentence',
    answer: 'I use tools, e.g. Vitest.',
    passages: ['I use tools'],
    uncovered: ['Vitest.']
  },
  {
    why: 'a greeting and a sign-off',
    answer: 'Dear team,\n\nI build pages.\n\nThanks,\nSam',
    passages: ['I build pages.'],
    uncovered: ['Dear team,', 'Thanks, Sam']
  },
  { why: 'a sentence wrapped over two lines', answer: 'I build pages\nthat load fast.', passages: [], uncovered: ['I build pages that load fast.'] },
  {
    why: 'list items with no full stop, each its own sentence',
    answer: 'I did this:\n- built pages\n- tested them\n* shipped them\n+ fixed them',
    passages: ['built pages'],
    uncovered: ['I did this:', 'tested them', 'shipped them', 'fixed them']
  },
  {
    why: 'a numbered list, and a list item wrapped over two lines',
    answer: '1. Built\n   pages\n2. Tested them\n3) Shipped them',
    passages: ['Built pages'],
    uncovered: ['Tested them', 'Shipped them']
  },
  {
    why: 'a number that only wraps onto a new line',
    answer: 'I started in\n2019. It stuck.',
    passages: ['It stuck.'],
    uncovered: ['I started in 2019.']
  },
  {
    why: 'a heading and the line under it',
    answer: '### Why teaching\nIt matters.',
    passages: ['It matters.'],
    uncovered: ['Why teaching']
  },
  { why: 'quoted lines', answer: '> I build\n> pages.\n>\n> I test them.', passages: ['I build pages.'], uncovered: ['I test them.'] },
  { why: 'a rule between paragraphs', answer: 'I build pages.\n\n---\n\nI test them.', passages: ['pages', 'test'], uncovered: [] },
  { why: 'a *** line with no blank line round it', answer: 'I build pages\n***\nI test them', passages: [], uncovered: ['I build pages', 'I test them'] },
  {
    why: 'a code fence, whose lines are one block without the fence',
    answer: 'I ran this:\n\n```sh\n# build the page\nmake page\n```',
    passages: ['I ran this:'],
    uncovered: ['# build the page make page']
  },
  {
    why: 'a quote straight after a paragraph, and one inside a list item',
    answer: 'They said:\n> ship\n> it\n\n- > and I\n  > did',
    passages: [],
    uncovered: ['They said:', 'ship it', 'and I did']
  },
  {
    why: 'a number that only wraps onto a new line of a list item',
    answer: '- I started in\n  2019. It stuck.',
    passages: ['It stuck.'],
    uncovered: ['I started in 2019.']
  },
  {
    why: 'headings with their marks after or under them',
    answer: '### Why teaching ###\nIt matters\n\nThanks,\nSam\n---\nSent later',
    passages: ['It matters'],
    uncovered: ['Why teaching', 'Thanks, Sam', 'Sent later']
  }
];

/**
 * Each row is an `Answer` section's text, as the file holds it between its heading and the next, and its
 * length as counted by hand. `load` must accept it at a limit of `count`, and refuse it at one less.
 */
export const countedAnswers: { why: string; answer: string; unit: 'words' | 'characters'; count: number }[] = [
  { why: 'one line', answer: '\n\nOne two three.\n\n', unit: 'words', count: 3 },
  { why: 'one line', answer: '\n\nOne two three.\n\n', unit: 'characters', count: 14 },
  { why: 'no blank line round it', answer: '\nOne two three.\n', unit: 'characters', count: 14 },
  { why: 'extra blank lines and spaces at its ends', answer: '\n\n\n  \nOne two three.  \n\n  \n\n', unit: 'characters', count: 14 },
  { why: 'two paragraphs, the blank line between them two line breaks', answer: '\n\nOne two.\n\nThree.\n\n', unit: 'characters', count: 16 },
  { why: 'two paragraphs', answer: '\n\nOne two.\n\nThree.\n\n', unit: 'words', count: 3 },
  { why: 'CRLF line breaks, each counted once', answer: '\r\n\r\nOne two.\r\n\r\nThree.\r\n\r\n', unit: 'characters', count: 16 },
  { why: 'runs of spaces and a tab between words', answer: '\n\nOne   two\tthree\n\n', unit: 'words', count: 3 },
  { why: 'runs of spaces and a tab between words', answer: '\n\nOne   two\tthree\n\n', unit: 'characters', count: 15 },
  { why: 'a hyphen and a dash that join words', answer: '\n\nA well-tested fix—done.\n\n', unit: 'words', count: 3 },
  { why: 'a list and bold, whose marks are pasted too', answer: '\n\n- Built **fast** pages\n\n', unit: 'characters', count: 22 },
  { why: 'a list and bold, its - a word of its own', answer: '\n\n- Built **fast** pages\n\n', unit: 'words', count: 4 },
  { why: 'a ### heading inside it', answer: '\n\n### Why\n\nTeaching.\n\n', unit: 'characters', count: 18 },
  // The rocket is one character outside the basic plane: two UTF-16 code units.
  { why: 'an emoji', answer: '\n\nShip it 🚀\n\n', unit: 'characters', count: 10 },
  { why: 'an emoji', answer: '\n\nShip it 🚀\n\n', unit: 'words', count: 3 },
  { why: 'accented letters and curly quotes, each one character', answer: '\n\n“Café”\n\n', unit: 'characters', count: 6 }
];

/** The demo Interview round's `interviewers` field, as its file holds it. */
const demoInterviewers = 'interviewers:\n  - "[[dana-example.contact]]"';

/**
 * Each row breaks the demo Interview round, which is `unscheduled` with no date, in one way, replacing `from` with `to`,
 * once the demo opportunity is in `opportunity`'s state. A row with no severity expects an error.
 */
export const brokenRounds: { rule: RuleId; why: string; opportunity?: State; from: string; to: string; severity?: 'warning' }[] = [
  ...['scheduled', 'done', 'passed'].map((status) => ({
    rule: 'stage-behind-rounds' as const,
    why: `a ${status} status while its opportunity is at applied`,
    opportunity: applied,
    from: 'status: unscheduled\ndate:',
    to: `status: ${status}\ndate: 2026-12-15`,
    severity: 'warning' as const
  })),
  ...['scheduled', 'done', 'passed', 'rejected'].map((status) => ({
    rule: 'round-date-status' as const,
    why: `a ${status} status and no date`,
    from: 'status: unscheduled',
    to: `status: ${status}`
  })),
  { rule: 'round-date-status', why: 'an unscheduled status and a date', from: 'date:', to: 'date: 2026-12-15' },
  { rule: 'field-invalid', why: 'a category outside the list', from: 'category: screening', to: 'category: phone' },
  { rule: 'field-invalid', why: 'a blank category', from: 'category: screening', to: 'category:' },
  { rule: 'field-invalid', why: 'a status outside the list', from: 'status: unscheduled', to: 'status: held' },
  { rule: 'field-invalid', why: 'a date with a time', from: 'date:', to: 'date: 2026-12-15 10:00' },
  { rule: 'field-invalid', why: 'blank interviewers, not an empty list', from: demoInterviewers, to: 'interviewers:' },
  { rule: 'field-invalid', why: 'a key left out, not blank', from: 'date:\n', to: '' },
  { rule: 'field-invalid', why: 'a key the kind does not declare', from: 'date:', to: 'date:\nformat: video' },
  { rule: 'link-wrong-kind', why: 'an interviewers entry naming a Company', from: '[[dana-example.contact]]', to: '[[demo-academy.company]]' },
  {
    rule: 'link-unresolved',
    why: 'a second interviewers entry that names no Note',
    from: demoInterviewers,
    to: `${demoInterviewers}\n  - "[[nope.contact]]"`
  },
  { rule: 'link-form', why: 'a Note id with no brackets as an interviewer', from: '"[[dana-example.contact]]"', to: 'dana-example.contact' },
  { rule: 'link-wrong-kind', why: 'a Company as its opportunity', from: '[[demo-academy.opportunity]]', to: '[[demo-academy.company]]' },
  { rule: 'link-unresolved', why: 'an opportunity no file has', from: '[[demo-academy.opportunity]]', to: '[[nope.opportunity]]' },
  { rule: 'section-unknown', why: 'a heading outside its four', from: '## Thank-you', to: '## Thank you' },
  { rule: 'section-missing', why: 'no History section', from: '## History\n\n- 2026-12-10: created\n', to: '' }
];

/** Each row replaces `from` with `to` in the demo Interview round, which `load` must accept with no Problems, as `brokenRounds` sets it up. */
export const acceptedRounds: { why: string; opportunity?: State; from: string; to: string }[] = [
  // Only a round that is coming up or was held, and not yet lost, leaves `applied` behind.
  ...['rejected', 'cancelled'].map((status) => ({
    why: `a ${status} status while its opportunity is at applied`,
    opportunity: applied,
    from: 'status: unscheduled\ndate:',
    to: `status: ${status}\ndate: 2026-12-15`
  })),
  { why: 'an unscheduled status while its opportunity is at applied', opportunity: applied, from: 'category: screening', to: 'category: interview' },
  {
    why: 'a scheduled status while its opportunity is at interviewing',
    opportunity: movedTo('interviewing'),
    from: 'status: unscheduled\ndate:',
    to: 'status: scheduled\ndate: 2026-12-15'
  },
  ...['scheduled', 'done', 'passed', 'rejected', 'cancelled'].map((status) => ({
    why: `a ${status} status and a date`,
    from: 'status: unscheduled\ndate:',
    to: `status: ${status}\ndate: 2026-12-15`
  })),
  { why: 'a cancelled status and no date, called off before it was scheduled', from: 'status: unscheduled', to: 'status: cancelled' },
  { why: 'no interviewers, as an empty list', from: demoInterviewers, to: 'interviewers: []' }
];

/** Each row breaks the demo Fit criteria in one way, replacing `from` with `to`, and expects one `field-invalid` error. */
export const brokenFitCriteria: { why: string; from: string; to: string }[] = [
  { why: 'a status, which the Fit criteria has not', from: 'id: fit-criteria', to: 'id: fit-criteria\nstatus: current' },
  { why: 'a target as a field, not text in a section', from: 'id: fit-criteria', to: 'id: fit-criteria\npay_floor: 130000' }
];

/**
 * Each row breaks the demo Contact in one way, replacing `from` with `to`, and expects one Problem:
 * `field-invalid` when no rule is named, and an error when no severity is.
 */
export const brokenContacts: { why: string; from: string; to: string; rule?: RuleId; severity?: 'warning' }[] = [
  { why: 'a blank name', from: 'name: Dana Example', to: 'name:', severity: 'warning' },
  { why: 'an empty string as its name', from: 'name: Dana Example', to: 'name: \'\'' },
  { why: 'a name of only spaces', from: 'name: Dana Example', to: 'name: \'  \'' },
  { why: 'its name left out, not blank', from: 'name: Dana Example\n', to: '' },
  { why: 'an email that is not an address', from: 'email: dana@demo-academy.example', to: 'email: dana at demo-academy' },
  { why: 'a phone with no country code', from: 'phone: +1 555 555 0199', to: 'phone: 555 555 0199' },
  { why: 'a phone with a note after the number', from: 'phone: +1 555 555 0199', to: 'phone: +1 555 555 0199 (mobile)' },
  { why: 'a phone with no spaces or quotes, which YAML reads as a number', from: 'phone: +1 555 555 0199', to: 'phone: +15555550199' },
  { why: 'a linkedin_url with no https://', from: 'linkedin_url: https://', to: 'linkedin_url: ' },
  { why: 'a key left out, not blank', from: 'agency:\n', to: '' },
  { why: 'a link key left out, not blank', from: 'company: "[[demo-academy.company]]"\n', to: '' },
  { why: 'a status, which a Contact has not', from: 'agency:', to: 'agency:\nstatus: open' },
  { why: 'a role, which lives on the link to the Contact', from: 'agency:', to: 'agency:\nrole: recruiter' },
  {
    why: 'a Note id with no brackets as its company',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: demo-academy.company',
    rule: 'link-form'
  },
  {
    why: 'a company link to an id no file has',
    from: 'company: "[[demo-academy.company]]"',
    to: 'company: "[[nope.company]]"',
    rule: 'link-unresolved'
  }
];

/** Each row replaces `from` with `to` in the demo Contact, which `load` must accept with no Problems. */
export const acceptedContacts: { why: string; from: string; to: string }[] = [
  {
    why: 'an agency recruiter, with an agency and a blank company',
    from: 'company: "[[demo-academy.company]]"\nagency:',
    to: 'company:\nagency: Example Talent Partners'
  },
  {
    why: 'every field but name blank',
    from: [
      'title: Talent Partner',
      'company: "[[demo-academy.company]]"',
      'agency:',
      'email: dana@demo-academy.example',
      'phone: +1 555 555 0199',
      'linkedin_url: https://www.linkedin.example/in/dana-example'
    ].join('\n'),
    to: 'title:\ncompany:\nagency:\nemail:\nphone:\nlinkedin_url:'
  },
  { why: 'no Remarks section, which is optional', from: '## Remarks\n\nRecruits for the product team. Prefers email to a call.\n\n', to: '' }
];

/** Each row replaces `from` with `to` in the demo opportunity's links to people, which `load` must accept with no Problems. */
export const acceptedPeopleLinks: { why: string; from: string; to: string }[] = [
  { why: 'no recruiters, as an empty list', from: demoRecruiters, to: 'recruiters: []' },
  { why: 'a hiring_manager link to a Contact', from: 'hiring_manager:', to: 'hiring_manager: "[[dana-example.contact]]"' }
];

/** Each row replaces the demo opportunity's `## History` heading with `to`, which `load` must accept with no Problems. */
export const acceptedEdits: { why: string; to: string }[] = [
  { why: 'a ### heading inside a section', to: '## Remarks\n\n### Old summary\n\n## History' },
  { why: 'a ## inside a code fence', to: '## Messages\n\n```\n## Not a section\n```\n\n## History' },
  { why: 'a line underlined with --- inside Messages', to: '## Messages\n\nThanks,\nDana\n---\n\n## History' },
  { why: 'two History lines on the same date', to: '## History\n\n- 2026-12-10: asked about the team' }
];

/** Paths that name no file in the store: `load` takes each path as the store lists it, from its root, and matches it exactly. */
export const unknownPaths: { rule: RuleId; why: string; path: string }[] = [
  { rule: 'path-unknown', why: 'a file with a typo in its name', path: 'job-search/companies/demo-academy/demo-academy.oportunity.md' },
  { rule: 'path-unknown', why: 'a folder', path: 'job-search/companies/demo-academy' },
  { rule: 'path-unknown', why: 'a folder with a wrong capital', path: 'Job-Search/companies/demo-academy/demo-academy.opportunity.md' },
  { rule: 'path-unknown', why: 'a file with a wrong capital', path: 'job-search/companies/demo-academy/Demo-Academy.opportunity.md' },
  { rule: 'path-unknown', why: 'a file by way of ..', path: 'job-search/../job-search/companies/demo-academy/demo-academy.opportunity.md' },
  { rule: 'path-unknown', why: 'a file with a doubled slash', path: 'job-search//companies/demo-academy/demo-academy.opportunity.md' },
  { rule: 'path-unknown', why: 'a file from above the store\'s root', path: 'demo-store/job-search/companies/demo-academy/demo-academy.opportunity.md' }
];

/** Paths of files that `load` does not read as Notes: named in `paths`, each reports nothing, though it has no schema line. */
export const silentPaths: { why: string; path: string }[] = [
  { why: 'a Plain file outside the Note folder', path: 'notes/scratch.md' },
  { why: 'an Original beside its Note', path: 'job-search/companies/demo-academy/demo-academy.posting.original.pdf' },
  { why: 'a view', path: 'job-search/views/board.md' }
];
