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
  const pathsById = new Map<string, Set<string>>();
  for (const { id, path } of storeNotes) {
    pathsById.set(id, new Set([...(pathsById.get(id) ?? []), path]));
  }

  const notesById = new Map(storeNotes.map((note) => [note.id, note]));
  const notesByUniqueId = new Map([...notesById].filter(([id]) => pathsById.get(id)?.size === 1));

  const store = { notesById, notesByUniqueId, pathsById };
  return notes.flatMap((note) => storeRules.flatMap((rule) => rule(note, store)));
}

/** The store's Notes, as the rules look them up. */
interface StoreIndex {
  /** Every Note, by Note id; one of them, when several have the same id. */
  notesById: ReadonlyMap<string, Note>;
  /** `notesById` without the ids that several Notes have. */
  notesByUniqueId: ReadonlyMap<string, Note>;
  /** The path of each Note that has an id: more than one breaks `id-duplicate`. An edited Note's two versions share one path. */
  pathsById: ReadonlyMap<string, ReadonlySet<string>>;
}

/** A rule that reads one Note against every Note in the store. */
type StoreRule = (note: Note, store: StoreIndex) => Problem[];

/** Rules for Notes of any kind; they run in this order. */
const storeRules: readonly StoreRule[] = [
  idUnique,
  linksResolve,
  linksMatchKind,
  inItsFolder,
  kindStoreRules
];

function idUnique(note: Note, { pathsById }: StoreIndex): Problem[] {
  const others = [...(pathsById.get(note.id) ?? [])].filter((path) => path !== note.path);
  if (others.length === 0) return [];
  const message = `id: ${note.id} is also the id of ${others.join(', ')}; a Note id is unique across the store.`;
  return [problem(note.path, 'id-duplicate', message)];
}

function linksResolve(note: Note, { notesById }: StoreIndex): Problem[] {
  return linksOf(note.fields, noteKinds[note.kind])
    .filter(({ id }) => !notesById.has(id))
    .map(({ field, id }) => problem(note.path, 'link-unresolved', noSuchNote(field, id)));
}

/** What `link-unresolved` says of the link to `id` in `field`. */
export function noSuchNote(field: string, id: string): string {
  return `${field}: [[${id}]] links no Note: no file has that id, or its file has an error Problem.`;
}

function linksMatchKind(note: Note, { notesById }: StoreIndex): Problem[] {
  return linksOf(note.fields, noteKinds[note.kind]).flatMap(({ field, id, kind }) => {
    const linked = notesById.get(id);
    if (!linked || linked.kind === kind) return [];
    const message = `${field}: [[${id}]] links a ${linked.kind} Note; this field links a ${kind} Note.`;
    return [problem(note.path, 'link-wrong-kind', message)];
  });
}

function inItsFolder(note: Note, { notesByUniqueId }: StoreIndex): Problem[] {
  // A link to an id that several Notes have leads to no one folder; `id-duplicate`, on each of them, says why.
  const message = misplacement(note, notesByUniqueId, noteKinds);
  return message === undefined ? [] : [problem(note.path, 'note-misplaced', message)];
}

/** The kind's own `storeRules`, which a kind such as the Interview round declares. */
function kindStoreRules(note: Note, { notesById }: StoreIndex): Problem[] {
  const noteKind: NoteKind = noteKinds[note.kind];
  const breaches = noteKind.storeRules?.(note.fields, notesById, sectionsOf(note)) ?? [];
  return breaches.map(({ rule, message, severity }) => problem(note.path, rule, message, severity));
}
