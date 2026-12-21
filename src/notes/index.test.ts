import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { load, ruleIds, save } from './index.ts';
import { brokenNotes, demoStoreDir, opportunityPath, refusedCreates, storeContents, today } from './test-cases.ts';

// Counts the Markdown parses, so a test can show each file is parsed once; the real parser still runs.
vi.mock('mdast-util-from-markdown', { spy: true });

let storeDir: string;

beforeEach(async () => {
  storeDir = await mkdtemp(join(tmpdir(), 'career-suitcase-test-store-'));
});

afterEach(async () => {
  await rm(storeDir, { recursive: true, force: true });
});

describe('save', () => {
  test('creates a Job opportunity that passes the check, and returns it as a Note', async () => {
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

    const result = await save(storeDir, [{ create: 'job-opportunity', name: 'demo-academy' }], { today });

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
    expect(await readFile(join(storeDir, opportunityPath), 'utf8')).toBe(text);
    expect((await load(storeDir)).problems).toEqual([]);
  });

  test.each(refusedCreates)(
    'refuses $why with $rule, and leaves the store unchanged',
    async ({ rule, kind, name, demoStore, path }) => {
      if (demoStore) await cp(demoStoreDir, storeDir, { recursive: true });
      const before = await storeContents(storeDir);

      const result = await save(storeDir, [{ create: kind, name }], { today });

      expect(result).toEqual({
        ok: false,
        problems: [{ path, rule, severity: 'error', message: expect.any(String) }]
      });
      expect(await storeContents(storeDir)).toEqual(before);
    }
  );

  test('checks every change before writing any, and reports every Problem', async () => {
    const result = await save(
      storeDir,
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
    expect(await storeContents(storeDir)).toEqual([]);
  });

  test('refuses two creates of the same id in one batch, and writes neither', async () => {
    const changes = [{ create: 'job-opportunity', name: 'demo-academy' }, { create: 'job-opportunity', name: 'demo-academy' }];

    const result = await save(storeDir, changes, { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: opportunityPath, rule: 'id-duplicate', severity: 'error', message: expect.any(String) }]
    });
    expect(await storeContents(storeDir)).toEqual([]);
  });
});

describe('load', () => {
  test("returns the demo store's opportunity as a Note, with no Problems", async () => {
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

  test('parses each file once', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await mkdir(join(storeDir, 'job-search/companies/b-co'));
    await writeFile(join(storeDir, 'job-search/companies/b-co/b-co.opportunity.md'), text.replace('demo-academy.opportunity', 'b-co.opportunity'));
    vi.mocked(fromMarkdown).mockClear();

    const { notes } = await load(storeDir);

    expect(notes).toHaveLength(2);
    expect(fromMarkdown).toHaveBeenCalledTimes(2);
  });

  test('a store with no job-search folder has no Notes and no Problems', async () => {
    expect(await load(storeDir)).toEqual({ notes: [], problems: [] });
  });

  test('reads a dotted id as a string', async () => {
    const result = await save(storeDir, [{ create: 'job-opportunity', name: 'demo-academy.2' }], { today });

    expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.2.opportunity' }] });
    expect((await load(storeDir)).problems).toEqual([]);
  });

  test.each(brokenNotes)(
    'reports $rule for $why, and loads the file as a Note only if no Problem is an error',
    async ({ rule, from, to, severity = 'error' }) => {
      await cp(demoStoreDir, storeDir, { recursive: true });
      const text = await readFile(join(storeDir, opportunityPath), 'utf8');
      expect(text).toContain(from);
      await writeFile(join(storeDir, opportunityPath), text.replace(from, to));

      const { notes, problems } = await load(storeDir);

      expect(problems).toEqual([{ path: opportunityPath, rule, severity, message: expect.any(String) }]);
      expect(notes.map(({ path }) => path)).toEqual(severity === 'error' ? [] : [opportunityPath]);
    }
  );

  test.each([
    { why: 'a ### heading inside a section', to: '## Remarks\n\n### Old summary\n\n## History' },
    { why: 'a ## inside a code fence', to: '## Messages\n\n```\n## Not a section\n```\n\n## History' },
    { why: 'a line underlined with --- inside Messages', to: '## Messages\n\nThanks,\nDana\n---\n\n## History' },
    { why: 'two History lines on the same date', to: '## History\n\n- 2026-12-10: contact: recruiter emailed' }
  ])('accepts $why', async ({ to }) => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), text.replace('## History', to));

    expect((await load(storeDir)).problems).toEqual([]);
  });

  test('accepts a byte order mark before the front matter', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), `\uFEFF${text}`);

    expect((await load(storeDir)).problems).toEqual([]);
  });

  test('reports Problems in path order, whichever rule found them', async () => {
    const first = 'job-search/companies/a-co/a-co.opportunity.md';
    const second = 'job-search/companies/b-co/b-co.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/a-co'));
    await mkdir(join(storeDir, 'job-search/companies/b-co'));
    await writeFile(join(storeDir, first), 'No schema line.\n');
    await writeFile(join(storeDir, second), '---\nrole: [unclosed\n---\n');

    expect((await load(storeDir)).problems.map(({ path, rule }) => [path, rule])).toEqual([
      [first, 'schema-missing'],
      [second, 'front-matter-invalid']
    ]);
  });

  test('ignores Plain folders, views and non-Markdown files', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'notes'));
    await writeFile(join(storeDir, 'notes/scratch.md'), 'A plain note with no schema line.\n');
    await mkdir(join(storeDir, 'job-search/views'));
    await writeFile(join(storeDir, 'job-search/views/board.md'), 'A view with no schema line.\n');
    await writeFile(join(storeDir, 'job-search/companies/demo-academy/demo-academy.posting.pdf'), 'not Markdown');

    const { notes, problems } = await load(storeDir);

    expect(problems).toEqual([]);
    expect(notes.map(({ path }) => path)).toEqual([opportunityPath]);
  });

  test('checks a company folder named views; only job-search/views is skipped', async () => {
    const path = 'job-search/companies/views/views.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/views'));
    await writeFile(join(storeDir, path), 'No schema line.\n');

    expect((await load(storeDir)).problems).toEqual([
      { path, rule: 'schema-missing', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('reports invalid front matter on every read, not only the first', async () => {
    await mkdir(join(storeDir, 'job-search/companies/demo-academy'), { recursive: true });
    await writeFile(join(storeDir, opportunityPath), '---\nrole: [read twice\n---\n');
    const expected = [{ path: opportunityPath, rule: 'front-matter-invalid', severity: 'error', message: expect.any(String) }];

    expect((await load(storeDir)).problems).toEqual(expected);
    expect((await load(storeDir)).problems).toEqual(expected);
  });
});

describe('rule ids', () => {
  test('every rule id has a failing case', () => {
    const covered = new Set([...refusedCreates, ...brokenNotes].map((c) => c.rule));

    expect(ruleIds.filter((id) => !covered.has(id))).toEqual([]);
  });
});
