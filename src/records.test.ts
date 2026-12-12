import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from '@11ty/gray-matter';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { checkRecords, createRecord, ruleIds, type RuleId } from './records.ts';

const today = '2026-12-10';
const demoStoreDir = fileURLToPath(new URL('../demo-store', import.meta.url));
const opportunityPath = 'job-search/companies/demo-academy/demo-academy.opportunity.md';

/** Every path in a folder, with each file's text, to show a call wrote nothing. */
async function storeContents(dir: string) {
  const paths = (await readdir(dir, { recursive: true })).sort();
  return Promise.all(paths.map(async (p) => [p, await readFile(join(dir, p), 'utf8').catch(() => null)]));
}

/** Each row asks createRecord for one thing it must refuse. */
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

/** Each row breaks the demo opportunity in one way, replacing `from` with `to`. */
const brokenRecords: { rule: RuleId; why: string; from: string; to: string }[] = [
  {
    rule: 'front-matter-invalid',
    why: 'front matter that is not valid YAML (a list left unclosed)',
    from: 'role: Senior Software Engineer',
    to: 'role: [unclosed'
  },
  { rule: 'schema-missing', why: 'a Record with no schema line', from: 'schema: job-opportunity/v1\n', to: '' },
  { rule: 'kind-unknown', why: 'a schema that names no known kind', from: 'schema: job-opportunity/v1', to: 'schema: nope/v1' },
  { rule: 'field-invalid', why: 'a field of the wrong type', from: 'role: Senior Software Engineer', to: 'role: 42' },
  { rule: 'id-mismatch', why: 'an id that differs from the file name', from: 'id: demo-academy.opportunity', to: 'id: demo-academy.other' },
  {
    rule: 'history-missing',
    why: 'a Record with no History section',
    from: '## History\n\n- 2026-12-10: created at stage drafting\n',
    to: ''
  }
];

let storeDir: string;

beforeEach(async () => {
  storeDir = await mkdtemp(join(tmpdir(), 'career-suitcase-test-store-'));
});

afterEach(async () => {
  await rm(storeDir, { recursive: true, force: true });
});

describe('createRecord', () => {
  test('creates a Job opportunity that passes the check', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';

    const result = await createRecord(storeDir, 'job-opportunity', 'demo-academy', { today });

    expect(result).toEqual({ ok: true, path, id: 'demo-academy.opportunity' });
    expect(await readFile(join(storeDir, path), 'utf8')).toBe(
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
        '## History',
        '',
        '- 2026-12-10: created at stage drafting',
        ''
      ].join('\n')
    );
    expect(await checkRecords(storeDir)).toEqual([]);
  });

  test.each(refusedCreates)(
    'refuses $why with $rule, and leaves the store unchanged',
    async ({ rule, kind, name, demoStore, path }) => {
      if (demoStore) await cp(demoStoreDir, storeDir, { recursive: true });
      const before = await storeContents(storeDir);

      const result = await createRecord(storeDir, kind, name, { today });

      expect(result).toEqual({
        ok: false,
        problems: [{ path, rule, severity: 'error', message: expect.any(String) }]
      });
      expect(await storeContents(storeDir)).toEqual(before);
    }
  );
});

describe('checkRecords', () => {
  test('the demo store passes with no Problems', async () => {
    expect(await checkRecords(demoStoreDir)).toEqual([]);
  });

  test('a store with no job-search folder has no Problems', async () => {
    expect(await checkRecords(storeDir)).toEqual([]);
  });

  test('reads a dotted id as a string', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    const { data } = matter(await readFile(join(demoStoreDir, path), 'utf8'));

    expect(data.id).toBe('demo-academy.opportunity');
  });

  test.each(brokenRecords)('reports $rule for $why', async ({ rule, from, to }) => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    expect(text).toContain(from);
    await writeFile(join(storeDir, opportunityPath), text.replace(from, to));

    expect(await checkRecords(storeDir)).toEqual([
      { path: opportunityPath, rule, severity: 'error', message: expect.any(String) }
    ]);
  });

  test('ignores Plain folders, views and non-Markdown files', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'notes'));
    await writeFile(join(storeDir, 'notes/scratch.md'), 'A plain note with no schema line.\n');
    await mkdir(join(storeDir, 'job-search/views'));
    await writeFile(join(storeDir, 'job-search/views/board.md'), 'A view with no schema line.\n');
    await writeFile(join(storeDir, 'job-search/companies/demo-academy/demo-academy.posting.pdf'), 'not Markdown');

    expect(await checkRecords(storeDir)).toEqual([]);
  });

  test('checks a company folder named views; only job-search/views is skipped', async () => {
    const path = 'job-search/companies/views/views.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/views'));
    await writeFile(join(storeDir, path), 'No schema line.\n');

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'schema-missing', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('with paths, checks only the named files', async () => {
    await cp(demoStoreDir, storeDir, { recursive: true });
    await mkdir(join(storeDir, 'job-search/companies/other-co'));
    await writeFile(join(storeDir, 'job-search/companies/other-co/other-co.opportunity.md'), 'No schema line.\n');

    const paths = ['job-search/companies/demo-academy/demo-academy.opportunity.md'];
    expect(await checkRecords(storeDir, paths)).toEqual([]);
  });
});

describe('rule ids', () => {
  test('every rule id has a failing case', () => {
    const covered = new Set([...refusedCreates, ...brokenRecords].map((c) => c.rule));

    expect(ruleIds.filter((id) => !covered.has(id))).toEqual([]);
  });
});
