import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, type ParseArgsConfig } from 'node:util';
import type { Problem } from '../notes/index.ts';

/** The demo store: the default for `--store`. */
export const demoStoreDir = fileURLToPath(new URL('../../demo-store', import.meta.url));

/**
 * The folder a command was started in, which the shell's relative paths are read from:
 * `pnpm` runs a script from the package root, and puts that folder in INIT_CWD.
 */
export const startDir = process.env.INIT_CWD ?? process.cwd();

/** `parseArgs`, but a bad argument prints one line pointing to `--help` and exits 1. */
export function parseCliArgs<T extends ParseArgsConfig>(config: T) {
  try {
    return parseArgs(config);
  } catch (error) {
    const { code, message } = error as NodeJS.ErrnoException;
    if (!code?.startsWith('ERR_PARSE_ARGS_')) throw error;
    const firstSentence = message.replace(/\. .*$/, '').replace(/\.?$/, '.');
    console.error(`${firstSentence} Run with --help for usage.`);
    process.exit(1);
  }
}

/**
 * The store `--store` names, as an absolute path; one that is not an existing folder prints one line and exits 1.
 *
 * A mistyped store would otherwise read as one with no Problems, or be made anew by a create.
 */
export async function findStoreDir(named: string): Promise<string> {
  const storeDir = resolve(startDir, named);
  // Follows a symlink, so one to a folder is a folder.
  const found = await stat(storeDir).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
    return undefined;
  });
  if (found?.isDirectory()) return storeDir;

  const fault = found ? 'is not a folder' : 'does not exist';
  console.error(`--store ${storeDir} ${fault}: name a store's folder. Run with --help for usage.`);
  process.exit(1);
}

/** One Problem as one output line; a refusal with no file starts with its rule, and a warning says so after its rule. */
export function formatProblem(problem: Problem): string {
  const severity = problem.severity === 'warning' ? 'warning' : '';
  return [problem.path, problem.rule, severity, problem.message].filter(Boolean).join('  ');
}
