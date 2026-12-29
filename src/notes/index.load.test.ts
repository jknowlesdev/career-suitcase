/** `load`'s tests, through the notes module's interface (`index.ts`), grouped by behavior. How they are laid out: **Tests** in CODING_STANDARDS.md. */
import { readFile, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { describe, expect, vi } from 'vitest';
import { load, save } from './index.ts';
import {
  acceptedContacts,
  acceptedEdits,
  acceptedPeopleLinks,
  brokenCompanies,
  brokenContacts,
  brokenFitCriteria,
  brokenNotes,
  brokenPostings,
  acceptedRounds,
  brokenRounds,
  movedNotes,
  unknownPaths,
  validStates,
  type State
} from './test-utils/load-cases.ts';
import { companyPath, contactPath, demoStoreDir, fitCriteriaPath, opportunityPath, postingPath, problem, roundPath, test, today } from './test-utils/store.ts';

// An exception to Test through the interface (CODING_STANDARDS.md) that keeps the real code: counting Markdown parses for "parses each file once".
vi.mock('mdast-util-from-markdown', { spy: true });

/** Turns the demo opportunity in a copied store into `state`, checking that each replacement finds its text. */
async function enter(store: { editOpportunity(from: string, to: string): Promise<string> }, state: State) {
  for (const [from, to] of state) expect(await store.editOpportunity(from, to)).toContain(from);
}

describe('load', () => {
  describe('Notes', () => {
    test('returns every demo store file as a Note, a Note link read as its Note id, with no Problems', async () => {
      const postingText = await readFile(join(demoStoreDir, postingPath), 'utf8');
      const contactText = await readFile(join(demoStoreDir, contactPath), 'utf8');
      const companyText = await readFile(join(demoStoreDir, companyPath), 'utf8');
      const opportunityText = await readFile(join(demoStoreDir, opportunityPath), 'utf8');
      const fitCriteriaText = await readFile(join(demoStoreDir, fitCriteriaPath), 'utf8');
      const roundText = await readFile(join(demoStoreDir, roundPath), 'utf8');

      expect(await load(demoStoreDir)).toEqual({
        notes: [
          {
            kind: 'company',
            path: companyPath,
            id: 'demo-academy.company',
            fields: {
              schema: 'company/v1',
              id: 'demo-academy.company',
              name: 'Demo Academy, LLC',
              website: 'https://demo-academy.example'
            },
            text: companyText
          },
          {
            kind: 'job-opportunity',
            path: opportunityPath,
            id: 'demo-academy.opportunity',
            fields: {
              schema: 'job-opportunity/v1',
              id: 'demo-academy.opportunity',
              company: 'demo-academy.company',
              role: 'Senior Software Engineer',
              source: 'company_site',
              status: 'open',
              stage: 'drafting',
              close_reason: null,
              fit: null,
              applied: null,
              last_contact: null,
              recruiters: ['dana-example.contact'],
              hiring_manager: null,
              pay_posted_min: null,
              pay_posted_max: null,
              pay_ask_min: null,
              pay_ask_max: null,
              pay_period: null
            },
            text: opportunityText
          },
          {
            kind: 'job-posting',
            path: postingPath,
            id: 'demo-academy.posting',
            fields: {
              schema: 'job-posting/v1',
              id: 'demo-academy.posting',
              opportunity: 'demo-academy.opportunity',
              captured: '2026-12-10',
              listing_url: 'https://jobs.example.com/demo-academy/senior-software-engineer',
              apply_url: 'https://demo-academy.example/careers/senior-software-engineer',
              title: 'Senior Software Engineer',
              date_posted: '2026-12-08',
              valid_through: null,
              posting_id: 'DA-104',
              locations: ['United States'],
              work_mode: 'remote',
              employment_type: 'full_time',
              pay_posted_min: 140000,
              pay_posted_max: 165000,
              pay_period: 'year'
            },
            text: postingText
          },
          {
            kind: 'interview-round',
            path: roundPath,
            id: 'demo-academy.round.1.screening',
            fields: {
              schema: 'interview-round/v1',
              id: 'demo-academy.round.1.screening',
              opportunity: 'demo-academy.opportunity',
              category: 'screening',
              status: 'unscheduled',
              date: null,
              interviewers: ['dana-example.contact']
            },
            text: roundText
          },
          {
            kind: 'contact',
            path: contactPath,
            id: 'dana-example.contact',
            fields: {
              schema: 'contact/v1',
              id: 'dana-example.contact',
              name: 'Dana Example',
              title: 'Talent Partner',
              company: 'demo-academy.company',
              agency: null,
              email: 'dana@demo-academy.example',
              phone: '+1 555 010 0199',
              linkedin_url: 'https://www.linkedin.example/in/dana-example'
            },
            text: contactText
          },
          {
            kind: 'fit-criteria',
            path: fitCriteriaPath,
            id: 'fit-criteria',
            fields: { schema: 'fit-criteria/v1', id: 'fit-criteria' },
            text: fitCriteriaText
          }
        ],
        problems: []
      });
    });

    test('parses each file once', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read();
      await store.write(
        'job-search/companies/demo-academy/demo-academy.data-engineer.opportunity.md',
        text.replace('demo-academy.opportunity', 'demo-academy.data-engineer.opportunity')
      );
      // The spy counts across the whole file, so start this test's count at zero.
      vi.mocked(fromMarkdown).mockClear();

      const { notes } = await load(store.dir);

      expect(notes).toHaveLength(7);
      expect(fromMarkdown).toHaveBeenCalledTimes(7);
    });

    test('a store with no job-search folder has no Notes and no Problems', async ({ store }) => {
      expect(await load(store.dir)).toEqual({ notes: [], problems: [] });
    });

    test('a Note that save creates with a dotted id loads with no Problems', async ({ store }) => {
      await store.copyDemoStore();

      const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'data-engineer' }], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.data-engineer.opportunity' }] });
      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(validStates)('accepts an opportunity $why', async ({ state }, { store }) => {
      await store.copyDemoStore();
      await enter(store, state);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(acceptedEdits)('accepts $why', async ({ to }, { store }) => {
      await store.copyDemoStore();
      await store.editOpportunity('## History', to);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(acceptedPeopleLinks)('accepts $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.editOpportunity(from, to);
      expect(text).toContain(from);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('accepts a byte order mark before the front matter', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(opportunityPath, `\uFEFF${await store.read()}`);

      expect((await load(store.dir)).problems).toEqual([]);
    });
  });

  describe('Problems', () => {
    test.for(brokenNotes)(
      'reports $rule for $why, and loads the file as a Note only if no Problem is an error',
      async ({ rule, state = [], from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        // The demo Job posting and Interview round link the opportunity, so each would report a second Problem for the one broken thing.
        await rm(join(store.dir, postingPath));
        await rm(join(store.dir, roundPath));
        await enter(store, state);
        const text = await store.editOpportunity(from, to);
        expect(text).toContain(from);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(opportunityPath, rule, severity)]);
        const others = [companyPath, contactPath, fitCriteriaPath];
        const all = [companyPath, opportunityPath, contactPath, fitCriteriaPath];
        expect(notes.map(({ path }) => path)).toEqual(severity === 'error' ? others : all);
      }
    );

    test.for(movedNotes)('reports $rule for $why, and does not load it as a Note', async ({ rule, from, to }, { store }) => {
      await store.copyDemoStore();
      await store.move(from, to);

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([problem(to, rule)]);
      const all = [companyPath, opportunityPath, postingPath, roundPath, contactPath, fitCriteriaPath];
      expect(notes.map(({ path }) => path)).toEqual(all.filter((path) => path !== from));
    });

    test('reports note-misplaced for a second Fit criteria Note under another name, since the store has one', async ({ store }) => {
      const second = 'job-search/fit-criteria-old.md';
      await store.copyDemoStore();
      await store.write(second, (await store.read(fitCriteriaPath)).replace('id: fit-criteria', 'id: fit-criteria-old'));

      expect((await load(store.dir)).problems).toEqual([problem(second, 'note-misplaced')]);
    });

    test('reports a renamed Company folder once, on the Company Note, though its opportunity moved with it', async ({ store }) => {
      await store.copyDemoStore();
      const movedCompany = 'job-search/companies/other-co/demo-academy.company.md';
      await store.move(companyPath, movedCompany);
      await store.move(opportunityPath, 'job-search/companies/other-co/demo-academy.opportunity.md');
      await store.move(postingPath, 'job-search/companies/other-co/demo-academy.posting.md');

      expect((await load(store.dir)).problems).toEqual([problem(movedCompany, 'note-misplaced')]);
    });

    test('reports only the link\'s Problem for a moved opportunity whose Company link names no Note', async ({ store }) => {
      const moved = 'job-search/companies/other-co/demo-academy.opportunity.md';
      await store.copyDemoStore();
      await store.editOpportunity('[[demo-academy.company]]', '[[nope.company]]');
      await store.move(opportunityPath, moved);

      expect((await load(store.dir)).problems).toEqual([problem(moved, 'link-unresolved')]);
    });

    test.for(brokenCompanies)('reports field-invalid for a Company with $why', async ({ from, to }, { store }) => {
      const text = await readFile(join(demoStoreDir, companyPath), 'utf8');
      expect(text).toContain(from);
      // The Company alone: a Note linking to it would report its own Problem.
      await store.write(companyPath, text.replace(from, to));

      expect(await load(store.dir)).toEqual({ notes: [], problems: [problem(companyPath, 'field-invalid')] });
    });

    test.for(brokenPostings)('reports $rule for a Job posting with $why', async ({ rule, from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.read(postingPath);
      expect(text).toContain(from);
      await store.write(postingPath, text.replace(from, to));

      expect((await load(store.dir)).problems).toEqual([problem(postingPath, rule)]);
    });

    test('accepts a Job posting with its optional sections deleted', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read(postingPath);
      await store.write(postingPath, text.replace(/## About the company[\s\S]*(?=## History)/, ''));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenRounds)(
      'reports $rule for an Interview round with $why, and loads it as a Note only if the Problem is a warning',
      async ({ rule, opportunity = [], from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        await enter(store, opportunity);
        const text = await store.read(roundPath);
        expect(text).toContain(from);
        await store.write(roundPath, text.replace(from, to));

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(roundPath, rule, severity)]);
        expect(notes.some(({ path }) => path === roundPath)).toBe(severity === 'warning');
      }
    );

    test('lists the categories when an Interview round\'s is not one of them', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(roundPath, (await store.read(roundPath)).replace('category: screening', 'category: phone'));

      expect((await load(store.dir)).problems).toEqual([
        { ...problem(roundPath, 'field-invalid'), message: expect.stringContaining('screening, interview, assessment') }
      ]);
    });

    test.for(acceptedRounds)('accepts an Interview round with $why', async ({ opportunity = [], from, to }, { store }) => {
      await store.copyDemoStore();
      await enter(store, opportunity);
      const text = await store.read(roundPath);
      expect(text).toContain(from);
      await store.write(roundPath, text.replace(from, to));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('accepts an Interview round with its optional sections deleted', async ({ store }) => {
      await store.copyDemoStore();
      const text = (await store.read(roundPath)).replace(/## Prep[^]*(?=## History)/, '');
      expect(text).not.toContain('## Debrief');
      await store.write(roundPath, text);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenFitCriteria)('reports field-invalid for a Fit criteria Note with $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.read(fitCriteriaPath);
      expect(text).toContain(from);
      await store.write(fitCriteriaPath, text.replace(from, to));

      expect((await load(store.dir)).problems).toEqual([problem(fitCriteriaPath, 'field-invalid')]);
    });

    test('accepts a Fit criteria Note with every section deleted but History', async ({ store }) => {
      await store.copyDemoStore();
      const text = (await store.read(fitCriteriaPath)).replace(/## Role fit[^]*(?=## History)/, '');
      expect(text).not.toContain('## Past decisions');
      await store.write(fitCriteriaPath, text);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenContacts)('reports one error for a Contact with $why', async ({ from, to, rule = 'field-invalid' as const }, { store }) => {
      await store.copyDemoStore();
      // The Contact alone among the Contacts and opportunities: a Note linking to it would report its own Problem,
      // and so would the Job posting and Interview round, without the opportunity they link.
      await rm(join(store.dir, opportunityPath));
      await rm(join(store.dir, postingPath));
      await rm(join(store.dir, roundPath));
      const text = await store.read(contactPath);
      expect(text).toContain(from);
      await store.write(contactPath, text.replace(from, to));

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([problem(contactPath, rule)]);
      expect(notes.map(({ path }) => path)).toEqual([companyPath, fitCriteriaPath]);
    });

    test.for(acceptedContacts)('accepts a Contact with $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.read(contactPath);
      expect(text).toContain(from);
      await store.write(contactPath, text.replace(from, to));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('reports link-unresolved for a Note link to a file that fails its own check, since that file is not a Note', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(companyPath, (await store.read(companyPath)).replace('name: Demo Academy, LLC', 'name:'));

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([
        problem(companyPath, 'field-invalid'),
        problem(opportunityPath, 'link-unresolved'),
        problem(contactPath, 'link-unresolved')
      ]);
      // The Job posting and Interview round stay Notes: what they link passes its own check, so one broken link is reported
      // once, where it is. The Fit criteria links nothing, so it stays one too.
      expect(notes.map(({ path }) => path)).toEqual([postingPath, roundPath, fitCriteriaPath]);
    });

    test('reports Problems in path order, whichever rule found them', async ({ store }) => {
      const first = 'job-search/companies/a-co/a-co.opportunity.md';
      const second = 'job-search/companies/b-co/b-co.opportunity.md';
      await store.copyDemoStore();
      await store.write(first, 'No schema line.\n');
      await store.write(second, '---\nrole: [unclosed\n---\n');

      expect((await load(store.dir)).problems.map(({ path, rule }) => [path, rule])).toEqual([
        [first, 'schema-missing'],
        [second, 'front-matter-invalid']
      ]);
    });

    test('reports invalid front matter on every read, not only the first', async ({ store }) => {
      await store.write(opportunityPath, '---\nrole: [read twice\n---\n');
      const expected = [problem(opportunityPath, 'front-matter-invalid')];

      expect((await load(store.dir)).problems).toEqual(expected);
      expect((await load(store.dir)).problems).toEqual(expected);
    });
  });

  describe('which files', () => {
    test('ignores Plain folders, views and non-Markdown files', async ({ store }) => {
      await store.copyDemoStore();
      await store.write('notes/scratch.md', 'A plain note with no schema line.\n');
      await store.write('job-search/views/board.md', 'A view with no schema line.\n');
      await store.write('job-search/companies/demo-academy/demo-academy.posting.pdf', 'not Markdown');

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([]);
      expect(notes.map(({ path }) => path)).toEqual([companyPath, opportunityPath, postingPath, roundPath, contactPath, fitCriteriaPath]);
    });

    test('ignores an Original beside its Note', async ({ store }) => {
      await store.copyDemoStore();
      await store.write('job-search/companies/demo-academy/demo-academy.posting.original.pdf', 'No schema line.\n');

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([]);
      expect(notes.map(({ path }) => path)).toEqual([companyPath, opportunityPath, postingPath, roundPath, contactPath, fitCriteriaPath]);
    });

    test('checks a company folder named views; only job-search/views is skipped', async ({ store }) => {
      const path = 'job-search/companies/views/views.opportunity.md';
      await store.copyDemoStore();
      await store.write(path, 'No schema line.\n');

      expect((await load(store.dir)).problems).toEqual([problem(path, 'schema-missing')]);
    });

    test('with paths, still resolves a named file\'s Note links against the whole store', async ({ store }) => {
      await store.copyDemoStore();
      const options = { paths: [opportunityPath] };

      expect((await load(store.dir, options)).problems).toEqual([]);

      await rm(join(store.dir, companyPath));
      expect((await load(store.dir, options)).problems).toEqual([problem(opportunityPath, 'link-unresolved')]);
      // The deleted file's own name now names no file; the opportunity's Problem stays out.
      expect((await load(store.dir, { paths: [companyPath] })).problems).toEqual([problem(companyPath, 'path-unknown')]);
    });

    test('with paths, reports only the named files\' Problems, and still returns every Note', async ({ store }) => {
      await store.copyDemoStore();
      // Named: a file with only a warning, so it is still a Note.
      const text = await store.editOpportunity('- 2026-12-10: drafting: created', '- 2026-12-10: drafting: created\n\n## Remarks');
      // Not named: a Note with no Problems, and a file with an error.
      const otherNotePath = 'job-search/companies/demo-academy/demo-academy.data-engineer.opportunity.md';
      await store.write(otherNotePath, text.replace('demo-academy.opportunity', 'demo-academy.data-engineer.opportunity'));
      await store.write('job-search/companies/other-co/other-co.opportunity.md', '---\nrole: [unclosed\n---\n');

      const { notes, problems } = await load(store.dir, { paths: [opportunityPath] });

      expect(problems).toEqual([problem(opportunityPath, 'section-order', 'warning')]);
      const paths = [companyPath, otherNotePath, opportunityPath, postingPath, roundPath, contactPath, fitCriteriaPath];
      expect(notes.map(({ path }) => path)).toEqual(paths);
    });

    test.for(unknownPaths)('with paths, reports $rule for $why', async ({ rule, path }, { store }) => {
      await store.copyDemoStore();

      expect((await load(store.dir, { paths: [path] })).problems).toEqual([problem(path, rule)]);
    });

    test('with paths, reports path-unknown for a file outside the store, reached through ..', async ({ store }) => {
      await store.write('outside.md', 'A file beside the store.\n');
      await store.write('private-store/notes/scratch.md', 'A plain note.\n');

      const { problems } = await load(join(store.dir, 'private-store'), { paths: ['../outside.md'] });

      expect(problems).toEqual([problem('../outside.md', 'path-unknown')]);
    });

    test('with paths, reports path-unknown for a symlink, since load reads no Note through one', async ({ store }) => {
      const link = 'job-search/companies/demo-academy/linked.opportunity.md';
      await store.copyDemoStore();
      await symlink(join(store.dir, opportunityPath), join(store.dir, link));

      expect((await load(store.dir, { paths: [link] })).problems).toEqual([problem(link, 'path-unknown')]);
    });

    test('with paths, reports path-unknown in a store folder that does not exist', async ({ store }) => {
      const { problems } = await load(join(store.dir, 'no-such-store'), { paths: [companyPath] });

      expect(problems).toEqual([problem(companyPath, 'path-unknown')]);
    });

    test('with several paths, reports each unknown one once and the known files\' Problems, in path order', async ({ store }) => {
      const unknown = 'job-search/companies/demo-academy/demo-academy.oportunity.md';
      await store.copyDemoStore();
      await store.editOpportunity('role: Senior Software Engineer', 'role: 42');

      const { problems } = await load(store.dir, { paths: [opportunityPath, unknown, opportunityPath, unknown] });

      expect(problems).toEqual([problem(unknown, 'path-unknown'), problem(opportunityPath, 'field-invalid')]);
    });

    test.for([
      { why: 'a Plain file outside the Note folder', path: 'notes/scratch.md' },
      { why: 'an Original beside its Note', path: 'job-search/companies/demo-academy/demo-academy.posting.original.pdf' },
      { why: 'a view', path: 'job-search/views/board.md' }
    ])('with paths, stays silent about $why', async ({ path }, { store }) => {
      await store.copyDemoStore();
      await store.write(path, 'No schema line.\n');

      expect((await load(store.dir, { paths: [path] })).problems).toEqual([]);
    });
  });
});
