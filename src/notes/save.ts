import { access, mkdir, rm, rmdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { historyLine, withHistoryLine } from './body.ts';
import type { Change, CreateChange, EditChange } from './change.ts';
import { isKindId, kindIds, noteKinds } from './kinds/note-kinds-roster.ts';
import { load } from './load.ts';
import { noteText, readCandidate, setFields, withBody } from './note-candidate.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import { withNoteLinks } from './note-link.ts';
import type { Note } from './note.ts';
import { place, type StoreSoFar } from './placement.ts';
import { problem, type Problem } from './problem.ts';
import { checkFile, type CheckedFile } from './rules.ts';
import { checkInStore, noSuchNote } from './store-rules.ts';

/** What `save` did: the Notes it wrote, or every Problem that stopped it. */
export type SaveResult = (
  | { ok: true; notes: Note[] }
  | { ok: false; problems: Problem[] }
);

/** What one kebab-case slug is, for the two patterns below to build on. */
const SLUG_SOURCE = '[a-z0-9]+(?:-[a-z0-9]+)*';

/** A valid name or word: one kebab-case slug. With no dot or slash, it stays one part of a Note id and can never leave the store. */
const SLUG = new RegExp(`^${SLUG_SOURCE}$`);

/** A valid Job opportunity prefix: the Company's slug, then the opportunity's word after a dot when it has one. No slash, so it can never leave the store. */
const PREFIX = new RegExp(`^${SLUG_SOURCE}(?:\\.${SLUG_SOURCE})?$`);

/**
 * Make `changes` in the store: the only write path.
 *
 * Every change is checked before any is written; one with a Problem that is an error stops them all.
 *
 * A Note link is checked against the store as the whole batch would leave it, so one
 * batch can create a Company and its Job opportunity, in either order. A Job opportunity's
 * part takes its folder from that link, so its opportunity comes first: in the store, or
 * earlier in the batch.
 *
 * A create never overwrites a file, nor takes an id that a file in another folder has. An edit
 * changes only the bytes it names, plus what the Note's kind settles from them (ADR 0007), and
 * does not notice a change another program makes to that Note before the write.
 *
 * If a write fails partway, as when another program creates a file between the check
 * and the write, everything this call wrote is undone before it reports the Problem.
 *
 * With `dryRun`, reports the same result and writes nothing.
 */
export async function save(storeDir: string, changes: Change[], options: { today: string; dryRun?: boolean }): Promise<SaveResult> {
  /** Each Note to write, with its text from before this call; a create has none. */
  const planned: { note: Note; original?: string }[] = [];
  const problems: Problem[] = [];

  // Every change reads the store: an edit names a Note in it, and a create's id must be new to it.
  const store = await load(storeDir);
  const storeNotes = store.notes;
  /** The path of each of the store's files, Note or not: one that isn't a Note has a Problem, so the two together list them all. */
  const storePaths = [...store.notes, ...store.problems].map(({ path }) => path);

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

    const plannedNotes = planned.map(({ note }) => note);
    // The later of two versions of a Note wins, so a create sees what the batch has made of the store.
    const soFar = {
      notesById: new Map([...storeNotes, ...plannedNotes].map((note) => [note.id, note])),
      paths: [...storePaths, ...plannedNotes.map(({ path }) => path)]
    };
    const { note, problems: refused } = await planCreate(storeDir, change, options.today, soFar);
    problems.push(...refused);
    if (!note) continue;
    if (planned.some((plan) => plan.note.path === note.path)) problems.push(duplicate(note));
    else planned.push({ note });
  }

  const notes = planned.map(({ note }) => note);
  // An edited Note comes after its earlier self, so its new version is the one a link finds.
  // As with one file's check, a warning never refuses a change.
  problems.push(...checkInStore(notes, [...storeNotes, ...notes]).filter(({ severity }) => severity === 'error'));

  if (problems.length > 0) return { ok: false, problems };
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
    return { ok: false, problems: [duplicate(writing)] };
  }
  return { ok: true, notes };
}

/** Remove `folder` and each folder above it, up to and including `top`. Each must be empty. */
async function removeFolders(folder: string, top: string): Promise<void> {
  for (let dir = folder; dir.startsWith(top); dir = dirname(dir)) await rmdir(dir);
}

/** The Note an edit change would write, or the Problems that refuse it. */
function planEdit(change: EditChange, note: Note, today: string): CheckedFile {
  const multiLine = Object.entries(change.set ?? {})
    .filter(([, value]) => typeof value === 'string' && /[\r\n]/.test(value));
  if (multiLine.length > 0) {
    const message = (key: string) => `${key} must be one line: set writes no line breaks.`;
    return { problems: multiLine.map(([key]) => problem(note.path, 'field-invalid', message(key))) };
  }
  if (change.log !== undefined && /[\r\n]/.test(change.log)) {
    const message = 'log must be one line: an edit adds exactly one History line.';
    return { problems: [problem(note.path, 'history-format', message)] };
  }

  const { candidate, problems } = readCandidate(note.path, note.text);
  if (!candidate) return { problems };

  const noteKind: NoteKind = noteKinds[note.kind];
  const { fields, history, body, headings } = candidate;
  const edit = noteKind.settle?.({ fields, history, edit: change, today }) ?? change;

  const set = withNoteLinks(edit.set ?? {}, noteKind);
  let text = setFields(candidate, set);
  if (edit.log !== undefined) {
    text = withBody(text, body, withHistoryLine(body, headings, historyLine(today, edit.log)));
  }

  return checkedNote(note.path, text);
}

