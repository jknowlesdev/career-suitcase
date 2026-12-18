import { resolve } from 'node:path';
import { checkNotes } from '../notes/index.ts';
import { demoStoreDir, formatProblem, parseCliArgs } from './shared.ts';

const { values } = parseCliArgs({
  options: {
    store: { type: 'string', default: demoStoreDir },
    help: { type: 'boolean', short: 'h' }
  }
});

if (values.help) {
  console.log(
    [
      'Usage: pnpm check:note [--store <dir>]',
      '',
      'Checks every Note in the store and prints each Problem found.',
      'Exits 1 if any Problem is an error. --store defaults to the demo store.'
    ].join('\n')
  );
} else {
  const problems = await checkNotes(resolve(values.store));
  for (const problem of problems) {
    console.log(formatProblem(problem));
  }
  process.exitCode = problems.some((problem) => problem.severity === 'error') ? 1 : 0;
}
