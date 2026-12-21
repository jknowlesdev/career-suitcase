import { load } from './load.ts';
import type { Problem } from './problem.ts';

/**
 * Check Notes in the store and return every Problem found.
 * Every Note is read once; with `paths` (relative to the store root),
 * only the Problems in those files are returned. Problems come in path order,
 * and in rule order within one file. #119 retires it for `load`.
 */
export async function checkNotes(storeDir: string, paths?: string[]): Promise<Problem[]> {
  const { problems } = await load(storeDir);
  return paths ? problems.filter(({ path }) => paths.includes(path)) : problems;
}
