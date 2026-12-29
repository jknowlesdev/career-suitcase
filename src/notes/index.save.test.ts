/** `save`'s tests, through the notes module's interface (`index.ts`), grouped by behavior. How they are laid out: **Tests** in CODING_STANDARDS.md. */
import { access, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, vi } from 'vitest';
import { load, save, type Change } from './index.ts';
import { heldIds, numbersInUse, refusedCategories, refusedChanges, setEdits, unreadyCitations } from './test-utils/save-cases.ts';
import {
  answerPath,
  blankName,
  blankRoleAndSource,
  companyPath,
  contactPath,
  demoStorePaths,
  fitCriteriaPath,
  opportunityPath,
  postingPath,
  problem,
  roundPath,
  storeContents,
  test,
  today
} from './test-utils/store.ts';

// An exception to Test through the interface (CODING_STANDARDS.md) that keeps the real code: making the existence check miss for the rollback test.
vi.mock('node:fs/promises', { spy: true });

describe('save', () => {
  describe('create', () => {
    test('creates a Company with no status, its name blank with a warning, and returns it as a Note', async ({ store }) => {
      const text = [
        '---',
        'schema: company/v1',
        'id: demo-academy.company',
        'name:',
        'website:',
        '---',
        '',
        '## Research',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');

      const result = await save(store.dir, [{ create: 'company', name: 'demo-academy' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'company',
            path: companyPath,
            id: 'demo-academy.company',
            fields: { schema: 'company/v1', id: 'demo-academy.company', name: null, website: null },
            text
          }
        ]
      });
      expect(await store.read(companyPath)).toBe(text);
      expect((await load(store.dir)).problems).toEqual([blankName(companyPath)]);
    });

    test('creates a Job opportunity that passes the check, and returns it as a Note', async ({ store }) => {
      const text = [
        '---',
        'schema: job-opportunity/v1',
        'id: demo-academy.opportunity',
        'company: "[[demo-academy.company]]"',
        'role:',
        'source:',
        'status: open',
        'stage: drafting',
        'close_reason:',
        'fit:',
        'applied:',
        'last_contact:',
        'recruiters: []',
        'hiring_manager:',
        'pay_posted_min:',
        'pay_posted_max:',
        'pay_ask_min:',
        'pay_ask_max:',
        'pay_period:',
        '---',
        '',
        '## Fit',
        '',
        '### Fit criteria',
        '',
        '### Job posting',
        '',
        '## Messages',
        '',
        '## Remarks',
        '',
        '## History',
        '',
        '- 2026-12-10: drafting: created',
        ''
      ].join('\n');
      await save(store.dir, [{ create: 'company', name: 'demo-academy' }], { today });

      const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'job-opportunity',
            path: opportunityPath,
            id: 'demo-academy.opportunity',
            fields: {
              schema: 'job-opportunity/v1',
              id: 'demo-academy.opportunity',
              company: 'demo-academy.company',
              role: null,
              source: null,
              status: 'open',
              stage: 'drafting',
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
            },
            text
          }
        ]
      });
      expect(await store.read()).toBe(text);
      expect((await load(store.dir)).problems).toEqual([blankName(companyPath), ...blankRoleAndSource(opportunityPath)]);
    });

    test('creates a Contact in the flat contacts folder, every key present and blank, warning only for its name', async ({ store }) => {
      const text = [
        '---',
        'schema: contact/v1',
        'id: dana-example.contact',
        'name:',
        'title:',
        'company:',
        'agency:',
        'email:',
        'phone:',
        'linkedin_url:',
        '---',
        '',
        '## Remarks',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');

      const result = await save(store.dir, [{ create: 'contact', name: 'dana-example' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'contact',
            path: contactPath,
            id: 'dana-example.contact',
            fields: {
              schema: 'contact/v1',
              id: 'dana-example.contact',
              name: null,
              title: null,
              company: null,
              agency: null,
              email: null,
              phone: null,
              linkedin_url: null
            },
            text
          }
        ]
      });
      expect(await store.read(contactPath)).toBe(text);
      expect((await load(store.dir)).problems).toEqual([blankName(contactPath)]);
    });

    test('creates the one Fit criteria Note from no name, in the Note folder itself, that passes the check', async ({ store }) => {
      const text = [
        '---',
        'schema: fit-criteria/v1',
        'id: fit-criteria',
        '---',
        '',
        '## Role fit',
        '',
        '## Pay',
        '',
        '## Location',
        '',
        '## Company',
        '',
        '## Past decisions',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');

      const result = await save(store.dir, [{ create: 'fit-criteria' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'fit-criteria',
            path: fitCriteriaPath,
            id: 'fit-criteria',
            fields: { schema: 'fit-criteria/v1', id: 'fit-criteria' },
            text
          }
        ]
      });
      expect(await store.read(fitCriteriaPath)).toBe(text);
      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('refuses a second Fit criteria Note, with no advice to add a word', async ({ store }) => {
      await save(store.dir, [{ create: 'fit-criteria' }], { today });

      expect(await save(store.dir, [{ create: 'fit-criteria' }], { today })).toEqual({
        ok: false,
        problems: [{ ...problem(fitCriteriaPath, 'id-duplicate'), message: expect.not.stringContaining('word') }]
      });
    });

    test('refuses a second Contact of the same name until given a word, which names it apart in the same folder', async ({ store }) => {
      const secondPath = 'job-search/contacts/dana-example.acme.contact.md';
      await save(store.dir, [{ create: 'contact', name: 'dana-example' }], { today });

      expect(await save(store.dir, [{ create: 'contact', name: 'dana-example' }], { today })).toEqual({
        ok: false,
        problems: [{ ...problem(contactPath, 'id-duplicate'), message: expect.stringContaining('add a word') }]
      });
      expect(await save(store.dir, [{ create: 'contact', name: 'dana-example', word: 'acme' }], { today })).toMatchObject({
        ok: true,
        notes: [{ id: 'dana-example.acme.contact', path: secondPath }]
      });
      expect((await load(store.dir)).problems).toEqual([blankName(secondPath), blankName(contactPath)]);
    });

    test('names the first opportunity at a Company bare, and refuses a second with no word, saying to add one', async ({ store }) => {
      await save(store.dir, [{ create: 'company', name: 'demo-academy' }], { today });
      const change = { create: 'job-opportunity', name: 'demo-academy' } satisfies Change;

      expect(await save(store.dir, [change], { today })).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.opportunity' }] });
      // The one place a message's wording is checked: it must tell the User the way out.
      expect(await save(store.dir, [change], { today })).toEqual({
        ok: false,
        problems: [{ ...problem(opportunityPath, 'id-duplicate'), message: expect.stringContaining('add a word') }]
      });
    });

    test('names a later opportunity at a Company with the word given, in that Company\'s folder, linked to it', async ({ store }) => {
      await store.copyDemoStore();

      const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'qa-engineer' }], { today });

      expect(result).toMatchObject({
        ok: true,
        notes: [{
          id: 'demo-academy.qa-engineer.opportunity',
          path: 'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md',
          fields: { company: 'demo-academy.company' }
        }]
      });
      const path = 'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md';
      expect((await load(store.dir)).problems).toEqual(blankRoleAndSource(path));
    });

    test('creates a Job posting linked to its opportunity, in its Company\'s folder, its title blank with a warning', async ({ store }) => {
      const text = [
        '---',
        'schema: job-posting/v1',
        'id: demo-academy.posting',
        'opportunity: "[[demo-academy.opportunity]]"',
        'captured: 2026-12-10',
        'listing_url:',
        'apply_url:',
        'title:',
        'date_posted:',
        'valid_through:',
        'posting_id:',
        'locations: []',
        'work_mode:',
        'employment_type:',
        'pay_posted_min:',
        'pay_posted_max:',
        'pay_period:',
        '---',
        '',
        '## About the company',
        '',
        '## About the role',
        '',
        '## Responsibilities',
        '',
        '## Requirements',
        '',
        '## Nice to have',
        '',
        '## Pay and benefits',
        '',
        '## How to apply',
        '',
        '## Other',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');
      await save(store.dir, [{ create: 'company', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }], { today });

      const result = await save(store.dir, [{ create: 'job-posting', name: 'demo-academy' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'job-posting',
            path: postingPath,
            id: 'demo-academy.posting',
            fields: {
              schema: 'job-posting/v1',
              id: 'demo-academy.posting',
              opportunity: 'demo-academy.opportunity',
              captured: '2026-12-10',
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
            },
            text
          }
        ]
      });
      expect(await store.read(postingPath)).toBe(text);
      expect((await load(store.dir)).problems).toEqual([
        blankName(companyPath),
        ...blankRoleAndSource(opportunityPath),
        blankName(postingPath)
      ]);
    });

    test('creates a tailored Career answer named for its question, linked to its opportunity, that passes the check', async ({ store }) => {
      const text = [
        '---',
        'schema: career-answer/v1',
        'id: demo-academy.answer.cover-letter',
        'opportunity: "[[demo-academy.opportunity]]"',
        'question: "[[cover-letter.question]]"',
        'status: draft',
        'limit_words:',
        'limit_chars:',
        '---',
        '',
        '## Asked',
        '',
        '## Answer',
        '',
        '## Citations',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');
      await save(store.dir, [{ create: 'company', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }], { today });

      const result = await save(store.dir, [{ create: 'career-answer', name: 'demo-academy', word: 'cover-letter' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
          {
            kind: 'career-answer',
            path: answerPath,
            id: 'demo-academy.answer.cover-letter',
            fields: {
              schema: 'career-answer/v1',
              id: 'demo-academy.answer.cover-letter',
              opportunity: 'demo-academy.opportunity',
              question: 'cover-letter.question',
              status: 'draft',
              limit_words: null,
              limit_chars: null
            },
            text
          }
        ]
      });
      expect(await store.read(answerPath)).toBe(text);
    });

    test('creates an Interview round that passes the check, named by its number and category, linked to its opportunity', async ({ store }) => {
      const text = [
        '---',
        'schema: interview-round/v1',
        'id: demo-academy.round.1.screening',
        'opportunity: "[[demo-academy.opportunity]]"',
        'category: screening',
        'status: unscheduled',
        'date:',
        'interviewers: []',
        '---',
        '',
        '## Prep',
        '',
        '## Debrief',
        '',
        '## Thank-you',
        '',
        '## History',
        '',
        '- 2026-12-10: created',
        ''
      ].join('\n');
      await save(store.dir, [{ create: 'company', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }], { today });

      const result = await save(store.dir, [{ create: 'interview-round', name: 'demo-academy', word: 'screening' }], { today });

      expect(result).toEqual({
        ok: true,
        notes: [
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
              interviewers: []
            },
            text
          }
        ]
      });
      expect(await store.read(roundPath)).toBe(text);
      expect((await load(store.dir)).problems).toEqual([blankName(companyPath), ...blankRoleAndSource(opportunityPath)]);
    });

    test('refuses two creates of the same id in one batch, and writes neither', async ({ store }) => {
      const changes = [{ create: 'company', name: 'demo-academy' }, { create: 'company', name: 'demo-academy' }] satisfies Change[];

      const result = await save(store.dir, changes, { today });

      expect(result).toEqual({ ok: false, problems: [problem(companyPath, 'id-duplicate')] });
      expect(await storeContents(store.dir)).toEqual([]);
    });
  });

  describe('numbers', () => {
    const folder = 'job-search/companies/demo-academy';
    const posting = { create: 'job-posting', name: 'demo-academy' } satisfies Change;
    const opportunity = [{ create: 'company', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }] satisfies Change[];

    test('names a repost .posting.2, beside the first', async ({ store }) => {
      await save(store.dir, [...opportunity, posting], { today });

      const result = await save(store.dir, [posting], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.posting.2', path: `${folder}/demo-academy.posting.2.md` }] });
      expect((await load(store.dir)).problems).toEqual([
        blankName(companyPath),
        ...blankRoleAndSource(opportunityPath),
        blankName(`${folder}/demo-academy.posting.2.md`),
        blankName(postingPath)
      ]);
    });

    test('numbers two creates in one batch, the first with no number', async ({ store }) => {
      const result = await save(store.dir, [...opportunity, posting, posting], { today });

      expect(result).toMatchObject({ ok: true, notes: [{}, {}, { id: 'demo-academy.posting' }, { id: 'demo-academy.posting.2' }] });
    });

    test('gives the next number after the highest in use, leaving a gap unfilled', async ({ store }) => {
      await save(store.dir, [...opportunity, posting, posting, posting], { today });
      await rm(join(store.dir, folder, 'demo-academy.posting.2.md'));

      const result = await save(store.dir, [posting], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.posting.4' }] });
    });

    test.for(numbersInUse)('counts $why, so the next posting is $next', async ({ file, next }, { store }) => {
      await save(store.dir, opportunity, { today });
      await store.write(file, 'No schema line.\n');

      const result = await save(store.dir, [posting], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: next }] });
    });

    test('numbers each opportunity\'s postings apart, the opportunity named by its prefix', async ({ store }) => {
      await save(store.dir, [...opportunity, posting], { today });
      await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'data-engineer' }], { today });

      const result = await save(store.dir, [{ create: 'job-posting', name: 'demo-academy.data-engineer' }], { today });

      expect(result).toMatchObject({
        ok: true,
        notes: [{
          id: 'demo-academy.data-engineer.posting',
          path: `${folder}/demo-academy.data-engineer.posting.md`,
          fields: { opportunity: 'demo-academy.data-engineer.opportunity' }
        }]
      });
      expect((await load(store.dir)).problems).toEqual([
        blankName(companyPath),
        ...blankRoleAndSource(`${folder}/demo-academy.data-engineer.opportunity.md`),
        blankName(`${folder}/demo-academy.data-engineer.posting.md`),
        ...blankRoleAndSource(opportunityPath),
        blankName(postingPath)
      ]);
    });

    test('puts a posting beside its opportunity, wherever the link to its Company leads, not where the name suggests', async ({ store }) => {
      await save(store.dir, [...opportunity, { create: 'company', name: 'b-co' }], { today });
      // The opportunity moves to another Company, keeping its name.
      const moved = 'job-search/companies/b-co/demo-academy.opportunity.md';
      await store.editOpportunity('[[demo-academy.company]]', '[[b-co.company]]');
      await store.move(opportunityPath, moved);

      const result = await save(store.dir, [posting], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ path: 'job-search/companies/b-co/demo-academy.posting.md' }] });
      expect((await load(store.dir)).problems).toEqual([
        blankName('job-search/companies/b-co/b-co.company.md'),
        ...blankRoleAndSource(moved),
        blankName('job-search/companies/b-co/demo-academy.posting.md'),
        blankName(companyPath)
      ]);
    });
  });

  describe('round numbers', () => {
    const folder = 'job-search/companies/demo-academy';
    const round = (word: string, name = 'demo-academy') => ({ create: 'interview-round', name, word }) satisfies Change;
    const opportunity = [{ create: 'company', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }] satisfies Change[];

    test('numbers rounds from 1 across the opportunity, whatever their category', async ({ store }) => {
      await save(store.dir, [...opportunity, round('screening')], { today });

      const result = await save(store.dir, [round('interview'), round('screening')], { today });

      expect(result).toMatchObject({
        ok: true,
        notes: [
          { id: 'demo-academy.round.2.interview', path: `${folder}/demo-academy.round.2.interview.md` },
          { id: 'demo-academy.round.3.screening' }
        ]
      });
      expect((await load(store.dir)).problems).toEqual([blankName(companyPath), ...blankRoleAndSource(opportunityPath)]);
    });

    test('gives the next number after the highest in use, leaving a gap unfilled', async ({ store }) => {
      await save(store.dir, [...opportunity, round('screening'), round('interview'), round('interview')], { today });
      await rm(join(store.dir, folder, 'demo-academy.round.2.interview.md'));

      const result = await save(store.dir, [round('assessment')], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.round.4.assessment' }] });
    });

    test('counts a round file that fails its check, since it still has its name', async ({ store }) => {
      await save(store.dir, opportunity, { today });
      await store.write(`${folder}/demo-academy.round.7.interview.md`, 'No schema line.\n');

      const result = await save(store.dir, [round('interview')], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.round.8.interview' }] });
    });

    test('numbers each opportunity\'s rounds apart, the opportunity named by its prefix', async ({ store }) => {
      await save(store.dir, [...opportunity, round('screening')], { today });
      await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'data-engineer' }], { today });

      const result = await save(store.dir, [round('screening', 'demo-academy.data-engineer')], { today });

      expect(result).toMatchObject({
        ok: true,
        notes: [{
          id: 'demo-academy.data-engineer.round.1.screening',
          path: `${folder}/demo-academy.data-engineer.round.1.screening.md`,
          fields: { opportunity: 'demo-academy.data-engineer.opportunity' }
        }]
      });
      expect((await load(store.dir)).problems).toEqual([
        blankName(companyPath),
        ...blankRoleAndSource(`${folder}/demo-academy.data-engineer.opportunity.md`),
        ...blankRoleAndSource(opportunityPath)
      ]);
    });
  });

  describe('edit', () => {
    describe('set', () => {
      test('changes only the named field, and returns the Note', async ({ store }) => {
        await store.copyDemoStore();
        const text = (await store.read()).replace('fit:\n', 'fit: strong\n');

        const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set: { fit: 'strong' } }], { today });

        expect(result).toEqual({
          ok: true,
          notes: [
            {
              kind: 'job-opportunity',
              path: opportunityPath,
              id: 'demo-academy.opportunity',
              fields: expect.objectContaining({ fit: 'strong', role: 'Senior Software Engineer' }),
              text
            }
          ]
        });
        expect(await store.read()).toBe(text);
      });

      test('takes a link field\'s value as a Note id, and writes it as a quoted Note link', async ({ store }) => {
        await store.copyDemoStore();
        await save(store.dir, [{ create: 'company', name: 'b-co' }], { today });
        const original = await store.read(contactPath);

        // A Contact's Company link places no file, so it can change to another Company's.
        const result = await save(store.dir, [{ edit: 'dana-example.contact', set: { company: 'b-co.company' } }], { today });

        expect(result).toMatchObject({ ok: true, notes: [{ fields: { company: 'b-co.company' } }] });
        expect(await store.read(contactPath)).toBe(original.replace('"[[demo-academy.company]]"', '"[[b-co.company]]"'));
      });

      test('fills a blank link field with a quoted Note link, and blanks it again with null', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const linked = original.replace('hiring_manager:\n', 'hiring_manager: "[[dana-example.contact]]"\n');

        const set = { hiring_manager: 'dana-example.contact' };
        expect(await save(store.dir, [{ edit: 'demo-academy.opportunity', set }], { today })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(linked);

        const blank = { hiring_manager: null };
        expect(await save(store.dir, [{ edit: 'demo-academy.opportunity', set: blank }], { today })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(original);
      });

      test.for(setEdits)('$why', async ({ from, to, set, before, after }, { store }) => {
        await store.copyDemoStore();
        if (from !== undefined && to !== undefined) await store.editOpportunity(from, to);
        const original = await store.read();
        expect(original.split(before)).toHaveLength(2);

        const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set }], { today });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toBe(original.replace(before, after));
      });
    });

    describe('log', () => {
      test('adds one History line, dated today, and the Note still passes the check', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const created = '- 2026-12-10: drafting: created\n';

        const result = await save(
          store.dir,
          [{ edit: 'demo-academy.opportunity', log: 'asked the recruiter about the team' }],
          { today: '2026-12-11' }
        );

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toBe(original.replace(created, `${created}- 2026-12-11: asked the recruiter about the team\n`));
        expect((await load(store.dir)).problems).toEqual([]);
      });
    });

    describe('stage', () => {
      const created = '- 2026-12-10: drafting: created\n';

      test('writes the History line tagged with the new stage, dated today, with the log as its prose', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const change = { edit: 'demo-academy.opportunity', set: { stage: 'interviewing' }, log: 'booked a screen' } satisfies Change;

        const result = await save(store.dir, [change], { today: '2026-12-11' });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toBe(
          original
            .replace('stage: drafting\n', 'stage: interviewing\n')
            .replace(created, `${created}- 2026-12-11: interviewing: booked a screen\n`)
        );
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('with no log, writes the tag alone', async ({ store }) => {
        await store.copyDemoStore();

        const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set: { stage: 'interviewing' } }], { today });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toContain(`${created}- 2026-12-10: interviewing:\n`);
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('takes a log that already opens with the new stage\'s tag as the whole line', async ({ store }) => {
        await store.copyDemoStore();
        const change = { edit: 'demo-academy.opportunity', set: { stage: 'interviewing' }, log: 'interviewing: booked a screen' } satisfies Change;

        const result = await save(store.dir, [change], { today });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toContain(`${created}- 2026-12-10: interviewing: booked a screen\n`);
      });

      test('writes the status of the new stage', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const change = {
          edit: 'demo-academy.opportunity',
          set: { stage: 'skipped', close_reason: 'pay' },
          log: 'posted pay below the floor'
        } satisfies Change;

        const result = await save(store.dir, [change], { today });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toBe(
          original
            .replace('status: open\n', 'status: closed\n')
            .replace('stage: drafting\n', 'stage: skipped\n')
            .replace('close_reason:\n', 'close_reason: pay\n')
            .replace(created, `${created}- 2026-12-10: skipped: posted pay below the floor\n`)
        );
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('to applied, sets applied and last_contact to its date; a later contact line moves last_contact only', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const move = { edit: 'demo-academy.opportunity', set: { stage: 'applied' }, log: 'sent the application' } satisfies Change;
        const appliedLine = '- 2026-12-11: applied: sent the application\n';
        const appliedText = original
          .replace('stage: drafting\n', 'stage: applied\n')
          .replace('applied:\n', 'applied: 2026-12-11\n')
          .replace('last_contact:\n', 'last_contact: 2026-12-11\n')
          .replace(created, `${created}${appliedLine}`);

        expect(await save(store.dir, [move], { today: '2026-12-11' })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(appliedText);

        const contact = { edit: 'demo-academy.opportunity', log: 'contact: recruiter emailed' } satisfies Change;

        expect(await save(store.dir, [contact], { today: '2026-12-14' })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(
          appliedText
            .replace('last_contact: 2026-12-11\n', 'last_contact: 2026-12-14\n')
            .replace(appliedLine, `${appliedLine}- 2026-12-14: contact: recruiter emailed\n`)
        );
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('takes dates the caller sets, when they are the ones it would settle', async ({ store }) => {
        await store.copyDemoStore();
        const change = {
          edit: 'demo-academy.opportunity',
          set: { stage: 'applied', applied: today, last_contact: today },
          log: 'applied: sent the application'
        } satisfies Change;

        expect(await save(store.dir, [change], { today })).toMatchObject({ ok: true });
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('set to the stage the Note already has is no move: no stage line, and the log is an ordinary one', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const change = { edit: 'demo-academy.opportunity', set: { stage: 'drafting' } } satisfies Change;

        expect(await save(store.dir, [change], { today })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(original);

        expect(await save(store.dir, [{ ...change, log: 'tailored the resume' }], { today })).toMatchObject({ ok: true });
        expect(await store.read()).toBe(original.replace(created, `${created}- 2026-12-10: tailored the resume\n`));
      });

      test('set by two edits of the same Note in one batch, writes a line for each, the second moving from the first', async ({ store }) => {
        await store.copyDemoStore();
        const original = await store.read();
        const changes = [
          { edit: 'demo-academy.opportunity', set: { stage: 'applied' }, log: 'sent the application' },
          { edit: 'demo-academy.opportunity', set: { stage: 'interviewing' }, log: 'booked a screen' }
        ] satisfies Change[];

        const result = await save(store.dir, changes, { today });

        const text = original
          .replace('stage: drafting\n', 'stage: interviewing\n')
          .replace('applied:\n', 'applied: 2026-12-10\n')
          .replace('last_contact:\n', 'last_contact: 2026-12-10\n')
          .replace(created, `${created}- 2026-12-10: applied: sent the application\n- 2026-12-10: interviewing: booked a screen\n`);
        expect(result).toMatchObject({ ok: true, notes: [{ path: opportunityPath, text }] });
        expect(await store.read()).toBe(text);
      });

      test('back to an open stage keeps the old close_reason, so it is refused until the edit blanks it', async ({ store }) => {
        await store.copyDemoStore();
        const closing = { edit: 'demo-academy.opportunity', set: { stage: 'unresponsive', close_reason: 'no_response' } } satisfies Change;
        expect(await save(store.dir, [closing], { today })).toMatchObject({ ok: true });
        const closed = await store.read();
        const reopening = { edit: 'demo-academy.opportunity', set: { stage: 'interviewing' }, log: 'they wrote back' } satisfies Change;

        expect(await save(store.dir, [reopening], { today })).toEqual({
          ok: false,
          problems: [problem(opportunityPath, 'close-reason-known')]
        });
        expect(await store.read()).toBe(closed);

        const blanked = { ...reopening, set: { ...reopening.set, close_reason: null } };

        expect(await save(store.dir, [blanked], { today })).toMatchObject({ ok: true, notes: [{ fields: { status: 'open', close_reason: null } }] });
        expect((await load(store.dir)).problems).toEqual([]);
      });

      test('in a file with CRLF line endings, writes what it settles with CRLF too', async ({ store }) => {
        await store.copyDemoStore();
        const original = (await store.read()).replaceAll('\n', '\r\n');
        await store.write(opportunityPath, original);
        const change = { edit: 'demo-academy.opportunity', set: { stage: 'applied' }, log: 'sent the application' } satisfies Change;

        const result = await save(store.dir, [change], { today });

        expect(result).toMatchObject({ ok: true });
        expect(await store.read()).toBe(
          original
            .replace('stage: drafting\r\n', 'stage: applied\r\n')
            .replace('applied:\r\n', 'applied: 2026-12-10\r\n')
            .replace('last_contact:\r\n', 'last_contact: 2026-12-10\r\n')
            .replace('drafting: created\r\n', 'drafting: created\r\n- 2026-12-10: applied: sent the application\r\n')
        );
      });
    });

    test('that schedules a round while its opportunity is at applied is written, since a warning never refuses a change', async ({ store }) => {
      await store.copyDemoStore();
      const move = { edit: 'demo-academy.opportunity', set: { stage: 'applied' }, log: 'sent the application' } satisfies Change;
      const schedule = { edit: 'demo-academy.round.1.screening', set: { status: 'scheduled', date: '2026-12-15' } } satisfies Change;
      expect(await save(store.dir, [move], { today })).toMatchObject({ ok: true });

      const result = await save(store.dir, [schedule], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ fields: { status: 'scheduled', date: '2026-12-15' } }] });
      expect(await store.read(roundPath)).toContain('status: scheduled\ndate: 2026-12-15\n');
      expect((await load(store.dir)).problems).toEqual([problem(roundPath, 'stage-behind-rounds', 'warning')]);
    });

    test('in a file with CRLF line endings, writes its new lines with CRLF too', async ({ store }) => {
      await store.copyDemoStore();
      const original = (await store.read()).replaceAll('\n', '\r\n');
      await store.write(opportunityPath, original);
      const created = '- 2026-12-10: drafting: created\r\n';

      const result = await save(
        store.dir,
        [{ edit: 'demo-academy.opportunity', set: { source: 'referral', last_contact: today }, log: 'contact: recruiter emailed' }],
        { today }
      );

      expect(result).toMatchObject({ ok: true });
      expect(await store.read()).toBe(
        original
          .replace('source: company_site\r\n', 'source: referral\r\n')
          .replace('last_contact:\r\n', 'last_contact: 2026-12-10\r\n')
          .replace(created, `${created}- 2026-12-10: contact: recruiter emailed\r\n`)
      );
    });

    test('a second edit of the same Note in one batch builds on the first', async ({ store }) => {
      await store.copyDemoStore();
      const original = await store.read();
      const created = '- 2026-12-10: drafting: created\n';
      const changes = [
        { edit: 'demo-academy.opportunity', set: { fit: 'strong' } },
        { edit: 'demo-academy.opportunity', log: 'graded the fit' }
      ] satisfies Change[];

      const result = await save(store.dir, changes, { today });

      const text = original
        .replace('fit:\n', 'fit: strong\n')
        .replace(created, `${created}- 2026-12-10: graded the fit\n`);
      expect(result).toMatchObject({ ok: true, notes: [{ path: opportunityPath, text }] });
      expect(await store.read()).toBe(text);
    });

    test('round-trips the demo store\'s front matter: setting every scalar field to its own value changes no byte', async ({ store }) => {
      await store.copyDemoStore();
      const before = await storeContents(store.dir);
      const { notes } = await load(store.dir);
      expect(notes.map(({ path }) => path)).toEqual(demoStorePaths);
      const changes = notes.flatMap(({ id, fields }) => {
        // `set` writes one scalar, so a list, such as the root's `recruiters` or a Job posting's `locations`, stays out of it.
        const scalars = Object.fromEntries(
          Object.entries(fields).flatMap(([key, value]) => (Array.isArray(value) ? [] : [[key, value] as const]))
        );
        return [{ edit: id, set: scalars }, { edit: id }];
      });

      const result = await save(store.dir, changes, { today });

      expect(result).toMatchObject({ ok: true, notes: notes.map(({ text }) => ({ text })) });
      expect(await storeContents(store.dir)).toEqual(before);
    });
  });

  describe('a tailored Career answer over its limit', () => {
    const edit = 'demo-academy.answer.cover-letter';

    test('takes edits while it is a draft', async ({ store }) => {
      await store.copyDemoStore();

      expect(await save(store.dir, [{ edit, set: { limit_words: 50 } }], { today })).toMatchObject({ ok: true });

      expect(await save(store.dir, [{ edit, log: 'cut the opening' }], { today })).toMatchObject({ ok: true });
      expect(await store.read(answerPath)).toContain('- 2026-12-10: cut the opening\n');
    });

    test('refuses the edit that makes it ready, and leaves the store unchanged', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(answerPath, (await store.read(answerPath)).replace('limit_words: 200', 'limit_words: 50'));
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [{ edit, set: { status: 'ready' } }], { today });

      expect(result).toEqual({ ok: false, problems: [problem(answerPath, 'answer-within-limit')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });
  });

  describe('a tailored Career answer\'s citations', () => {
    const edit = 'demo-academy.answer.cover-letter';

    test.for(unreadyCitations)('refuses the edit that makes an answer ready while it has $why, and writes nothing', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.read(answerPath);
      expect(text).toContain(from);
      await store.write(answerPath, text.replace(from, to));
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [{ edit, set: { status: 'ready' } }], { today });

      expect(result).toEqual({ ok: false, problems: [problem(answerPath, 'citation-broken')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test('makes an answer ready though a sentence has no citation, since a warning never refuses a change', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(answerPath, (await store.read(answerPath)).replace(/## Citations[^]*(?=## History)/, ''));

      const result = await save(store.dir, [{ edit, set: { status: 'ready' } }], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ fields: { status: 'ready' } }] });
    });
  });

  describe('refusals', () => {
    test.for(refusedChanges)(
      'refuses $why with $rule, and leaves the store unchanged',
      async ({ rule, change, path }, { store }) => {
        await store.copyDemoStore();
        const before = await storeContents(store.dir);

        const result = await save(store.dir, [change], { today });

        expect(result).toEqual({ ok: false, problems: [problem(path, rule)] });
        expect(await storeContents(store.dir)).toEqual(before);
      }
    );

    test.for(refusedCategories)('refuses a round with $why, listing the categories, and writes nothing', async ({ word }, { store }) => {
      await store.copyDemoStore();
      const before = await storeContents(store.dir);
      const change = { create: 'interview-round', name: 'demo-academy', ...(word !== undefined && { word }) } satisfies Change;

      const result = await save(store.dir, [change], { today });

      expect(result).toEqual({
        ok: false,
        problems: [{ ...problem('', 'name-invalid'), message: expect.stringContaining('screening, interview, assessment') }]
      });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test.for(heldIds)('refuses a create of the id of $why with id-duplicate, naming its file', async ({ from, to, relinked, change }, { store }) => {
      await store.copyDemoStore();
      if (relinked) await store.write(from, (await store.read(from)).replace('[[demo-academy.company]]', '[[example-freight.company]]'));
      await store.move(from, to);
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [change], { today });

      expect(result).toEqual({ ok: false, problems: [problem(to, 'id-duplicate')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test('refuses an edit that links another Company with note-misplaced, since save moves no file', async ({ store }) => {
      await store.copyDemoStore();
      await save(store.dir, [{ create: 'company', name: 'b-co' }], { today });
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set: { company: 'b-co.company' } }], { today });

      expect(result).toEqual({ ok: false, problems: [problem(opportunityPath, 'note-misplaced')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test('refuses a new opportunity while its Company Note is misplaced, since that file is not a Note', async ({ store }) => {
      await store.copyDemoStore();
      await store.move(companyPath, 'job-search/companies/other-co/demo-academy.company.md');
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'qa-engineer' }], { today });

      const path = 'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md';
      expect(result).toEqual({ ok: false, problems: [problem(path, 'link-unresolved')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test('checks every change before writing any, and reports every Problem', async ({ store }) => {
      const result = await save(
        store.dir,
        [
          { create: 'company', name: 'a-co' },
          { create: 'nope', name: 'b-co' },
          { create: 'job-opportunity', name: '../x' }
        ],
        { today }
      );

      expect(result).toEqual({ ok: false, problems: [problem('', 'kind-unknown'), problem('', 'name-invalid')] });
      expect(await storeContents(store.dir)).toEqual([]);
    });
  });

  describe('batches', () => {
    test('with no changes, returns no Notes and writes nothing', async ({ store }) => {
      expect(await save(store.dir, [], { today })).toEqual({ ok: true, notes: [] });
      expect(await storeContents(store.dir)).toEqual([]);
    });

    test('creates a Company and its Job opportunity together, whichever comes first', async ({ store }) => {
      const changes = [
        { create: 'job-opportunity', name: 'a-co' },
        { create: 'company', name: 'a-co' },
        { create: 'company', name: 'b-co' },
        { create: 'job-opportunity', name: 'b-co' }
      ] satisfies Change[];

      const result = await save(store.dir, changes, { today });

      expect(result).toMatchObject({
        ok: true,
        notes: [{ id: 'a-co.opportunity' }, { id: 'a-co.company' }, { id: 'b-co.company' }, { id: 'b-co.opportunity' }]
      });
      expect((await load(store.dir)).problems).toEqual([
        blankName('job-search/companies/a-co/a-co.company.md'),
        ...blankRoleAndSource('job-search/companies/a-co/a-co.opportunity.md'),
        blankName('job-search/companies/b-co/b-co.company.md'),
        ...blankRoleAndSource('job-search/companies/b-co/b-co.opportunity.md')
      ]);
    });

    test('when a write fails partway, rolls back what it wrote and reports id-duplicate', async ({ store }) => {
      await store.copyDemoStore();
      // After save checks that `b-co` is free, another program writes its file.
      const taken = 'job-search/companies/b-co/b-co.company.md';
      await store.write(taken, 'written by another program\n');
      vi.mocked(access).mockRejectedValueOnce(new Error('ENOENT')).mockRejectedValueOnce(new Error('ENOENT'));
      const before = await storeContents(store.dir);
      const changes = [
        { edit: 'demo-academy.opportunity', log: 'asked about the team' },
        { create: 'company', name: 'a-co' },
        { create: 'company', name: 'b-co' }
      ] satisfies Change[];

      const result = await save(store.dir, changes, { today });

      expect(result).toEqual({ ok: false, problems: [problem(taken, 'id-duplicate')] });
      expect(await storeContents(store.dir)).toEqual(before);
    });

    test('when an undo step fails, still runs the rest, then throws that failure', async ({ store }) => {
      await store.copyDemoStore();
      await store.write('job-search/companies/b-co/b-co.company.md', 'written by another program\n');
      vi.mocked(access).mockRejectedValueOnce(new Error('ENOENT')).mockRejectedValueOnce(new Error('ENOENT'));
      vi.mocked(rm).mockRejectedValueOnce(new Error('cannot remove'));
      const original = await store.read();
      const changes = [
        { edit: 'demo-academy.opportunity', log: 'asked about the team' },
        { create: 'company', name: 'a-co' },
        { create: 'company', name: 'b-co' }
      ] satisfies Change[];

      await expect(save(store.dir, changes, { today })).rejects.toThrow('cannot remove');
      expect(await store.read()).toBe(original);
    });
  });

  describe('dryRun', () => {
    test('returns the Notes it would write, and writes nothing', async ({ store }) => {
      const result = await save(store.dir, [{ create: 'company', name: 'demo-academy' }], { today, dryRun: true });

      expect(result).toMatchObject({ ok: true, notes: [{ path: companyPath, id: 'demo-academy.company', text: expect.any(String) }] });
      expect(await storeContents(store.dir)).toEqual([]);
    });

    test('reports the Problems that refuse a change, and writes nothing', async ({ store }) => {
      const result = await save(store.dir, [{ create: 'nope', name: 'a-co' }], { today, dryRun: true });

      expect(result).toEqual({ ok: false, problems: [problem('', 'kind-unknown')] });
      expect(await storeContents(store.dir)).toEqual([]);
    });
  });
});
