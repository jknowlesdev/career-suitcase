import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { historyLine } from './body.ts';
import { noteText } from './note-candidate.ts';
import { isKindId, kindIds, noteKinds } from './kinds/note-kinds-roster.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import { problem, type Problem } from './problem.ts';

export type CreateResult = (
  | { ok: true; path: string; id: string }
  | { ok: false; problems: Problem[] }
);

/** A valid name: kebab-case parts joined by dots, so it can never leave the store. */
const VALID_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

/** Create a new Note of the kind `kindId` names in the store. Never overwrites a file. */
export async function createNote(
  storeDir: string,
  kindId: string,
  name: string,
  options: { today: string }
): Promise<CreateResult> {
  if (!isKindId(kindId)) {
    const known = kindIds.join(', ');
    return { ok: false, problems: [problem('', 'kind-unknown', `${kindId} is not a Note kind. Known kinds: ${known}.`)] };
  }
  const noteKind: NoteKind = noteKinds[kindId];

  if (!VALID_NAME.test(name)) {
    const message = `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`;
    return { ok: false, problems: [problem('', 'name-invalid', message)] };
  }

  const { folder, id } = await noteKind.place(name, storeDir);
  const fields = noteKind.initial({ name, today: options.today });
  const tag = noteKind.initialHistoryTag ? `${noteKind.initialHistoryTag}: ` : '';

  const body = noteKind.sections
    .map((section) => {
      const lines = section.name === 'History' ? `\n${historyLine(options.today, `${tag}created`)}\n` : '';
      return `\n## ${section.name}\n${lines}`;
    })
    .join('');
  const text = noteText({ schema: schemaOf(kindId), id, ...fields }, body);

  const path = `${folder}/${id}.md`;
  await mkdir(join(storeDir, folder), { recursive: true });
  try {
    await writeFile(join(storeDir, path), text, { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    return { ok: false, problems: [problem(path, 'id-duplicate', `A Note with id ${id} already exists.`)] };
  }
  return { ok: true, path, id };
}
