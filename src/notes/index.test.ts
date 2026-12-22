/**
 * The notes module's tests, through its interface (`index.ts`): one `describe` per entry point, then rule-id coverage.
 * The store fixture and the tables of cases are in `test-utils/`. How they are laid out: **Tests** in CODING_STANDARDS.md.
 */
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { describe, expect, vi } from 'vitest';
import { load, save, type Change } from './index.ts';
// The rule-id coverage test needs the full list, which callers of the module don't.
import { ruleIds } from './problem.ts';
import { acceptedEdits, brokenNotes } from './test-utils/load-cases.ts';
import { refusedChanges, setEdits } from './test-utils/save-cases.ts';
import { demoStoreDir, opportunityPath, storeContents, test, today } from './test-utils/store.ts';

// Two exceptions to Test through the interface (CODING_STANDARDS.md), each keeping the real code: counting Markdown parses for "parses each file once", and making the existence check miss for the rollback test.
vi.mock('mdast-util-from-markdown', { spy: true });
vi.mock('node:fs/promises', { spy: true });

describe('save', () => {
  test('creates a Job opportunity that passes the check, and returns it as a Note', async ({ store }) => {
    const text = [
      '---',
      'schema: job-opportunity/v1',
      'id: demo-academy.opportunity',
      'company: demo-academy',
      "role: ''",
      'status: open',
      'stage: drafting',
      '---',
      '',
      '## Fit',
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
            company: 'demo-academy',
            role: '',
            status: 'open',
            stage: 'drafting'
          },
          text
        }
      ]
    });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(text);
    expect((await load(store.dir)).problems).toEqual([]);
  });

  test.for(refusedChanges)(
    'refuses $why with $rule, and leaves the store unchanged',
    async ({ rule, change, path }, { store }) => {
      await store.copyDemoStore();
      const before = await storeContents(store.dir);

      const result = await save(store.dir, [change], { today });

      expect(result).toEqual({
        ok: false,
        problems: [{ path, rule, severity: 'error', message: expect.any(String) }]
      });
      expect(await storeContents(store.dir)).toEqual(before);
    }
  );

  test('checks every change before writing any, and reports every Problem', async ({ store }) => {
    const result = await save(
      store.dir,
      [
        { create: 'job-opportunity', name: 'a-co' },
        { create: 'nope', name: 'b-co' },
        { create: 'job-opportunity', name: '../x' }
      ],
      { today }
    );

    expect(result).toEqual({
      ok: false,
      problems: [
        { path: '', rule: 'kind-unknown', severity: 'error', message: expect.any(String) },
        { path: '', rule: 'name-invalid', severity: 'error', message: expect.any(String) }
      ]
    });
    expect(await storeContents(store.dir)).toEqual([]);
  });

  test('with dryRun, returns the Notes it would write and writes nothing', async ({ store }) => {
    const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy' }], { today, dryRun: true });

    expect(result).toMatchObject({ ok: true, notes: [{ path: opportunityPath, id: 'demo-academy.opportunity', text: expect.any(String) }] });
    expect(await storeContents(store.dir)).toEqual([]);
  });

  test('with dryRun, reports the Problems that refuse a change, and writes nothing', async ({ store }) => {
    const result = await save(store.dir, [{ create: 'nope', name: 'a-co' }], { today, dryRun: true });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: '', rule: 'kind-unknown', severity: 'error', message: expect.any(String) }]
    });
    expect(await storeContents(store.dir)).toEqual([]);
  });

  test('with no changes, returns no Notes and writes nothing', async ({ store }) => {
    expect(await save(store.dir, [], { today })).toEqual({ ok: true, notes: [] });
    expect(await storeContents(store.dir)).toEqual([]);
  });

  test('refuses two creates of the same id in one batch, and writes neither', async ({ store }) => {
    const changes = [{ create: 'job-opportunity', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }] satisfies Change[];

    const result = await save(store.dir, changes, { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: opportunityPath, rule: 'id-duplicate', severity: 'error', message: expect.any(String) }]
    });
    expect(await storeContents(store.dir)).toEqual([]);
  });

  test('an edit with set changes only the named field, and returns the Note', async ({ store }) => {
    await store.copyDemoStore();
    const before = await readFile(join(store.dir, opportunityPath), 'utf8');
    const text = before.replace('stage: drafting\n', 'stage: applied\n');

    const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set: { stage: 'applied' } }], { today });

    expect(result).toEqual({
      ok: true,
      notes: [
        {
          kind: 'job-opportunity',
          path: opportunityPath,
          id: 'demo-academy.opportunity',
          fields: expect.objectContaining({ stage: 'applied', role: 'Senior Software Engineer' }),
          text
        }
      ]
    });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(text);
  });

  test.for(setEdits)('an edit with set $why', async ({ from, to, set, before, after }, { store }) => {
    await store.copyDemoStore();
    if (from !== undefined && to !== undefined) await store.editOpportunity(from, to);
    const original = await readFile(join(store.dir, opportunityPath), 'utf8');
    expect(original.split(before)).toHaveLength(2);

    const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set }], { today });

    expect(result).toMatchObject({ ok: true });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(original.replace(before, after));
  });

  test('an edit with log adds one History line, dated today, and the Note still passes the check', async ({ store }) => {
    await store.copyDemoStore();
    const original = await readFile(join(store.dir, opportunityPath), 'utf8');
    const created = '- 2026-12-10: drafting: created\n';

    const result = await save(
      store.dir,
      [{ edit: 'demo-academy.opportunity', log: 'applied: sent the application' }],
      { today: '2026-12-11' }
    );

    expect(result).toMatchObject({ ok: true });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(
      original.replace(created, `${created}- 2026-12-11: applied: sent the application\n`)
    );
    expect((await load(store.dir)).problems).toEqual([]);
  });

  test('in a file with CRLF line endings, writes its new lines with CRLF too', async ({ store }) => {
    await store.copyDemoStore();
    const path = join(store.dir, opportunityPath);
    const original = (await readFile(path, 'utf8')).replaceAll('\n', '\r\n');
    await writeFile(path, original);
    const created = '- 2026-12-10: drafting: created\r\n';

    const result = await save(
      store.dir,
      [{ edit: 'demo-academy.opportunity', set: { source: 'referral' }, log: 'contact: recruiter emailed' }],
      { today }
    );

    expect(result).toMatchObject({ ok: true });
    expect(await readFile(path, 'utf8')).toBe(
      original
        .replace('stage: drafting\r\n', 'stage: drafting\r\nsource: referral\r\n')
        .replace(created, `${created}- 2026-12-10: contact: recruiter emailed\r\n`)
    );
  });

  test('a second edit of the same Note in one batch builds on the first', async ({ store }) => {
    await store.copyDemoStore();
    const original = await readFile(join(store.dir, opportunityPath), 'utf8');
    const created = '- 2026-12-10: drafting: created\n';
    const changes = [
      { edit: 'demo-academy.opportunity', set: { stage: 'applied' } },
      { edit: 'demo-academy.opportunity', log: 'applied: sent the application' }
    ] satisfies Change[];

    const result = await save(store.dir, changes, { today });

    const text = original
      .replace('stage: drafting\n', 'stage: applied\n')
      .replace(created, `${created}- 2026-12-10: applied: sent the application\n`);
    expect(result).toMatchObject({ ok: true, notes: [{ path: opportunityPath, text }] });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(text);
  });

  test('round-trips the demo store\'s front matter: setting every field to its own value changes no byte', async ({ store }) => {
    await store.copyDemoStore();
    const original = await readFile(join(store.dir, opportunityPath), 'utf8');
    const [note] = (await load(store.dir)).notes;
    if (!note) throw new Error('The demo store has no Note to round-trip.');

    const result = await save(store.dir, [{ edit: 'demo-academy.opportunity', set: note.fields }, { edit: 'demo-academy.opportunity' }], { today });

    expect(result).toMatchObject({ ok: true, notes: [{ text: original }] });
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(original);
  });

  test('when a write fails partway, rolls back what it wrote and reports id-duplicate', async ({ store }) => {
    await store.copyDemoStore();
    // After save checks that `b-co` is free, another program writes its file.
    const taken = 'job-search/companies/b-co/b-co.opportunity.md';
    await mkdir(join(store.dir, dirname(taken)), { recursive: true });
    await writeFile(join(store.dir, taken), 'written by another program\n');
    vi.mocked(access).mockRejectedValueOnce(new Error('ENOENT')).mockRejectedValueOnce(new Error('ENOENT'));
    const before = await storeContents(store.dir);
    const changes = [
      { edit: 'demo-academy.opportunity', log: 'contact: recruiter emailed' },
      { create: 'job-opportunity', name: 'a-co' },
      { create: 'job-opportunity', name: 'b-co' }
    ] satisfies Change[];

    const result = await save(store.dir, changes, { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: taken, rule: 'id-duplicate', severity: 'error', message: expect.any(String) }]
    });
    expect(await storeContents(store.dir)).toEqual(before);
  });

  test('when an undo step fails, still runs the rest, then throws that failure', async ({ store }) => {
    await store.copyDemoStore();
    const taken = 'job-search/companies/b-co/b-co.opportunity.md';
    await mkdir(join(store.dir, dirname(taken)), { recursive: true });
    await writeFile(join(store.dir, taken), 'written by another program\n');
    vi.mocked(access).mockRejectedValueOnce(new Error('ENOENT')).mockRejectedValueOnce(new Error('ENOENT'));
    vi.mocked(rm).mockRejectedValueOnce(new Error('cannot remove'));
    const original = await readFile(join(store.dir, opportunityPath), 'utf8');
    const changes = [
      { edit: 'demo-academy.opportunity', log: 'contact: recruiter emailed' },
      { create: 'job-opportunity', name: 'a-co' },
      { create: 'job-opportunity', name: 'b-co' }
    ] satisfies Change[];

    await expect(save(store.dir, changes, { today })).rejects.toThrow('cannot remove');
    expect(await readFile(join(store.dir, opportunityPath), 'utf8')).toBe(original);
  });
});

