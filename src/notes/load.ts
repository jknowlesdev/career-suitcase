import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import type { Note } from './note.ts';
import { NOTE_FOLDER } from './placement.ts';
import { problem, type Problem } from './problem.ts';
import { checkFile } from './rules.ts';
import { checkInStore } from './store-rules.ts';

/**
 * Read every Note in the store and check it; never writes.
 *
 * A file with an error Problem is not a Note, so it is left out of `notes`.
 *
 * With `paths` (relative to the store root), only the Problems in those files
 * are returned, though every file is still read and checked, so a Note link resolves
 * against the whole store: the pre-commit hook will pass the staged files (#123).
 *
 * A path that names no file in the store is `path-unknown`, so a typo never reads as
 * all clear; a caller that passes staged files leaves out the deleted ones. A file
 * `load` reads no Note from, such as a Plain file, has no Problem to return.
 *
 * Notes and Problems come in path order, Problems in rule order within one file.
 */
export async function load(storeDir: string, options: { paths?: string[] } = {}): Promise<{ notes: Note[]; problems: Problem[] }> {
  /** The files that pass their own check; a Problem only the whole store shows can still keep one out of `notes`. */
  const passing: Note[] = [];
  const problems: Problem[] = [];
  const files = await readStore(storeDir);
  for (const { path, text } of files) {
    const checked = checkFile(path, text);
    problems.push(...checked.problems);
    if (checked.note) passing.push(checked.note);
  }

  const storeProblems = checkInStore(passing, passing);
  problems.push(...storeProblems);
  const failing = new Set(storeProblems.filter(({ severity }) => severity === 'error').map(({ path }) => path));
  const notes = passing.filter(({ path }) => !failing.has(path));

  const { paths } = options;
  const named = paths ? problems.filter(({ path }) => paths.includes(path)) : problems;
  for (const path of new Set(paths)) {
    if (await isStoreFile(storeDir, path)) continue;
    named.push(problem(path, 'path-unknown', 'No file in the store has this path, read from the store\'s root.'));
  }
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

/**
 * Whether `path` is a file in the store, spelled as the store lists it from its root.
 *
 * Each part is matched against its folder's listing rather than asked of the disk, which also
 * finds a file by way of `..` or `//`, or (on macOS) with a wrong capital. No Problem carries
 * such a spelling, so a broken Note named that way would read as all clear.
 *
 * A symlink is neither a file nor a folder here, as `load` reads no Note through one.
 */
async function isStoreFile(storeDir: string, path: string): Promise<boolean> {
  const folders = path.split('/');
  const fileName = folders.pop();

  let folder = storeDir;
  for (const name of folders) {
    const entry = (await listFolder(folder)).find((candidate) => candidate.name === name);
    if (!entry?.isDirectory()) return false;
    folder = join(folder, name);
  }

  const entries = await listFolder(folder);
  return entries.some((entry) => entry.name === fileName && entry.isFile());
}

/** A folder's entries; none for a store that doesn't exist. */
async function listFolder(folder: string) {
  try {
    return await readdir(folder, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return [];
  }
}
