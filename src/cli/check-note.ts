import { realpath } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { load } from '../notes/index.ts';
import { demoStoreDir, formatProblem, parseCliArgs } from './shared.ts';

/**
 * The folder the command was started in, which the shell's relative paths are read from:
 * `pnpm` runs this script from the package root, and puts that folder in INIT_CWD.
 */
const startDir = process.env.INIT_CWD ?? process.cwd();

/** A path that starts `./` or `../`, or is `.` or `..`. */
const DOT_PATH = /^\.\.?(\/|$)/;

/**
 * A path the User named, as `load` takes it: from the store's root.
 *
 * A path with no `./` is one already, the form `git` and each Problem give. A `./`, `../` or
 * absolute path is one from the shell, read from `startDir`.
 */
async function fromStoreRoot(storeDir: string, named: string): Promise<string> {
  if (!isAbsolute(named) && !DOT_PATH.test(named)) return named;
  const file = resolve(startDir, named);

  // Only the folders' symlinks are followed: a file that is itself a symlink stays one, for `load` to judge.
  const realStoreDir = await followLinks(storeDir);
  const realFolder = await followLinks(dirname(file));
  // The store's own root is `.`, so its Problem still names it.
  return relative(realStoreDir, join(realFolder, basename(file))) || '.';
}

/**
 * `path` by its real path, following symlinks as far as it exists, so one place reached
 * two ways (on macOS, a temporary folder under /var and /private/var) compares as one.
 */
async function followLinks(path: string): Promise<string> {
  try {
    return await realpath(path);
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code !== 'ENOENT' && code !== 'ENOTDIR') throw error;
    return join(await followLinks(dirname(path)), basename(path));
  }
}

const { values, positionals } = parseCliArgs({
  allowPositionals: true,
  options: {
    store: { type: 'string', default: demoStoreDir },
    help: { type: 'boolean', short: 'h' }
  }
});

if (values.help) {
  console.log(
    [
      'Usage: pnpm check:note [<path>...] [--store <dir>]',
      '',
      'Checks every Note in the store and prints each Problem found.',
      'Exits 1 if any Problem is an error. --store defaults to the demo store.',
      '',
      'With paths, prints only the named files\' Problems; their Note links still resolve against',
      'the whole store. A path is read from the store\'s root (job-search/...); one that starts',
      './ or ../, or an absolute one, is read from the folder you are in. A path that names no',
      'file in the store is path-unknown.'
    ].join('\n')
  );
} else {
  const storeDir = resolve(startDir, values.store);
  const paths = await Promise.all(positionals.map((named) => fromStoreRoot(storeDir, named)));
  // No path means the whole store; an empty list would report nothing.
  const options = paths.length > 0 ? { paths } : {};
  const { problems } = await load(storeDir, options);
  for (const problem of problems) {
    console.log(formatProblem(problem));
  }
  process.exitCode = problems.some((problem) => problem.severity === 'error') ? 1 : 0;
}
