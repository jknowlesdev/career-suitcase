import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { kindOfSchema } from './kinds/note-kinds-roster.ts';
import { readCandidate, type NoteCandidate } from './note-candidate.ts';
import { toNote, type Note } from './note.ts';
import type { Problem } from './problem.ts';
import { checkCandidate } from './rules.ts';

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
  const { candidates, problems } = await readStore(storeDir);
  const notes: Note[] = [];
  for (const candidate of candidates) {
    const found = checkCandidate(candidate);
    problems.push(...found);
    const noteKind = kindOfSchema(candidate.fields.schema);
    if (!noteKind || found.some(({ severity }) => severity === 'error')) continue;
    notes.push(toNote(candidate, noteKind));
  }
  const { paths } = options;
  const named = paths ? problems.filter(({ path }) => paths.includes(path)) : problems;
  return { notes: byPath(notes), problems: byPath(named) };
}

/** Sorted by path; items with the same path keep their order. */
function byPath<T extends { path: string }>(items: T[]): T[] {
  return items.toSorted((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * Read every `.md` file in the Note folder, outside its `views/`, as a candidate.
 * A file whose front matter can't be parsed comes back as a Problem instead.
 */
async function readStore(storeDir: string): Promise<{ candidates: NoteCandidate[]; problems: Problem[] }> {
  let entries;
  try {
    entries = await readdir(join(storeDir, NOTE_FOLDER), { recursive: true, withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return { candidates: [], problems: [] };
  }

  const candidates: NoteCandidate[] = [];
  const problems: Problem[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = relative(storeDir, join(entry.parentPath, entry.name));
    if (path.startsWith(`${NOTE_FOLDER}/views/`)) continue;
    const read = readCandidate(path, await readFile(join(storeDir, path), 'utf8'));
    if ('rule' in read) problems.push(read);
    else candidates.push(read);
  }
  return { candidates, problems };
}
