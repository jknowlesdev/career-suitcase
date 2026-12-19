import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { checkNotes, createNote, ruleIds, type RuleId } from './index.ts';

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

/** Each row asks createNote for one thing it must refuse. */
const refusedCreates: { rule: RuleId; why: string; kind: string; name: string; demoStore: boolean; path: string }[] = [
  { rule: 'kind-unknown', why: 'an unknown kind', kind: 'nope', name: 'demo-academy', demoStore: false, path: '' },
  {
    rule: 'name-invalid',
    why: 'a name that is not kebab-case parts joined by dots',
    kind: 'job-opportunity',
    name: '../x',
    demoStore: false,
    path: ''
  },
  {
    rule: 'id-duplicate',
    why: 'an id that already exists',
    kind: 'job-opportunity',
    name: 'demo-academy',
    demoStore: true,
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

describe('createNote', () => {
  test('creates a Job opportunity that passes the check', async () => {
    const result = await createNote(storeDir, 'job-opportunity', 'demo-academy', { today });

    expect(result).toEqual({ ok: true, path: opportunityPath, id: 'demo-academy.opportunity' });
    expect(await readFile(join(storeDir, opportunityPath), 'utf8')).toBe(
      [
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
      ].join('\n')
    );
    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test.each(refusedCreates)(
    'refuses $why with $rule, and leaves the store unchanged',
    async ({ rule, kind, name, demoStore, path }) => {
      if (demoStore) await cp(demoStoreDir, storeDir, { recursive: true });
      const before = await storeContents(storeDir);

      const result = await createNote(storeDir, kind, name, { today });

      expect(result).toEqual({
        ok: false,
        problems: [{ path, rule, severity: 'error', message: expect.any(String) }]
      });
      expect(await storeContents(storeDir)).toEqual(before);
    }
  );
});

describe('checkNotes', () => {
  test('the demo store passes with no Problems', async () => {
    expect(await checkNotes(demoStoreDir)).toEqual([]);
  });

  test('a store with no job-search folder has no Problems', async () => {
    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test('reads a dotted id as a string', async () => {
    const result = await createNote(storeDir, 'job-opportunity', 'demo-academy.2', { today });

    expect(result).toMatchObject({ ok: true, id: 'demo-academy.2.opportunity' });
    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test.each(brokenNotes)('reports $rule for $why', async ({ rule, from, to, severity = 'error' }) => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    expect(text).toContain(from);
    await writeFile(join(storeDir, opportunityPath), text.replace(from, to));

    expect(await checkNotes(storeDir)).toEqual([
      { path: opportunityPath, rule, severity, message: expect.any(String) }
    ]);
  });

  test.each([
    { why: 'a ### heading inside a section', to: '## Remarks\n\n### Old summary\n\n## History' },
    { why: 'a ## inside a code fence', to: '## Messages\n\n```\n## Not a section\n```\n\n## History' },
    { why: 'a line underlined with --- inside Messages', to: '## Messages\n\nThanks,\nDana\n---\n\n## History' },
    { why: 'two History lines on the same date', to: '## History\n\n- 2026-12-10: contact: recruiter emailed' }
  ])('accepts $why', async ({ to }) => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), text.replace('## History', to));

    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test('accepts a byte order mark before the front matter', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), `\uFEFF${text}`);

    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test('reports Problems in path order, whichever rule found them', async () => {
    const first = 'job-search/companies/a-co/a-co.opportunity.md';
    const second = 'job-search/companies/b-co/b-co.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/a-co'));
    await mkdir(join(storeDir, 'job-search/companies/b-co'));
    await writeFile(join(storeDir, first), 'No schema line.\n');
    await writeFile(join(storeDir, second), '---\nrole: [unclosed\n---\n');

    expect((await checkNotes(storeDir)).map(({ path, rule }) => [path, rule])).toEqual([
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

    expect(await checkNotes(storeDir)).toEqual([]);
  });

  test('checks a company folder named views; only job-search/views is skipped', async () => {
    const path = 'job-search/companies/views/views.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/views'));
    await writeFile(join(storeDir, path), 'No schema line.\n');

    expect(await checkNotes(storeDir)).toEqual([
      { path, rule: 'schema-missing', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('with paths, reports only the named files, though it reads every Note', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/other-co'));
    await writeFile(join(storeDir, 'job-search/companies/other-co/other-co.opportunity.md'), '---\nrole: [unclosed\n---\n');

    expect(await checkNotes(storeDir, [opportunityPath])).toEqual([]);
  });

  test('reports invalid front matter on every read, not only the first', async () => {
    await mkdir(join(storeDir, 'job-search/companies/demo-academy'), { recursive: true });
    await writeFile(join(storeDir, opportunityPath), '---\nrole: [read twice\n---\n');
    const expected = [{ path: opportunityPath, rule: 'front-matter-invalid', severity: 'error', message: expect.any(String) }];

    expect(await checkNotes(storeDir)).toEqual(expected);
    expect(await checkNotes(storeDir)).toEqual(expected);
  });
});

describe('rule ids', () => {
  test('every rule id has a failing case', () => {
    const covered = new Set([...refusedCreates, ...brokenNotes].map((c) => c.rule));

    expect(ruleIds.filter((id) => !covered.has(id))).toEqual([]);
  });
});
