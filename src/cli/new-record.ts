import { resolve } from 'node:path';
import { createRecord } from '../records.ts';
import { kindModules } from '../schemas/index.ts';
import { demoStoreDir, formatProblem, parseCliArgs } from './shared.ts';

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
      'Usage: pnpm new:record <kind> <name> [--store <dir>]',
      '',
      'Creates a new Record. --store defaults to the demo store.',
      '',
      'Kinds:',
      ...kindModules.map((k) => `  ${k.kind}`)
    ].join('\n')
  );
} else {
  const [kind = '', name = ''] = positionals;

  const now = new Date();
  /** Today's local date as YYYY-MM-DD. */
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

  const result = await createRecord(resolve(values.store), kind, name, { today });
  if (result.ok) {
    console.log(result.path);
  } else {
    for (const p of result.problems) {
      console.error(formatProblem(p));
    }
    process.exitCode = 1;
  }
}
