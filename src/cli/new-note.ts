import { kindIds, save } from '../notes/index.ts';
import { demoStoreDir, findStoreDir, formatProblem, parseCliArgs } from './shared.ts';

const { values, positionals } = parseCliArgs({
  allowPositionals: true,
  options: {
    store: { type: 'string', default: demoStoreDir },
    help: { type: 'boolean', short: 'h' }
  }
});
const [kindId, name, word, extra] = positionals;

if (values.help) {
  console.log(
    [
      'Usage: pnpm new:note <kind> <name> [word] [--store <dir>]',
      '       pnpm new:note interview-round <name> <category> [--store <dir>]',
      '       pnpm new:note career-answer <prefix> <question> [--store <dir>]',
      '       pnpm new:note fit-criteria [--store <dir>]',
      '',
      'Creates a new Note. --store names a folder that exists; it defaults to the demo store.',
      '',
      '<name> is a Company\'s slug, such as demo-academy. For a job-posting or an interview-round it',
      'is the prefix of its Job opportunity: demo-academy, or demo-academy.data-engineer. Another',
      'posting there, such as a repost, is numbered: demo-academy.posting.2. For a contact, it is the',
      'person\'s <first>-<last>, such as dana-example.',
      '[word] tells a later Note from the first of that name: a job-opportunity at the same Company',
      '(data-engineer), or a contact who shares a name (clinic).',
      '<category> is what sort of round it is, such as screening; leave it out to see the list. Rounds',
      'are numbered from 1 across the opportunity: demo-academy.round.1.screening, then',
      'demo-academy.round.2.interview.',
      'A career-answer takes its Job opportunity\'s <prefix> and the <question> it answers, as one',
      'slug: demo-academy cover-letter makes demo-academy.answer.cover-letter.',
      'fit-criteria takes neither: the store has one, job-search/fit-criteria.md.',
      '',
      'Kinds:',
      ...kindIds.map((id) => `  ${id}`)
    ].join('\n')
  );
} else if (extra !== undefined) {
  console.error(`Too many arguments, from ${extra} on: a word is one slug, such as data-engineer. Run with --help for usage.`);
  process.exitCode = 1;
} else if (!kindId) {
  console.error(`new:note needs a Note kind first, one of ${kindIds.join(', ')}. Run with --help for usage.`);
  process.exitCode = 1;
} else {
  const storeDir = await findStoreDir(values.store);

  const now = new Date();
  /** Today's local date as YYYY-MM-DD. */
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

  const change = { create: kindId, ...(name !== undefined && { name }), ...(word !== undefined && { word }) };
  const result = await save(storeDir, [change], { today });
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
