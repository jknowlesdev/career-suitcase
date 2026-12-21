import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { load, save, type RuleId } from './index.ts';
// The rule-id coverage test needs the full list, which callers of the module don't.
import { ruleIds } from './problem.ts';

// Counts the Markdown parses, so a test can show each file is parsed once; the real parser still runs.
vi.mock('mdast-util-from-markdown', { spy: true });

const today = '2026-12-10';
const demoStoreDir = fileURLToPath(new URL('../../demo-store', import.meta.url));
const opportunityPath = 'job-search/companies/demo-academy/demo-academy.opportunity.md';

/** Every path in a folder, with each file's text, to show a call wrote nothing. */
async function storeContents(dir: string) {
  const paths = (await readdir(dir, { recursive: true })).sort();
  return Promise.all(paths.map(async (path) => {
    return [path, await readFile(join(dir, path), 'utf8').catch(() => null)];
  }));
}

/** Each row asks `save` to create one thing it must refuse. */
const refusedCreates: { rule: RuleId; why: string; kind: string; name: string; path: string }[] = [
  { rule: 'kind-unknown', why: 'an unknown kind', kind: 'nope', name: 'demo-academy', path: '' },
  {
    rule: 'name-invalid',
    why: 'a name that is not kebab-case parts joined by dots',
    kind: 'job-opportunity',
    name: '../x',
    path: ''
  },
  {
    rule: 'id-duplicate',
    why: 'an id that already exists',
    kind: 'job-opportunity',
    name: 'demo-academy',
    path: opportunityPath
  }
];

/** Every line between the demo opportunity's `---` fences. */
const demoFields = [
  'schema: job-opportunity/v1',
  'id: demo-academy.opportunity',
  'company: demo-academy',
  'role: Senior Software Engineer',
  'status: open',
  'stage: drafting'
].join('\n');

/** Each row breaks the demo opportunity in one way, replacing `from` with `to`. A row with no severity expects an error. */
const brokenNotes: { rule: RuleId; why: string; from: string; to: string; severity?: 'warning' }[] = [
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
    async ({ rule, kind, name, path }) => {
      await cp(demoStoreDir, storeDir, { recursive: true });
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

  test('with dryRun, returns the Notes it would write and writes nothing', async () => {
    const result = await save(storeDir, [{ create: 'job-opportunity', name: 'demo-academy' }], { today, dryRun: true });

    expect(result).toMatchObject({ ok: true, notes: [{ path: opportunityPath, id: 'demo-academy.opportunity', text: expect.any(String) }] });
    expect(await storeContents(storeDir)).toEqual([]);
  });

  test('with dryRun, reports the Problems that refuse a change, and writes nothing', async () => {
    const result = await save(storeDir, [{ create: 'nope', name: 'a-co' }], { today, dryRun: true });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: '', rule: 'kind-unknown', severity: 'error', message: expect.any(String) }]
    });
    expect(await storeContents(storeDir)).toEqual([]);
  });

  test('with no changes, returns no Notes and writes nothing', async () => {
    expect(await save(storeDir, [], { today })).toEqual({ ok: true, notes: [] });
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

  test('with paths, reports only the named files\' Problems, and still returns every Note', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    // Named: a file with only a warning, so it is still a Note.
    await writeFile(join(storeDir, opportunityPath), text.replace('- 2026-12-10: drafting: created', '- 2026-12-10: drafting: created\n\n## Remarks'));
    // Not named: a Note with no Problems, and a file with an error.
    const otherNotePath = 'job-search/companies/b-co/b-co.opportunity.md';
    await mkdir(join(storeDir, 'job-search/companies/b-co'));
    await writeFile(join(storeDir, otherNotePath), text.replace('demo-academy.opportunity', 'b-co.opportunity'));
    await mkdir(join(storeDir, 'job-search/companies/other-co'));
    await writeFile(join(storeDir, 'job-search/companies/other-co/other-co.opportunity.md'), '---\nrole: [unclosed\n---\n');

    const { notes, problems } = await load(storeDir, { paths: [opportunityPath] });

    expect(problems).toEqual([{ path: opportunityPath, rule: 'section-order', severity: 'warning', message: expect.any(String) }]);
    expect(notes.map(({ path }) => path)).toEqual([otherNotePath, opportunityPath]);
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
