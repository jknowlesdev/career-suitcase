import { resolve } from 'node:path';
import { checkRecords } from '../records.ts';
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
      'Usage: pnpm check:record [--store <dir>]',
      '',
      'Checks every Record in the store and prints each Problem found.',
      'Exits 1 if any Problem is an error. --store defaults to the demo store.'
    ].join('\n')
  );
} else {
  const problems = await checkRecords(resolve(values.store));
  for (const p of problems) {
    console.log(formatProblem(p));
  }
  process.exitCode = problems.some((p) => p.severity === 'error') ? 1 : 0;
}
