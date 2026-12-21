import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { historyLine } from './body.ts';
import type { Change } from './change.ts';
import { isKindId, kindIds, noteKinds } from './kinds/note-kinds-roster.ts';
import { noteText, readCandidate } from './note-candidate.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import { toNote, type Note } from './note.ts';
import { problem, type Problem } from './problem.ts';
import { checkCandidate } from './rules.ts';

/** What `save` did: the Notes it wrote, or every Problem that stopped it. */
export type SaveResult = (
  | { ok: true; notes: Note[] }
  | { ok: false; problems: Problem[] }
);

/** A valid name: kebab-case parts joined by dots, so it can never leave the store. */
const VALID_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

/**
 * Make `changes` in the store: the only write path. Every change is checked
 * before any is written; one with a Problem that is an error stops them all.
 * Never overwrites a file. With `dryRun`, reports the same result and writes nothing.
 * If another program creates a file between the check and the write, the files written
 * before it stay; rolling them back waits for #120, where edits make multi-file batches common.
 */
export async function save(storeDir: string, changes: Change[], options: { today: string; dryRun?: boolean }): Promise<SaveResult> {
  const planned: Note[] = [];
  const problems: Problem[] = [];
  for (const change of changes) {
    const result = await planCreate(storeDir, change, options.today);
    if (Array.isArray(result)) problems.push(...result);
    else if (planned.some(({ path }) => path === result.path)) problems.push(duplicate(result.path, result.id));
    else planned.push(result);
  }
  if (problems.length > 0) return { ok: false, problems };
  if (options.dryRun) return { ok: true, notes: planned };

  for (const note of planned) {
    await mkdir(join(storeDir, dirname(note.path)), { recursive: true });
    try {
      await writeFile(join(storeDir, note.path), note.text, { flag: 'wx' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      return { ok: false, problems: [duplicate(note.path, note.id)] };
    }
  }
  return { ok: true, notes: planned };
}

/** The Note a create change would write, or the Problems that refuse it. */
async function planCreate(storeDir: string, change: Change, today: string): Promise<Note | Problem[]> {
  const { create: kindId, name } = change;
  if (!isKindId(kindId)) {
    return [problem('', 'kind-unknown', `${kindId} is not a Note kind. Known kinds: ${kindIds.join(', ')}.`)];
  }
  const noteKind: NoteKind = noteKinds[kindId];
  if (!VALID_NAME.test(name)) {
    const message = `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`;
    return [problem('', 'name-invalid', message)];
  }

  const { folder, id } = await noteKind.place(name, storeDir);
  const fields = noteKind.initial({ name, today });
  const tag = noteKind.initialHistoryTag ? `${noteKind.initialHistoryTag}: ` : '';
  const body = noteKind.sections
    .map((section) => {
      const lines = section.name === 'History' ? `\n${historyLine(today, `${tag}created`)}\n` : '';
      return `\n## ${section.name}\n${lines}`;
    })
    .join('');
  const path = `${folder}/${id}.md`;

  const candidate = readCandidate(path, noteText({ schema: schemaOf(kindId), id, ...fields }, body));
  if ('rule' in candidate) return [candidate];
  const errors = checkCandidate(candidate).filter(({ severity }) => severity === 'error');
  if (errors.length > 0) return errors;
  if (await exists(join(storeDir, path))) return [duplicate(path, id)];
  return toNote(candidate, noteKind);
}

function duplicate(path: string, id: string): Problem {
  return problem(path, 'id-duplicate', `A Note with id ${id} already exists.`);
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(() => true, () => false);
}
