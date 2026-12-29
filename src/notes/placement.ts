// The one home of the store's layout (Store layout in #98): every Note's folder and name.
import { basename, dirname } from 'node:path';
import type { KindId } from './kinds/note-kinds-roster.ts';
import type { NoteKind } from './note-kind.ts';
import { linksOf } from './note-link.ts';
import type { Note } from './note.ts';

/** The kinds roster, passed in rather than imported, because the kinds import this file. */
type NoteKinds = Readonly<Record<KindId, NoteKind>>;

/** The folder whose files must all be Notes. */
export const NOTE_FOLDER = 'job-search';

/** Where a new Note goes: its folder, relative to the store root, and its id. */
export interface Placement {
  folder: string;
  id: string;
}

/**
 * A Note id: what the Note is named for, the word that tells it apart from another of that name,
 * and its kind's part, joined by dots. Code only ever builds one: none reads meaning back out of it.
 */
export function noteId(name: string, part: string, word?: string): string {
  return [name, word, part].filter((piece) => piece !== undefined).join('.');
}

/**
 * Where a new Note of `noteKind` goes.
 *
 * A kind with a flat folder takes no folder from `name`, such as a Contact's `dana-example`.
 *
 * Every other kind so far is named for its Company, so `name` is the Company's slug. A part named
 * for its Job opportunity takes its folder from that link instead (#103).
 */
export function place(noteKind: NoteKind, name: string, word?: string): Placement {
  const { folder: rule } = noteKind;
  const folder = typeof rule === 'object' && 'flat' in rule ? flatFolder(rule.flat) : companyFolder(name);
  return { folder, id: noteId(name, noteKind.part, word) };
}

/**
 * Why `note` is in the wrong folder, as one sentence; undefined when it is in the right one, or when
 * there is no right one to compare it with: its links lead to no Company, or to a misplaced one.
 * The link's Problem, or the Company's, says why, so one broken thing is reported once.
 *
 * A kind with a flat folder has one right folder, whatever its links.
 *
 * `notesById` is every Note in the store.
 */
export function misplacement(note: Note, notesById: ReadonlyMap<string, Note>, noteKinds: NoteKinds): string | undefined {
  const { folder: rule } = noteKinds[note.kind];
  if (typeof rule === 'object' && 'flat' in rule) {
    const folder = flatFolder(rule.flat);
    return dirname(note.path) === folder ? undefined : `This Note belongs in ${folder}/.`;
  }

  const company = companyOf(note, notesById, noteKinds);
  if (!company) return undefined;

  const companyKind = noteKinds[company.kind];
  const placed = inOwnFolder(company, companyKind);
  if (note === company) {
    const rightPath = `${companyFolder('<co>')}/${noteId('<co>', companyKind.part)}.md`;
    return placed ? undefined : `This Company Note belongs at ${rightPath}, in a folder named for it.`;
  }

  const folder = dirname(company.path);
  if (!placed || dirname(note.path) === folder) return undefined;
  return `This Note belongs in its Company's folder, ${folder}/.`;
}

/**
 * Whether a Company Note sits in its own folder: the one `place` would have made it in, so the
 * folder's name gives its id. Builds that id and compares; never takes the id apart.
 */
function inOwnFolder(company: Note, noteKind: NoteKind): boolean {
  const folder = dirname(company.path);
  const slug = basename(folder);
  return folder === companyFolder(slug) && company.id === noteId(slug, noteKind.part);
}

/** The Company Note `note` belongs to, by link fields alone; undefined when a link on the way names no Note of the kind it takes. */
function companyOf(note: Note, notesById: ReadonlyMap<string, Note>, noteKinds: NoteKinds): Note | undefined {
  const noteKind = noteKinds[note.kind];
  const { folder } = noteKind;
  if (folder === 'own') return note;
  // A Note in a flat folder belongs to no Company, whatever its links.
  if ('flat' in folder) return undefined;

  const link = linksOf(note.fields, noteKind).find(({ field }) => field === folder.companyVia);
  const linked = link && notesById.get(link.id);
  if (!linked || linked.kind !== link.kind) return undefined;
  return companyOf(linked, notesById, noteKinds);
}

/** A flat folder, holding every Note of one kind: `job-search/contacts`. */
function flatFolder(name: string): string {
  return `${NOTE_FOLDER}/${name}`;
}

/** The folder of the Company `slug`: its Company Note, and every Note of each opportunity there. */
function companyFolder(slug: string): string {
  return `${NOTE_FOLDER}/companies/${slug}`;
}
