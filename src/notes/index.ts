// Holds createNote, checkNotes and the store read for now: #66 step 2, PR 2 (load and save) moves them into load.ts and save.ts, leaving only exports here (CODING_STANDARDS.md, "An entry file only exports").
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import matter from '@11ty/gray-matter';
import { historyLine } from './body.ts';
import { isKindId, kindIds, noteKinds } from './kinds/note-kinds.ts';
import { schemaOf } from './note-kind.ts';
import { problem, type Problem } from './problem.ts';
import { checkFile } from './rules.ts';
import type { StoreFile } from './store-file.ts';

export { kindIds } from './kinds/note-kinds.ts';
export { ruleIds, type Problem, type RuleId } from './problem.ts';

export type CreateResult = (
  | { ok: true; path: string; id: string }
  | { ok: false; problems: Problem[] }
);

/** A valid name: kebab-case parts joined by dots, so it can never leave the store. */
const VALID_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

/** Create a new Note of the kind `kindId` names in the store. Never overwrites a file. */
export async function createNote(
  storeDir: string,
  kindId: string,
  name: string,
  options: { today: string }
): Promise<CreateResult> {
  if (!isKindId(kindId)) {
    const known = kindIds.join(', ');
    return { ok: false, problems: [problem('', 'kind-unknown', `${kindId} is not a Note kind. Known kinds: ${known}.`)] };
  }
  const noteKind = noteKinds[kindId];

  if (!VALID_NAME.test(name)) {
    const message = `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`;
    return { ok: false, problems: [problem('', 'name-invalid', message)] };
  }

  const { folder, id } = await noteKind.place(name, storeDir);
  const fields = noteKind.initial({ name, today: options.today });
  const tag = noteKind.initialHistoryTag ? `${noteKind.initialHistoryTag}: ` : '';

  const body = noteKind.sections
    .map((section) => {
      const lines = section.name === 'History' ? `\n${historyLine(options.today, `${tag}created`)}\n` : '';
      return `\n## ${section.name}\n${lines}`;
    })
    .join('');
  const text = matter.stringify(body, { schema: schemaOf(kindId), id, ...fields });

  const path = `${folder}/${id}.md`;
  await mkdir(join(storeDir, folder), { recursive: true });
  try {
    await writeFile(join(storeDir, path), text, { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    return { ok: false, problems: [problem(path, 'id-duplicate', `A Note with id ${id} already exists.`)] };
  }
  return { ok: true, path, id };
}

/** The folder whose files must all be Notes. */
const NOTE_FOLDER = 'job-search';

/**
 * Check Notes in the store and return every Problem found.
 * Every Note is read once; with `paths` (relative to the store root),
 * only the Problems in those files are returned. Problems come in path order,
 * and in rule order within one file.
 */
export async function checkNotes(storeDir: string, paths?: string[]): Promise<Problem[]> {
  const { files, problems: unparsed } = await readStore(storeDir);
  const problems = [...unparsed, ...files.flatMap(checkFile)].toSorted((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0
  );
  return paths ? problems.filter(({ path }) => paths.includes(path)) : problems;
}

/**
 * Read every `.md` file in the Note folder, outside its `views/`.
 * Lives here while the check is its only reader. It moves out in a later PR of #66 step 2:
 * the parse to the module that reads and writes a Note's text, the folder
 * walk to the store layout declaration. `StoreFile` moves with it.
 * A file whose front matter can't be parsed comes back as a Problem instead.
 */
async function readStore(storeDir: string): Promise<{ files: StoreFile[]; problems: Problem[] }> {
  let entries;
  try {
    entries = await readdir(join(storeDir, NOTE_FOLDER), { recursive: true, withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return { files: [], problems: [] };
  }

  const files: StoreFile[] = [];
  const problems: Problem[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = relative(storeDir, join(entry.parentPath, entry.name));
    if (path.startsWith(`${NOTE_FOLDER}/views/`)) continue;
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
