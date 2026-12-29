import { execFile } from 'node:child_process';
import { access, cp, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const repoDir = fileURLToPath(new URL('../..', import.meta.url));
const demoStoreDir = join(repoDir, 'demo-store');
const opportunityPath = 'job-search/companies/demo-academy/demo-academy.opportunity.md';

/** Run a CLI as `pnpm <script>` would, and return its exit code and output. */
async function run(script: 'new-note' | 'check-note', ...args: string[]) {
  try {
    const { stdout, stderr } = await promisify(execFile)('node', [`src/cli/${script}.ts`, ...args], { cwd: repoDir });
    return { code: 0, stdout, stderr };
  } catch (error) {
    const { code, stdout, stderr } = error as { code: number; stdout: string; stderr: string };
    return { code, stdout, stderr };
  }
}

/** The two lines `check:note` prints for an opportunity `new:note` has just made, its `role` and `source` still blank. */
const blankRoleAndSource = (path: string) =>
  new RegExp(`^${path}  field-invalid  warning  role: .*\\n${path}  field-invalid  warning  source: .*\\n$`);

let storeDir: string;

beforeEach(async () => {
  storeDir = await mkdtemp(join(tmpdir(), 'career-suitcase-test-store-'));
  await cp(demoStoreDir, storeDir, { recursive: true });
});

afterEach(async () => {
  await rm(storeDir, { recursive: true, force: true });
});

describe('check:note', () => {
  test('with no --store, checks the demo store and exits 0', async () => {
    const result = await run('check-note');
    expect(result).toMatchObject({ code: 0, stderr: '' });
  });

  test('with --store, reports schema-missing for a Note with no schema line and exits 1', async () => {
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), text.replace(/^schema: .*\n/m, ''));

    const result = await run('check-note', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stdout).toContain(opportunityPath);
    expect(result.stdout).toContain('schema-missing');
  });

  test('prints a warning with its severity, and exits 0 when no Problem is an error', async () => {
    const text = await readFile(join(storeDir, opportunityPath), 'utf8');
    await writeFile(join(storeDir, opportunityPath), `${text.trimEnd()}\n\n## Remarks\n`);

    const result = await run('check-note', '--store', storeDir);

    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`${opportunityPath}  section-order  warning  `);
  });

  test('--help prints usage and exits 0', async () => {
    const result = await run('check-note', '--help');

    expect(result).toMatchObject({ code: 0, stderr: '' });
    expect(result.stdout).toContain('check:note [<path>...] [--store <dir>]');
    expect(result.stdout).toContain('path-unknown');
  });

  describe('with paths', () => {
    /** Breaks the Demo opportunity and writes a second broken Note, so a test sees which of them was checked. */
    beforeEach(async () => {
      const text = await readFile(join(storeDir, opportunityPath), 'utf8');
      await writeFile(join(storeDir, opportunityPath), text.replace(/^schema: .*\n/m, ''));
      await writeFile(join(storeDir, 'job-search/companies/demo-academy/unnamed.opportunity.md'), 'No schema line.\n');
    });

    // `pnpm` runs the script from the package root, and puts the folder it was started in, in INIT_CWD.
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    /** The one line a check of the broken Demo opportunity prints, and nothing about the other broken Note. */
    const oneLine = new RegExp(`^${opportunityPath}  schema-missing  .*\\n$`);

    test('checks only the file named from the store\'s root, and exits 1', async () => {
      const result = await run('check-note', '--store', storeDir, opportunityPath);

      expect(result).toMatchObject({ code: 1, stderr: '' });
      expect(result.stdout).toMatch(oneLine);
    });

    test.each([
      {
        why: 'a ./ path, from the folder pnpm was started in',
        startedIn: 'job-search/companies',
        named: () => './demo-academy/demo-academy.opportunity.md'
      },
      {
        why: 'a ../ path, from the folder pnpm was started in',
        startedIn: 'job-search/companies',
        named: () => '../companies/demo-academy/demo-academy.opportunity.md'
      },
      { why: 'an absolute path', startedIn: '', named: () => join(storeDir, opportunityPath) },
      {
        why: 'a relative path with no INIT_CWD, from the current folder',
        startedIn: undefined,
        named: () => relative(repoDir, join(storeDir, opportunityPath))
      }
    ])('checks the file named by $why', async ({ startedIn, named }) => {
      vi.stubEnv('INIT_CWD', startedIn === undefined ? undefined : join(storeDir, startedIn));

      const result = await run('check-note', '--store', storeDir, named());

      expect(result).toMatchObject({ code: 1, stderr: '' });
      expect(result.stdout).toMatch(oneLine);
    });

    test('reads a relative --store from the folder pnpm was started in, as it reads a ./ path', async () => {
      vi.stubEnv('INIT_CWD', join(storeDir, 'job-search'));

      const result = await run('check-note', '--store', '..', './companies/demo-academy/demo-academy.opportunity.md');

      expect(result).toMatchObject({ code: 1, stderr: '' });
      expect(result.stdout).toMatch(oneLine);
    });

    test.each([
      { why: 'the store through a symlink, the file by its real path', store: 'link', file: 'real' },
      { why: 'the store by its real path, the file through a symlink', store: 'real', file: 'link' }
    ] as const)('matches an absolute path to $why', async ({ store, file }) => {
      // A second way into the store, as macOS's /var is to /private/var.
      const link = join(storeDir, 'link-to-store');
      await symlink(storeDir, link);
      const ways = { link, real: await realpath(storeDir) };

      const checked = await run('check-note', '--store', ways[store], join(ways[file], opportunityPath));
      const typo = await run('check-note', '--store', ways[store], join(ways[file], 'job-search/no-such.md'));

      expect(checked.stdout).toMatch(oneLine);
      expect(typo.stdout).toMatch(/^job-search\/no-such\.md {2}path-unknown {2}.*\n$/);
    });

    test('reports path-unknown for a path with no ./ that starts above the store, as tab completion gives', async () => {
      vi.stubEnv('INIT_CWD', repoDir);
      const named = `demo-store/${opportunityPath}`;

      const result = await run('check-note', named);

      expect(result.code).toBe(1);
      expect(result.stdout).toContain(`${named}  path-unknown  `);
    });
  });
});

