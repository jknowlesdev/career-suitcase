import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { checkRecords } from '../records.ts';

const { values } = parseArgs({
  options: {
    store: { type: 'string', default: fileURLToPath(new URL('../../demo-store', import.meta.url)) }
  }
});
const storeDir = resolve(values.store);

const problems = await checkRecords(storeDir);
for (const p of problems) {
  console.log(`${p.path}  ${p.rule}  ${p.message}`);
}
process.exitCode = problems.some((p) => p.severity === 'error') ? 1 : 0;