/** The Note a create change would write, or the Problems that refuse it. */
async function planCreate(storeDir: string, change: CreateChange, today: string, soFar: StoreSoFar): Promise<CheckedFile> {
  // No name is an empty one, which every kind that takes a name refuses.
  const { create: kindId, name = '', word } = change;
  if (!isKindId(kindId)) {
    const message = `${kindId} is not a Note kind. Known kinds: ${kindIds.join(', ')}.`;
    return { problems: [problem('', 'kind-unknown', message)] };
  }

  const noteKind: NoteKind = noteKinds[kindId];
  const single = noteKind.folder === 'single';
  const given = change.name ?? word;
  if (single && given !== undefined) {
    const message = `A ${kindId} Note takes no name or word, since the store has only one: leave out "${given}".`;
    return { problems: [problem('', 'name-invalid', message)] };
  }

  const named = noteKind.namedByPrefix
    ? {
        pattern: PREFIX,
        message: `"${name}" is not a valid name: use a Job opportunity's prefix, such as demo-academy or demo-academy.data-engineer.`
      }
    : {
        pattern: SLUG,
        message: `"${name}" is not a valid name: use one kebab-case slug with no dots, like demo-academy.`
      };
  // A single Note's id takes no name, so there is none to check.
  if (!single && !named.pattern.test(name)) return { problems: [problem('', 'name-invalid', named.message)] };

  // Judged first, so any word the kind doesn't take, and a missing one, gets the message that says which it does.
  const refusedEnding = noteKind.endingWord?.safeParse(word).error?.issues[0];
  if (refusedEnding) {
    const message = `The word that ends the name of a Note of kind ${kindId} ${refusedEnding.message}.`;
    return { problems: [problem('', 'name-invalid', message)] };
  }
  if (word !== undefined && !SLUG.test(word)) {
    const message = `"${word}" is not a valid word: use one kebab-case slug with no dots, like data-engineer.`;
    return { problems: [problem('', 'name-invalid', message)] };
  }
  if (word !== undefined && !noteKind.takesWord && !noteKind.endingWord) {
    const way = noteKind.namedByPrefix ? ` Name its Job opportunity by its prefix, such as ${name}.${word}.` : '';
    const message = `A ${kindId} Note takes no word, so "${word}" has no place in its name.${way}`;
    return { problems: [problem('', 'name-invalid', message)] };
  }

  const initial = noteKind.initial({ name, word, today });
  const placed = place(noteKind, { name, word, fields: initial }, soFar, noteKinds);
  if ('missing' in placed) {
    const { field, id, kind } = placed.missing;
    const message = `${noSuchNote(field, id)} Create the ${kind} before its ${kindId}.`;
    return { problems: [problem('', 'link-unresolved', message)] };
  }
  const { folder, id } = placed;
  const path = `${folder}/${id}.md`;

  const fields = { schema: schemaOf(kindId), id, ...initial };
  const tag = noteKind.initialHistoryTag ? `${noteKind.initialHistoryTag}: ` : '';
  const body = noteKind.sections
    .map((section) => {
      const content = section.name === 'History' ? historyLine(today, `${tag}created`) : section.startingText;
      return `\n## ${section.name}\n${content ? `\n${content}\n` : ''}`;
    })
    .join('');
  const text = noteText(withNoteLinks(fields, noteKind), body);

  const checked = checkedNote(path, text);
  if (!checked.note) return checked;

  // A Note id is its file's name, so a file in any folder holds its id, one that fails its check too.
  const holder = soFar.paths.find((other) => other !== path && basename(other, '.md') === id);
  if (holder !== undefined) return { problems: [duplicate(checked.note, holder)] };
  if (await exists(join(storeDir, path))) return { problems: [duplicate(checked.note)] };
  return checked;
}

/** `text` as the Note it would be at `path`; with no `note`, the errors that refuse it. A warning never refuses a change, so `save` leaves it out. */
function checkedNote(path: string, text: string): CheckedFile {
  const { note, problems } = checkFile(path, text);
  if (!note) return { problems: problems.filter(({ severity }) => severity === 'error') };
  return { note, problems: [] };
}

/** The refusal of a create whose id the file at `holder` already has: the new Note's own path, unless given. */
function duplicate({ kind, path, id }: Note, holder: string = path): Problem {
  const noteKind: NoteKind = noteKinds[kind];
  const wayOut = noteKind.takesWord ? ' To create another, add a word after the name that no other one has.' : '';
  return problem(holder, 'id-duplicate', `A Note with id ${id} already exists.${wayOut}`);
}

function unknownId(id: string): Problem {
  return problem('', 'id-unknown', `No Note has id ${id}: no file has it, or its file has an error Problem (see pnpm check:note).`);
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(() => true, () => false);
}