describe('new:note', () => {
  test('creates a Company, then its Job opportunity, in --store, prints each path, exits 0, and the store still passes', async () => {
    const folder = 'job-search/companies/demo-academy-2';

    const company = await run('new-note', 'company', 'demo-academy-2', '--store', storeDir);
    const opportunity = await run('new-note', 'job-opportunity', 'demo-academy-2', '--store', storeDir);

    expect(company).toMatchObject({ code: 0, stderr: '' });
    expect(company.stdout).toContain(`${folder}/demo-academy-2.company.md`);
    expect(opportunity).toMatchObject({ code: 0, stderr: '' });
    expect(opportunity.stdout).toContain(`${folder}/demo-academy-2.opportunity.md`);
    const checked = await run('check-note', '--store', storeDir);
    expect(checked.code).toBe(0);
    expect(checked.stdout).toMatch(blankRoleAndSource(`${folder}/demo-academy-2.opportunity.md`));
  });

  test('takes a word for a later opportunity, naming and linking it in its Company\'s folder', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.data-engineer.opportunity.md';

    const result = await run('new-note', 'job-opportunity', 'demo-academy', 'data-engineer', '--store', storeDir);

    expect(result).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    expect(await readFile(join(storeDir, path), 'utf8')).toContain('company: "[[demo-academy.company]]"');
    const checked = await run('check-note', '--store', storeDir);
    expect(checked.code).toBe(0);
    expect(checked.stdout).toMatch(blankRoleAndSource(path));
  });

  test('creates a tailored Career answer named for the question given after the opportunity\'s prefix, and the store still passes', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.answer.why-us.md';

    const result = await run('new-note', 'career-answer', 'demo-academy', 'why-us', '--store', storeDir);

    expect(result).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    expect(await run('check-note', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test('creates a repost of a Job posting, its opportunity named by prefix, and the store still passes', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.posting.2.md';

    const result = await run('new-note', 'job-posting', 'demo-academy', '--store', storeDir);

    expect(result).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    expect(await run('check-note', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test('creates an Interview round from its opportunity\'s prefix and a category, numbered after the demo\'s, and the store still passes', async () => {
    const path = 'job-search/companies/demo-academy/demo-academy.round.2.interview.md';

    const result = await run('new-note', 'interview-round', 'demo-academy', 'interview', '--store', storeDir);

    expect(result).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    expect(await run('check-note', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test('creates a Contact in contacts/, and a second of that name with a word, and the store still passes', async () => {
    const first = await run('new-note', 'contact', 'sam-example', '--store', storeDir);
    const second = await run('new-note', 'contact', 'sam-example', 'acme', '--store', storeDir);

    expect(first).toMatchObject({ code: 0, stderr: '', stdout: 'job-search/contacts/sam-example.contact.md\n' });
    expect(second).toMatchObject({ code: 0, stderr: '', stdout: 'job-search/contacts/sam-example.acme.contact.md\n' });
    expect(await run('check-note', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test('creates the Fit criteria from no name, refuses a second, and the store still passes', async () => {
    const path = 'job-search/fit-criteria.md';
    await rm(join(storeDir, path));

    const first = await run('new-note', 'fit-criteria', '--store', storeDir);
    const second = await run('new-note', 'fit-criteria', '--store', storeDir);

    expect(first).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    expect(second.code).toBe(1);
    expect(second.stderr).toMatch(new RegExp(`^${path}  id-duplicate  `));
    expect(await run('check-note', '--store', storeDir)).toMatchObject({ code: 0, stdout: '' });
  });

  test('refuses a name for the Fit criteria, rather than ignoring it, and writes nothing', async () => {
    const path = join(storeDir, 'job-search/fit-criteria.md');
    await rm(path);

    const result = await run('new-note', 'fit-criteria', 'demo-academy', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stderr).toMatch(/^name-invalid {2}/);
    await expect(access(path)).rejects.toThrow();
  });

  test('refuses an argument after the word, so two words never pass as one, and writes nothing', async () => {
    const result = await run('new-note', 'job-opportunity', 'demo-academy', 'data', 'engineer', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stderr.trim().split('\n')).toEqual([expect.stringContaining('--help')]);
    await expect(access(join(storeDir, 'job-search/companies/demo-academy/demo-academy.data.opportunity.md'))).rejects.toThrow();
  });

  test.each([
    { why: 'an unknown kind', kind: 'no-such-kind', rule: 'kind-unknown' },
    { why: 'an id that already exists', kind: 'job-opportunity', rule: 'id-duplicate' }
  ])('refuses $why, prints $rule, exits 1, and leaves the existing file unchanged', async ({ kind, rule }) => {
    const path = join(storeDir, opportunityPath);
    const before = await readFile(path, 'utf8');

    const result = await run('new-note', kind, 'demo-academy', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain(rule);
    expect(await readFile(path, 'utf8')).toBe(before);
  });

  test('--help prints usage, lists the kinds, and exits 0', async () => {
    const result = await run('new-note', '--help');

    expect(result).toMatchObject({ code: 0, stderr: '' });
    expect(result.stdout).toContain('new:note <kind> <name> [word]');
    expect(result.stdout).toContain('job-opportunity');
    expect(result.stdout).toContain('job-posting');
    expect(result.stdout).toContain('company');
    expect(result.stdout).toContain('  career-answer\n');
    // A tailored Career answer's third argument is the question it answers.
    expect(result.stdout).toContain('new:note career-answer <prefix> <question> [--store <dir>]');
    // How a part is named: by its opportunity's prefix.
    expect(result.stdout).toContain('demo-academy.data-engineer');
    // What <name> is differs for a Contact, so the help says both.
    expect(result.stdout).toContain('  contact\n');
    expect(result.stdout).toContain('<first>-<last>');
    // What a round's name ends in, and the words it takes.
    expect(result.stdout).toContain('  interview-round\n');
    expect(result.stdout).toContain('new:note interview-round <name> <category>');
    expect(result.stdout).toContain('screening, interview, assessment');
    // The one kind with no <name>.
    expect(result.stdout).toContain('new:note fit-criteria [--store <dir>]');
    expect(result.stdout).toContain('  fit-criteria');
  });

  test('reads a relative --store from the folder pnpm was started in, so it writes there', async () => {
    const path = 'job-search/companies/b-co/b-co.company.md';
    vi.stubEnv('INIT_CWD', storeDir);

    const result = await run('new-note', 'company', 'b-co', '--store', '.');
    vi.unstubAllEnvs();

    expect(result).toMatchObject({ code: 0, stderr: '', stdout: `${path}\n` });
    await expect(access(join(storeDir, path))).resolves.toBeUndefined();
  });

  test('a refusal with no file starts its line with the rule', async () => {
    const result = await run('new-note', 'no-such-kind', 'demo-academy', '--store', storeDir);

    expect(result.code).toBe(1);
    expect(result.stderr).toMatch(/^kind-unknown {2}/);
  });
});

describe('both CLIs', () => {
  test.each(['new-note', 'check-note'] as const)(
    '%s: an unknown flag prints one line pointing to --help, and exits 1',
    async (script) => {
      const result = await run(script, '--stoer', storeDir);

      expect(result.code).toBe(1);
      expect(result.stderr.trim().split('\n')).toEqual([expect.stringContaining('--help')]);
    }
  );
});
