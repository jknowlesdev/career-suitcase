import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import matter from '@11ty/gray-matter';
import { kinds } from './schemas/index.ts';

/** One broken rule in one file. `path` is relative to the store root. */
export interface Problem {
  path: string;
  rule: string;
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
  const kindModule = kinds.find((k) => k.kind === kind);
  if (!kindModule) {
    const known = kinds.map((k) => k.kind).join(', ');
    return {
      ok: false,
      problems: [
        { path: '', rule: 'kind-unknown', severity: 'error', message: `${kind} is not a Record kind. Known kinds: ${known}.` }
      ]
    };
  }

  if (!VALID_NAME.test(name)) {
    return {
      ok: false,
      problems: [
        {
          path: '',
          rule: 'name-invalid',
          severity: 'error',
          message: `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`
        }
      ]
    };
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
    return {
      ok: false,
      problems: [{ path, rule: 'id-duplicate', severity: 'error', message: `A Record with id ${id} already exists.` }]
    };
  }
  return { ok: true, path, id };
}

/** The folder whose files must all be Records. */
const RECORD_FOLDER = 'job-search';

/**
 * Check Records in the store and return every Problem found.
 * With `paths` (relative to the store root), check only those files.
 */
export async function checkRecords(storeDir: string, paths?: string[]): Promise<Problem[]> {
  const problems: Problem[] = [];
  let entries;
  try {
    entries = await readdir(join(storeDir, RECORD_FOLDER), { recursive: true, withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return problems;
  }

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = relative(storeDir, join(entry.parentPath, entry.name));
    if (path.startsWith(`${RECORD_FOLDER}/views/`)) continue;
    if (paths && !paths.includes(path)) continue;
    const { data, content } = matter(await readFile(join(storeDir, path), 'utf8'));

    if (!data.schema) {
      problems.push({
        path,
        rule: 'schema-missing',
        severity: 'error',
        message: 'This file has no schema: line, so its Record kind is unknown.'
      });
      continue;
    }

    const kindModule = kinds.find((k) => `${k.kind}/v1` === data.schema);
    if (!kindModule) {
      problems.push({
        path,
        rule: 'kind-unknown',
        severity: 'error',
        message: `schema: ${data.schema} names no known Record kind.`
      });
      continue;
    }

    const parsed = kindModule.schema.safeParse(data);
    for (const issue of parsed.error?.issues ?? []) {
      problems.push({
        path,
        rule: 'field-invalid',
        severity: 'error',
        message: `${issue.path.map(String).join('.')}: ${issue.message}`
      });
    }

    const fileId = entry.name.replace(/\.md$/, '');
    if (typeof data.id === 'string' && data.id !== fileId) {
      problems.push({
        path,
        rule: 'id-mismatch',
        severity: 'error',
        message: `id: ${data.id} does not match the file name, ${fileId}.`
      });
    }

    if (!/^## History$/m.test(content)) {
      problems.push({
        path,
        rule: 'history-missing',
        severity: 'error',
        message: 'This Record has no ## History section.'
      });
    }
  }

  return problems;
}
