import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from '@11ty/gray-matter';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { checkRecords, createRecord } from './records.ts';

const today = '2026-12-10';
const demoStoreDir = fileURLToPath(new URL('../demo-store', import.meta.url));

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

  test('refuses to create a Record of an unknown kind, and writes nothing', async () => {
    const result = await createRecord(storeDir, 'nope', 'demo-academy', { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: '', rule: 'kind-unknown', severity: 'error', message: expect.any(String) }]
    });
    expect(await readdir(storeDir)).toEqual([]);
  });

  test('refuses to create a Record whose id already exists, and leaves the file unchanged', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const before = await readFile(join(storeDir, path), 'utf8');

    const result = await createRecord(storeDir, 'job-opportunity', 'demo-academy', { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path, rule: 'id-duplicate', severity: 'error', message: expect.any(String) }]
    });
    expect(await readFile(join(storeDir, path), 'utf8')).toBe(before);
  });

  test('refuses a name that is not kebab-case parts joined by dots, and writes nothing', async () => {
    const result = await createRecord(storeDir, 'job-opportunity', '../x', { today });

    expect(result).toEqual({
      ok: false,
      problems: [{ path: '', rule: 'name-invalid', severity: 'error', message: expect.any(String) }]
    });
    expect(await readdir(storeDir)).toEqual([]);
  });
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

  test('reports schema-missing for a Record with no schema line', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace('schema: job-opportunity/v1\n', ''));

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'schema-missing', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('reports kind-unknown for an existing Record whose schema names no known kind', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace('schema: job-opportunity/v1', 'schema: nope/v1'));

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'kind-unknown', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('reports field-invalid for a field of the wrong type', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace('role: Senior Software Engineer', 'role: 42'));

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'field-invalid', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('reports id-mismatch when id differs from the file name', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace('id: demo-academy.opportunity', 'id: demo-academy.other'));

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'id-mismatch', severity: 'error', message: expect.any(String) }
    ]);
  });

  test('reports history-missing for a Record with no History section', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    await cp(demoStoreDir, storeDir, { recursive: true });
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace('## History\n\n- 2026-12-10: created at stage drafting\n', ''));

    expect(await checkRecords(storeDir)).toEqual([
      { path, rule: 'history-missing', severity: 'error', message: expect.any(String) }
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
