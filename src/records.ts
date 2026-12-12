import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join, relative } from 'node:path';
import matter from '@11ty/gray-matter';
import { kindModules, type KindModule } from './schemas/index.ts';

/**
 * Every rule id a Problem can carry. Code outside this module (the CLI
 * output, the tests, a future git hook) matches on these exact strings,
 * so renaming one is a breaking change.
 */
export const ruleIds = [
  'kind-unknown',
  'name-invalid',
  'id-duplicate',
  'front-matter-invalid',
  'schema-missing',
  'field-invalid',
  'id-mismatch',
  'history-missing'
] as const;

export type RuleId = (typeof ruleIds)[number];

/**
 * One broken rule a check reports, or the reason a create is refused.
 * `path` is relative to the store root, and empty when there is no file.
 */
export interface Problem {
  path: string;
  rule: RuleId;
  severity: 'error' | 'warning';
  message: string;
}

export type CreateResult = (
  | { ok: true; path: string; id: string }
  | { ok: false; problems: Problem[] }
);

/** A valid name: kebab-case parts joined by dots, so it can never leave the store. */
const VALID_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

/** Create a new Record of `kind` in the store. Never overwrites a file. */
export async function createRecord(
  storeDir: string,
  kind: string,
  name: string,
  options: { today: string }
): Promise<CreateResult> {
  const kindModule = kindModules.find((k) => k.kind === kind);
  if (!kindModule) {
    const known = kindModules.map((k) => k.kind).join(', ');
    return { ok: false, problems: [problem('', 'kind-unknown', `${kind} is not a Record kind. Known kinds: ${known}.`)] };
  }

  if (!VALID_NAME.test(name)) {
    const message = `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`;
    return { ok: false, problems: [problem('', 'name-invalid', message)] };
  }

  const { folder, id } = await kindModule.place(name, storeDir);
  const fields = kindModule.initial({ name, today: options.today });
  const created = typeof fields.stage === 'string' ? `created at stage ${fields.stage}` : 'created';

  const body = kindModule.sections
    .map((section) => {
      const lines = section === 'History' ? `\n- ${options.today}: ${created}\n` : '';
      return `\n## ${section}\n${lines}`;
    })
    .join('');
  const text = matter.stringify(body, { schema: `${kind}/v1`, id, ...fields });

  const path = `${folder}/${id}.md`;
  await mkdir(join(storeDir, folder), { recursive: true });
  try {
    await writeFile(join(storeDir, path), text, { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    return { ok: false, problems: [problem(path, 'id-duplicate', `A Record with id ${id} already exists.`)] };
  }
  return { ok: true, path, id };
}

/** The folder whose files must all be Records. */
const RECORD_FOLDER = 'job-search';

/** One `.md` file read from the Record folder, before any rule runs. */
interface StoreFile {
  /** Relative to the store root. */
  path: string;
  data: Record<string, unknown>;
  content: string;
}

/**
 * Check Records in the store and return every Problem found.
 * Every Record is read once; with `paths` (relative to the store root),
 * only the Problems in those files are returned. Problems come in path order,
 * and in rule order within one file.
 */
export async function checkRecords(storeDir: string, paths?: string[]): Promise<Problem[]> {
  const { files, problems: unparsed } = await readStore(storeDir);
  const problems = [...unparsed, ...files.flatMap(checkFile)].toSorted((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0
  );
  return paths ? problems.filter((p) => paths.includes(p.path)) : problems;
}

/**
 * Read every `.md` file in the Record folder, outside its `views/`.
 * Lives here while the check is its only reader. It moves out in a later PR of #66 step 2:
 * the parse to the module that reads and writes a Record's text, the folder
 * walk to the store layout declaration. `StoreFile` moves with it.
 * A file whose front matter can't be parsed comes back as a Problem instead.
 */
async function readStore(storeDir: string): Promise<{ files: StoreFile[]; problems: Problem[] }> {
  let entries;
  try {
    entries = await readdir(join(storeDir, RECORD_FOLDER), { recursive: true, withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return { files: [], problems: [] };
  }

  const files: StoreFile[] = [];
  const problems: Problem[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = relative(storeDir, join(entry.parentPath, entry.name));
    if (path.startsWith(`${RECORD_FOLDER}/views/`)) continue;
    const text = await readFile(join(storeDir, path), 'utf8');
    try {
      const { data, content } = matter(text);
      files.push({ path, data, content });
    } catch (error) {
      const reason = (error as Error).message.split('\n')[0];
      problems.push(problem(path, 'front-matter-invalid', `The front matter is not valid YAML: ${reason}.`));
    }
  }
  return { files, problems };
}

/** Find the file's kind; then run every Record rule on it. */
function checkFile(file: StoreFile): Problem[] {
  if (!file.data.schema) {
    return [problem(file.path, 'schema-missing', 'This file has no schema: line, so its Record kind is unknown.')];
  }
  const kindModule = kindModules.find((k) => `${k.kind}/v1` === file.data.schema);
  if (!kindModule) {
    return [problem(file.path, 'kind-unknown', `schema: ${String(file.data.schema)} names no known Record kind.`)];
  }
  return recordRules.flatMap((rule) => rule(file, kindModule));
}

/** A rule that reads one Record alone, once its kind is known. */
type RecordRule = (file: StoreFile, kindModule: KindModule) => Problem[];

/**
 * Rules for Records of any kind; they run in this order.
 * A rule for one kind only, such as the Job opportunity's stage rules,
 * goes in that kind's Zod schema in `src/schemas/` instead.
 */
const recordRules: readonly RecordRule[] = [fieldsMatchSchema, idMatchesFileName, hasHistory];

function fieldsMatchSchema(file: StoreFile, kindModule: KindModule): Problem[] {
  const issues = kindModule.schema.safeParse(file.data).error?.issues ?? [];
  return issues.map((issue) => problem(file.path, 'field-invalid', `${issue.path.map(String).join('.')}: ${issue.message}`));
}

function idMatchesFileName(file: StoreFile): Problem[] {
  const fileId = basename(file.path, '.md');
  const { id } = file.data;
  if (typeof id !== 'string' || id === fileId) return [];
  return [problem(file.path, 'id-mismatch', `id: ${id} does not match the file name, ${fileId}.`)];
}

function hasHistory(file: StoreFile): Problem[] {
  if (/^## History$/m.test(file.content)) return [];
  return [problem(file.path, 'history-missing', 'This Record has no ## History section.')];
}

function problem(path: string, rule: RuleId, message: string): Problem {
  return { path, rule, severity: 'error', message };
}
