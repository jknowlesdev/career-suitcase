/**
 * The tables of cases that `index.load.test.ts` runs against `load`.
 */
import type { RuleId } from '../index.ts';
import { companyPath, contactPath, opportunityPath } from './store.ts';

/** Every line between the demo opportunity's `---` fences. */
const demoFields = [
  'schema: job-opportunity/v1',
  'id: demo-academy.opportunity',
  'company: "[[demo-academy.company]]"',
  'role: Senior Software Engineer',
  'status: open',
  'stage: drafting',
  'recruiters:',
  '  - "[[dana-example.contact]]"',
  'hiring_manager:'
].join('\n');

/** The demo opportunity's `recruiters` field, as its file holds it. */
const demoRecruiters = 'recruiters:\n  - "[[dana-example.contact]]"';

/** Each row breaks the demo opportunity in one way, replacing `from` with `to`. A row with no severity expects an error. */
export const brokenNotes: { rule: RuleId; why: string; from: string; to: string; severity?: 'warning' }[] = [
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
  }
];

/** Each row breaks the demo Company in one way, replacing `from` with `to`, and expects one `field-invalid` error. */
export const brokenCompanies: { why: string; from: string; to: string }[] = [
  { why: 'a blank name', from: 'name: Demo Academy, LLC', to: 'name:' },
  { why: 'a name of only spaces', from: 'name: Demo Academy, LLC', to: 'name: \'  \'' },
  { why: 'a website with no https://', from: 'website: https://demo-academy.example', to: 'website: demo-academy.example' },
  { why: 'a website that is not a web address', from: 'website: https://demo-academy.example', to: 'website: mailto:hello@demo-academy.example' },
  { why: 'a website left out, not blank', from: 'website: https://demo-academy.example\n', to: '' },
  { why: 'a key the kind does not declare', from: 'website: https://demo-academy.example', to: 'website: https://demo-academy.example\nstatus: open' }
];

/** Each row breaks the demo Contact in one way, replacing `from` with `to`, and expects one error: `field-invalid` when no rule is named. */
export const brokenContacts: { why: string; from: string; to: string; rule?: RuleId }[] = [
  { why: 'a blank name', from: 'name: Dana Example', to: 'name:' },
  { why: 'an email that is not an address', from: 'email: dana@demo-academy.example', to: 'email: dana at demo-academy' },
  { why: 'a phone with no country code', from: 'phone: +1 555 010 0199', to: 'phone: 555 010 0199' },
  { why: 'a phone with a note after the number', from: 'phone: +1 555 010 0199', to: 'phone: +1 555 010 0199 (mobile)' },
  { why: 'a phone with no spaces or quotes, which YAML reads as a number', from: 'phone: +1 555 010 0199', to: 'phone: +15550100199' },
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
      'phone: +1 555 010 0199',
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
  { why: 'two History lines on the same date', to: '## History\n\n- 2026-12-10: contact: recruiter emailed' }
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
