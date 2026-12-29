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
      'Usage: pnpm new:note <kind> <name> [word] [--store <dir>]',
      '',
      'Creates a new Note. --store defaults to the demo store.',
      '',
      '<name> is a Company\'s slug, such as demo-academy. For a contact, it is the person\'s',
      '<first>-<last>, such as dana-example.',
      '[word] tells a later Note from the first of that name: a job-opportunity at the same Company',
      '(data-engineer), or a contact who shares a name (acme).',
      '',
      'Kinds:',
      ...kindIds.map((kindId) => `  ${kindId}`)
    ].join('\n')
  );
} else if (positionals.length > 3) {
  console.error(`Too many arguments, from ${positionals[3]} on: a word is one slug, such as data-engineer. Run with --help for usage.`);
  process.exitCode = 1;
} else {
  const [kindId = '', name = '', word] = positionals;

  const now = new Date();
  /** Today's local date as YYYY-MM-DD. */
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

  const change = { create: kindId, name, ...(word !== undefined && { word }) };
  const result = await save(resolve(values.store), [change], { today });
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
