import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import type { Note } from './note.ts';
import type { Problem } from './problem.ts';
import { checkFile } from './rules.ts';

/** The folder whose files must all be Notes. */
const NOTE_FOLDER = 'job-search';

/**
 * Read every Note in the store and check it; never writes.
 * A file with an error Problem is not a Note, so it is left out of `notes`.
 * With `paths` (relative to the store root), only the Problems in those files
 * are returned, though every file is still read and checked: the pre-commit hook
 * passes the staged files (#109).
 * Notes and Problems come in path order, Problems in rule order within one file.
 */
export async function load(storeDir: string, options: { paths?: string[] } = {}): Promise<{ notes: Note[]; problems: Problem[] }> {
  const notes: Note[] = [];
  const problems: Problem[] = [];
  for (const { path, text } of await readStore(storeDir)) {
    const checked = checkFile(path, text);
    problems.push(...checked.problems);
    if (checked.note) notes.push(checked.note);
  }

  const { paths } = options;
  const named = paths ? problems.filter(({ path }) => paths.includes(path)) : problems;
  return { notes: byPath(notes), problems: byPath(named) };
}

/** Sorted by path; items with the same path keep their order. */
function byPath<T extends { path: string }>(items: T[]): T[] {
  return items.toSorted((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** Every `.md` file in the Note folder, outside its `views/`: its path, relative to the store root, and its text. */
async function readStore(storeDir: string): Promise<{ path: string; text: string }[]> {
  let entries;
  try {
    entries = await readdir(join(storeDir, NOTE_FOLDER), { recursive: true, withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return [];
  }

  const files: { path: string; text: string }[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = relative(storeDir, join(entry.parentPath, entry.name));
    if (path.startsWith(`${NOTE_FOLDER}/views/`)) continue;
    files.push({ path, text: await readFile(join(storeDir, path), 'utf8') });
  }
  return files;
}
