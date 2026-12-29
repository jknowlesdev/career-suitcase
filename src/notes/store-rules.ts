// The rules that read a Note against the rest of its store; `rules.ts` holds those that read one file alone.
import { noteKinds } from './kinds/note-kinds-roster.ts';
import type { NoteKind } from './note-kind.ts';
import { linksOf } from './note-link.ts';
import { sectionsOf, type Note } from './note.ts';
import { misplacement } from './placement.ts';
import { problem, type Problem } from './problem.ts';

/**
 * Every Problem in `notes` that only the whole store can show, in the order of `notes`.
 *
 * `storeNotes` is every file in the store that passes its own check (`checkFile`), `notes` among them:
 * a file that fails it is not a Note, so a link to it names nothing. A file whose only
 * Problem is found here still counts, so one broken link is reported once, where it is.
 */
export function checkInStore(notes: readonly Note[], storeNotes: readonly Note[]): Problem[] {
  const notesById = new Map(storeNotes.map((note) => [note.id, note]));
  return notes.flatMap((note) => storeRules.flatMap((rule) => rule(note, notesById)));
}

/** A rule that reads one Note against every Note in the store, by Note id. */
type StoreRule = (note: Note, notesById: ReadonlyMap<string, Note>) => Problem[];

/** Rules for Notes of any kind; they run in this order. */
const storeRules: readonly StoreRule[] = [
  linksResolve,
  linksMatchKind,
  inItsFolder,
  kindStoreRules
];

function linksResolve(note: Note, notesById: ReadonlyMap<string, Note>): Problem[] {
  return linksOf(note.fields, noteKinds[note.kind])
    .filter(({ id }) => !notesById.has(id))
    .map(({ field, id }) => problem(note.path, 'link-unresolved', noSuchNote(field, id)));
}

/** What `link-unresolved` says of the link to `id` in `field`. */
export function noSuchNote(field: string, id: string): string {
  return `${field}: [[${id}]] links no Note: no file has that id, or its file has an error Problem.`;
}

function linksMatchKind(note: Note, notesById: ReadonlyMap<string, Note>): Problem[] {
  return linksOf(note.fields, noteKinds[note.kind]).flatMap(({ field, id, kind }) => {
    const linked = notesById.get(id);
    if (!linked || linked.kind === kind) return [];
    const message = `${field}: [[${id}]] links a ${linked.kind} Note; this field links a ${kind} Note.`;
    return [problem(note.path, 'link-wrong-kind', message)];
  });
}

function inItsFolder(note: Note, notesById: ReadonlyMap<string, Note>): Problem[] {
  const message = misplacement(note, notesById, noteKinds);
  return message === undefined ? [] : [problem(note.path, 'note-misplaced', message)];
}

/** The kind's own `storeRules`, which a kind such as the Interview round declares. */
function kindStoreRules(note: Note, notesById: ReadonlyMap<string, Note>): Problem[] {
  const noteKind: NoteKind = noteKinds[note.kind];
  const breaches = noteKind.storeRules?.(note.fields, notesById, sectionsOf(note)) ?? [];
  return breaches.map(({ rule, message, severity }) => problem(note.path, rule, message, severity));
}