describe('load', () => {
  test('returns the demo store\'s opportunity as a Note, with no Problems', async () => {
    const text = await readFile(join(demoStoreDir, opportunityPath), 'utf8');

    expect(await load(demoStoreDir)).toEqual({
      notes: [
        {
          kind: 'job-opportunity',
          path: opportunityPath,
          id: 'demo-academy.opportunity',
          fields: {
            schema: 'job-opportunity/v1',
            id: 'demo-academy.opportunity',
            company: 'demo-academy',
            role: 'Senior Software Engineer',
            status: 'open',
            stage: 'drafting'
          },
          text
        }
      ],
      problems: []
    });
  });

  test('parses each file once', async ({ store }) => {
    await store.copyDemoStore();
    const text = await readFile(join(store.dir, opportunityPath), 'utf8');
    await mkdir(join(store.dir, 'job-search/companies/b-co'));
    await writeFile(join(store.dir, 'job-search/companies/b-co/b-co.opportunity.md'), text.replace('demo-academy.opportunity', 'b-co.opportunity'));
    // The spy counts across the whole file, so start this test's count at zero.
    vi.mocked(fromMarkdown).mockClear();

    const { notes } = await load(store.dir);

    expect(notes).toHaveLength(2);
    expect(fromMarkdown).toHaveBeenCalledTimes(2);
  });

  test('a store with no job-search folder has no Notes and no Problems', async ({ store }) => {
    expect(await load(store.dir)).toEqual({ notes: [], problems: [] });
  });

  test('a Note that save creates with a dotted id loads with no Problems', async ({ store }) => {
    const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy.2' }], { today });

    expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.2.opportunity' }] });
    expect((await load(store.dir)).problems).toEqual([]);
  });

  test.for(brokenNotes)(
    'reports $rule for $why, and loads the file as a Note only if no Problem is an error',
    async ({ rule, from, to, severity = 'error' }, { store }) => {
      await store.copyDemoStore();
      const text = await store.editOpportunity(from, to);
      expect(text).toContain(from);

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([{ path: opportunityPath, rule, severity, message: expect.any(String) }]);
      expect(notes.map(({ path }) => path)).toEqual(severity === 'error' ? [] : [opportunityPath]);
    }
  );

  test.for(acceptedEdits)('accepts $why', async ({ to }, { store }) => {
    await store.copyDemoStore();
    await store.editOpportunity('## History', to);

    expect((await load(store.dir)).problems).toEqual([]);
  });

  test('accepts a byte order mark before the front matter', async ({ store }) => {
    await store.copyDemoStore();
    const text = await readFile(join(store.dir, opportunityPath), 'utf8');
    await writeFile(join(store.dir, opportunityPath), `\uFEFF${text}`);

    expect((await load(store.dir)).problems).toEqual([]);
  });

  test('reports Problems in path order, whichever rule found them', async ({ store }) => {
    const first = 'job-search/companies/a-co/a-co.opportunity.md';
    const second = 'job-search/companies/b-co/b-co.opportunity.md';
    await store.copyDemoStore();
    await mkdir(join(store.dir, 'job-search/companies/a-co'));
    await mkdir(join(store.dir, 'job-search/companies/b-co'));
    await writeFile(join(store.dir, first), 'No schema line.\n');
    await writeFile(join(store.dir, second), '---\nrole: [unclosed\n---\n');

    expect((await load(store.dir)).problems.map(({ path, rule }) => [path, rule])).toEqual([
      [first, 'schema-missing'],
      [second, 'front-matter-invalid']
    ]);
  });

  test('ignores Plain folders, views and non-Markdown files', async ({ store }) => {
    await store.copyDemoStore();
    await mkdir(join(store.dir, 'notes'));
    await writeFile(join(store.dir, 'notes/scratch.md'), 'A plain note with no schema line.\n');
    await mkdir(join(store.dir, 'job-search/views'));
    await writeFile(join(store.dir, 'job-search/views/board.md'), 'A view with no schema line.\n');
    await writeFile(join(store.dir, 'job-search/companies/demo-academy/demo-academy.posting.pdf'), 'not Markdown');

    const { notes, problems } = await load(store.dir);

    expect(problems).toEqual([]);
    expect(notes.map(({ path }) => path)).toEqual([opportunityPath]);
  });

  test('checks a company folder named views; only job-search/views is skipped', async ({ store }) => {
    const path = 'job-search/companies/views/views.opportunity.md';
    await store.copyDemoStore();
    await mkdir(join(store.dir, 'job-search/companies/views'));
    await writeFile(join(store.dir, path), 'No schema line.\n');

    expect((await load(store.dir)).problems).toEqual([
      { path, rule: 'schema-missing', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('with paths, reports only the named files\' Problems, and still returns every Note', async ({ store }) => {
    await store.copyDemoStore();
    // Named: a file with only a warning, so it is still a Note.
    const text = await store.editOpportunity('- 2026-12-10: drafting: created', '- 2026-12-10: drafting: created\n\n## Remarks');
    // Not named: a Note with no Problems, and a file with an error.
    const otherNotePath = 'job-search/companies/b-co/b-co.opportunity.md';
    await mkdir(join(store.dir, 'job-search/companies/b-co'));
    await writeFile(join(store.dir, otherNotePath), text.replace('demo-academy.opportunity', 'b-co.opportunity'));
    await mkdir(join(store.dir, 'job-search/companies/other-co'));
    await writeFile(join(store.dir, 'job-search/companies/other-co/other-co.opportunity.md'), '---\nrole: [unclosed\n---\n');

    const { notes, problems } = await load(store.dir, { paths: [opportunityPath] });

    expect(problems).toEqual([{ path: opportunityPath, rule: 'section-order', severity: 'warning', message: expect.any(String) }]);
    expect(notes.map(({ path }) => path)).toEqual([otherNotePath, opportunityPath]);
  });

  test('reports invalid front matter on every read, not only the first', async ({ store }) => {
    await mkdir(join(store.dir, 'job-search/companies/demo-academy'), { recursive: true });
    await writeFile(join(store.dir, opportunityPath), '---\nrole: [read twice\n---\n');
    const expected = [{ path: opportunityPath, rule: 'front-matter-invalid', severity: 'error', message: expect.any(String) }];

    expect((await load(store.dir)).problems).toEqual(expected);
    expect((await load(store.dir)).problems).toEqual(expected);
  });
});

describe('rule ids', () => {
  test('every rule id has a failing case', () => {
    const covered = new Set([...refusedChanges, ...brokenNotes].map((c) => c.rule));

    expect(ruleIds.filter((id) => !covered.has(id))).toEqual([]);
  });
});
