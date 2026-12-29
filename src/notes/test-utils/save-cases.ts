/**
 * The tables of cases that `index.save.test.ts` runs against `save`.
 */
import type { Change, RuleId } from '../index.ts';
import { opportunityPath } from './store.ts';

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
    rule: 'link-unresolved',
    why: 'a create of a Job opportunity whose Company has no Note',
    change: { create: 'job-opportunity', name: 'b-co' },
    path: 'job-search/companies/b-co/b-co.opportunity.md'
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
 * Each row first replaces `from` with `to` in the demo opportunity (when given), then edits it with `set`,
 * and expects the file to change only by `before` becoming `after`.
 */
export const setEdits: { why: string; from?: string; to?: string; set: Record<string, string | null>; before: string; after: string }[] = [
  {
    why: 'fills an empty value',
    from: 'stage: drafting',
    to: 'stage: drafting\nsource:',
    set: { source: 'referral' },
    before: 'source:\n',
    after: 'source: referral\n'
  },
  {
    why: 'writes null as an empty value',
    from: 'stage: drafting',
    to: 'stage: drafting\nsource: referral',
    set: { source: null },
    before: 'source: referral\n',
    after: 'source:\n'
  },
  {
    why: 'keeps a trailing comment and its spacing',
    from: 'stage: drafting',
    to: 'stage: drafting  # since the call',
    set: { stage: 'applied' },
    before: 'stage: drafting  #',
    after: 'stage: applied  #'
  },
  {
    why: 'single-quotes a value that needs quotes',
    set: { role: 'Lead: Platform' },
    before: 'role: Senior Software Engineer\n',
    after: 'role: \'Lead: Platform\'\n'
  },
  {
    why: 'replaces a multi-line value that another field follows',
    from: 'stage: drafting',
    to: 'stage: drafting\nnotes: |\n  one\n  two\nsource: referral',
    set: { notes: 'short' },
    before: 'notes: |\n  one\n  two\n',
    after: 'notes: short\n'
  },
  {
    why: 'keeps a value longer than 80 characters on one line',
    set: { role: 'Senior Software Engineer, Platform and Developer Experience, remote across North America' },
    before: 'role: Senior Software Engineer\n',
    after: 'role: Senior Software Engineer, Platform and Developer Experience, remote across North America\n'
  },
  {
    why: 'adds several fields the Note lacks in the order set names them',
    set: { source: 'referral', fit: 'strong' },
    before: 'hiring_manager:\n',
    after: 'hiring_manager:\nsource: referral\nfit: strong\n'
  },
  { why: 'adds a field the Note lacks as the last line', set: { source: 'referral' }, before: 'hiring_manager:\n', after: 'hiring_manager:\nsource: referral\n' },
  {
    why: 'counts offsets past a byte order mark',
    from: '---\nschema',
    to: '\uFEFF---\nschema',
    set: { stage: 'applied' },
    before: 'stage: drafting\n',
    after: 'stage: applied\n'
  }
];
