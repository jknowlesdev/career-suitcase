import { resolve } from 'node:path';
import { kindIds, save } from '../notes/index.ts';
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
      'Usage: pnpm new:note <kind> <name> [--store <dir>]',
      '',
      'Creates a new Note. --store defaults to the demo store.',
      '',
      'Kinds:',
      ...kindIds.map((kindId) => `  ${kindId}`)
    ].join('\n')
  );
} else {
  const [kindId = '', name = ''] = positionals;

  const now = new Date();
  /** Today's local date as YYYY-MM-DD. */
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

  const result = await save(resolve(values.store), [{ create: kindId, name }], { today });
  if (result.ok) {
    for (const note of result.notes) {
      console.log(note.path);
    }
  } else {
    for (const problem of result.problems) {
      console.error(formatProblem(problem));
    }
    process.exitCode = 1;
  }
}
