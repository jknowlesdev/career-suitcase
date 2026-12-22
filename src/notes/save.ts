import { access, mkdir, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { historyLine, withHistoryLine } from './body.ts';
import type { Change, CreateChange, EditChange } from './change.ts';
import { isKindId, kindIds, noteKinds } from './kinds/note-kinds-roster.ts';
import { load } from './load.ts';
import { noteText, readCandidate, setFields, withBody } from './note-candidate.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import type { Note } from './note.ts';
import { problem, type Problem } from './problem.ts';
import { checkFile } from './rules.ts';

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
 * A create never overwrites a file; an edit changes only the bytes it names (ADR 0007),
 * and does not notice a change another program makes to that Note before the write.
 * If a write fails partway, as when another program creates a file between the check
 * and the write, everything this call wrote is undone before it reports the Problem.
 * With `dryRun`, reports the same result and writes nothing.
 */
export async function save(storeDir: string, changes: Change[], options: { today: string; dryRun?: boolean }): Promise<SaveResult> {
  /** Each Note to write, with its text from before this call; a create has none. */
  const planned: { note: Note; original?: string }[] = [];
  const problems: Problem[] = [];
  /** The store's Notes, read only when a change is an edit, so a batch of creates never reads the store. */
  let storeNotes: Note[] = [];
  if (changes.some((change) => 'edit' in change)) storeNotes = (await load(storeDir)).notes;
  for (const change of changes) {
    if ('edit' in change) {
      // An edit builds on this batch's earlier change to the same Note, if there is one.
      const earlier = planned.find(({ note }) => note.id === change.edit);
      const current = earlier?.note ?? storeNotes.find(({ id }) => id === change.edit);
      if (!current) {
        problems.push(unknownId(change.edit));
        continue;
      }
      const { note, problems: refused } = planEdit(change, current, options.today);
      problems.push(...refused);
      if (!note) continue;
      if (earlier) earlier.note = note;
      else planned.push({ note, original: current.text });
      continue;
    }
    const { note, problems: refused } = await planCreate(storeDir, change, options.today);
    problems.push(...refused);
    if (!note) continue;
    if (planned.some((plan) => plan.note.path === note.path)) problems.push(duplicate(note.path, note.id));
    else planned.push({ note });
  }
  if (problems.length > 0) return { ok: false, problems };
  const notes = planned.map(({ note }) => note);
  if (options.dryRun) return { ok: true, notes };

  /** How to undo each write so far, in order: restore an edited Note, or remove a created file and the folders made for it. */
  const undo: (() => Promise<void>)[] = [];
  let writing: Note | undefined;
  try {
    for (const { note, original } of planned) {
      writing = note;
      const path = join(storeDir, note.path);
      if (original !== undefined) {
        undo.push(() => writeFile(path, original));
        await writeFile(path, note.text);
        continue;
      }
      const folder = dirname(path);
      const firstFolderMade = await mkdir(folder, { recursive: true });
      if (firstFolderMade) undo.push(() => removeFolders(folder, firstFolderMade));
      await writeFile(path, note.text, { flag: 'wx' });
      undo.push(() => rm(path));
    }
  } catch (error) {
    // Run every undo step even if one fails; then a failed one is thrown, since the store was not restored.
    const undoFailures: unknown[] = [];
    for (const step of undo.toReversed()) {
      try {
        await step();
      } catch (failure) {
        undoFailures.push(failure);
      }
    }
    if (undoFailures.length > 0) throw undoFailures[0];
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || !writing) throw error;
    return { ok: false, problems: [duplicate(writing.path, writing.id)] };
  }
  return { ok: true, notes };
}

/** Remove `folder` and each folder above it, up to and including `top`. Each must be empty. */
async function removeFolders(folder: string, top: string): Promise<void> {
  for (let dir = folder; dir.startsWith(top); dir = dirname(dir)) await rmdir(dir);
}

/** The Note an edit change would write, or the Problems that refuse it. */
function planEdit(change: EditChange, note: Note, today: string): Checked {
  const multiLine = Object.entries(change.set ?? {}).filter(([, value]) => typeof value === 'string' && /[\r\n]/.test(value));
  if (multiLine.length > 0) {
    return {
      problems: multiLine.map(([key]) => problem(note.path, 'field-invalid', `${key} must be one line: set writes no line breaks.`))
    };
  }
  if (change.log !== undefined && /[\r\n]/.test(change.log)) {
    return {
      problems: [problem(note.path, 'history-format', 'log must be one line: an edit adds exactly one History line.')]
    };
  }
  const { candidate, problems } = readCandidate(note.path, note.text);
  if (!candidate) return { problems };
  let text = setFields(candidate, change.set ?? {});
  if (change.log !== undefined) {
    const { body, headings } = candidate;
    text = withBody(text, body, withHistoryLine(body, headings, historyLine(today, change.log)));
  }
  return checkedNote(note.path, text);
}

/** The Note a create change would write, or the Problems that refuse it. */
async function planCreate(storeDir: string, change: CreateChange, today: string): Promise<Checked> {
  const { create: kindId, name } = change;
  if (!isKindId(kindId)) {
    return { problems: [problem('', 'kind-unknown', `${kindId} is not a Note kind. Known kinds: ${kindIds.join(', ')}.`)] };
  }
  const noteKind: NoteKind = noteKinds[kindId];
  if (!VALID_NAME.test(name)) {
    const message = `${name} is not a valid name: use kebab-case parts joined by dots, like demo-academy or demo-academy.2.`;
    return { problems: [problem('', 'name-invalid', message)] };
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

  const checked = checkedNote(path, noteText({ schema: schemaOf(kindId), id, ...fields }, body));
  if (!checked.note) return checked;
  if (await exists(join(storeDir, path))) return { problems: [duplicate(path, id)] };
  return checked;
}

/** A Note that a change would write, or, with no `note`, the Problems that refuse it. */
interface Checked {
  note?: Note;
  problems: Problem[];
}

/** `text` as the Note it would be at `path`; with no `note`, the errors that refuse it. A warning never refuses a change, so `save` leaves it out. */
function checkedNote(path: string, text: string): Checked {
  const { note, problems } = checkFile(path, text);
  if (!note) return { problems: problems.filter(({ severity }) => severity === 'error') };
  return { note, problems: [] };
}

function duplicate(path: string, id: string): Problem {
  return problem(path, 'id-duplicate', `A Note with id ${id} already exists.`);
}

function unknownId(id: string): Problem {
  return problem('', 'id-unknown', `No Note has id ${id}: no file has it, or its file has an error Problem (see pnpm check:note).`);
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(() => true, () => false);
}
