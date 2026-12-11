import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createRecord } from '../records.ts';
import { kinds } from '../schemas/index.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    store: { type: 'string', default: fileURLToPath(new URL('../../demo-store', import.meta.url)) },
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
      ...kinds.map((k) => `  ${k.kind}`)
    ].join('\n')
  );
  process.exit(0);
}
const [kind = '', name = ''] = positionals;
const storeDir = resolve(values.store);

/** Today's local date as YYYY-MM-DD. */
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, '0'))
  .join('-');

const result = await createRecord(storeDir, kind, name, { today });
if (result.ok) {
  console.log(result.path);
} else {
  for (const p of result.problems) {
    console.error(`${p.path}  ${p.rule}  ${p.message}`);
  }
  process.exitCode = 1;
}
