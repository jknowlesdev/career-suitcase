import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

const repoDir = fileURLToPath(new URL('../..', import.meta.url));
const demoStoreDir = join(repoDir, 'demo-store');

/** Run a CLI as `pnpm <script>` would, and return its exit code and output. */
async function run(script: 'new-record' | 'check-record', ...args: string[]) {
  try {
    const { stdout, stderr } = await promisify(execFile)('node', [`src/cli/${script}.ts`, ...args], { cwd: repoDir });
    return { code: 0, stdout, stderr };
  } catch (error) {
    const { code, stdout, stderr } = error as { code: number; stdout: string; stderr: string };
    return { code, stdout, stderr };
  }
}

let storeDir: string;

beforeEach(async () => {
  storeDir = await mkdtemp(join(tmpdir(), 'career-suitcase-test-store-'));
  await cp(demoStoreDir, storeDir, { recursive: true });
});

afterEach(async () => {
  await rm(storeDir, { recursive: true, force: true });
});

describe('check:record', () => {
  test('with no --store, checks the demo store and exits 0', async () => {
    const result = await run('check-record');
    expect(result).toMatchObject({ code: 0, stderr: '' });
  });

  test('with --store, reports schema-missing for a Record with no schema line and exits 1', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
    const text = await readFile(join(storeDir, path), 'utf8');
    await writeFile(join(storeDir, path), text.replace(/^schema: .*\n/m, ''));

    const result = await run('check-record', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stdout).toContain(path);
    expect(result.stdout).toContain('schema-missing');
  });

  test('--help prints usage and exits 0', async () => {
    const result = await run('check-record', '--help');

    expect(result).toMatchObject({ code: 0, stderr: '' });
    expect(result.stdout).toContain('check:record [--store <dir>]');
  });
});

describe('new:record', () => {
  test('creates a Record in --store, prints its path, exits 0, and the store still passes', async () => {
    const path = 'job-search/companies/demo-academy-2/demo-academy-2.opportunity.md';

    const result = await run('new-record', 'job-opportunity', 'demo-academy-2', '--store', storeDir);

    expect(result).toMatchObject({ code: 0, stderr: '' });
    expect(result.stdout).toContain(path);
    expect(await run('check-record', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test.each([
    { why: 'an unknown kind', kind: 'no-such-kind', rule: 'kind-unknown' },
    { why: 'an id that already exists', kind: 'job-opportunity', rule: 'id-duplicate' }
  ])('refuses $why, prints $rule, exits 1, and leaves the existing file unchanged', async ({ kind, rule }) => {
    const path = join(storeDir, 'job-search/companies/demo-academy/demo-academy.opportunity.md');
    const before = await readFile(path, 'utf8');

    const result = await run('new-record', kind, 'demo-academy', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stdout + result.stderr).toContain(rule);
    expect(await readFile(path, 'utf8')).toBe(before);
  });

  test('--help prints usage, lists the kinds, and exits 0', async () => {
    const result = await run('new-record', '--help');

    expect(result).toMatchObject({ code: 0, stderr: '' });
    expect(result.stdout).toContain('new:record <kind> <name>');
    expect(result.stdout).toContain('job-opportunity');
  });

  test('a refusal with no file starts its line with the rule', async () => {
    const result = await run('new-record', 'no-such-kind', 'demo-academy', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stderr).toMatch(/^kind-unknown {2}/);
  });
});

describe('both CLIs', () => {
  test.each(['new-record', 'check-record'] as const)(
    '%s: an unknown flag prints one line pointing to --help, and exits 1',
    async (script) => {
      const result = await run(script, '--stoer', storeDir);

      expect(result.code).toBe(1);
      expect(result.stderr.trim().split('\n')).toEqual([expect.stringContaining('--help')]);
    }
  );
});
