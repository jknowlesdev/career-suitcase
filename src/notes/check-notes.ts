import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import matter from '@11ty/gray-matter';
import { problem, type Problem } from './problem.ts';
import { checkFile } from './rules.ts';
import type { StoreFile } from './store-file.ts';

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
 * Lives here while the check is its only reader. It moves into `load` in #119,
 * which decides where the parse, the folder walk and `StoreFile` go.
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
