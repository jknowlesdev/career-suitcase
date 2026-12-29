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

/** A number at the start of what follows a stem: all of it, or all up to the next dot. */
const LEADING_NUMBER = /^(\d+)(?:\.|$)/;

/** What `place` reads of the store, as the batch so far has made it. */
export interface StoreSoFar {
  /** Every Note a create can link, by Note id. */
  notesById: ReadonlyMap<string, Note>;
  /** The path of every Markdown file in the Note folder, a Note or not: a file that fails its check still has its name. */
  paths: readonly string[];
}

/** Where a new Note goes: its folder, relative to the store root, and its id. */
export interface Placement {
  folder: string;
  id: string;
}

/** A link a new Note needs for its folder, to a Note that isn't there. */
export interface MissingOwner {
  missing: { field: string; id: string; kind: KindId };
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
 * `fields` are the new Note's first fields.
 *
 * A kind with a single Note reads neither `name` nor `word`.
 *
 * A kind with a flat folder takes no folder from `name`, such as a Contact's `dana-example`.
 *
 * A Note linked straight to a Company, or a Company itself, is named for it, so `name` is the
 * Company's slug. A part of a Job opportunity goes where that opportunity sits, found by its link,
 * since its `name` is never taken apart.
 */
export function place(
  noteKind: NoteKind,
  { name, word, fields }: { name: string; word: string | undefined; fields: object },
  { notesById, paths }: StoreSoFar,
  noteKinds: NoteKinds
): Placement | MissingOwner {
  const { folder: rule } = noteKind;
  if (rule === 'single') return { folder: NOTE_FOLDER, id: noteKind.part };

  // A word tells this Note from another of its name, before the part; a kind's `endingWord` goes last instead.
  let id = noteId(name, noteKind.part, noteKind.endingWord ? undefined : word);
  if (noteKind.numbered) {
    const number = nextNumber(id, paths.map((path) => basename(path, '.md')));
    if (number > 1 || noteKind.numbered === 'from-1') id = `${id}.${number}`;
  }
  if (noteKind.endingWord) id = `${id}.${word}`;
  if (typeof rule === 'object' && 'flat' in rule) return { folder: flatFolder(rule.flat), id };

  const link = folderLink(noteKind, fields);
  if (!link || noteKinds[link.kind].folder === 'own') return { folder: companyFolder(name), id };
  const owner = notesById.get(link.id);
  return owner ? { folder: dirname(owner.path), id } : { missing: link };
}

/**
 * Why `note` is in the wrong folder, as one sentence; undefined when it is in the right one, or when
 * there is no right one to compare it with: its links lead to no Company, or to a misplaced one.
 * The link's Problem, or the Company's, says why, so one broken thing is reported once.
 *
 * A kind with a flat folder has one right folder, whatever its links.
 *
 * A kind with a single Note has one right path, so a second Note of it, under another name in the
 * right folder, is reported too.
 *
 * `notesById` is every Note in the store but those that share an id, since a link to one leads to no one folder.
 */
export function misplacement(note: Note, notesById: ReadonlyMap<string, Note>, noteKinds: NoteKinds): string | undefined {
  const { folder: rule, part } = noteKinds[note.kind];
  if (rule === 'single') {
    const rightPath = `${NOTE_FOLDER}/${part}.md`;
    return note.path === rightPath ? undefined : `The store has one ${note.kind} Note, at ${rightPath}.`;
  }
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
 * folder's name gives its id.
 *
 * Builds that id and compares; never takes the id apart.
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
  // A single Note, or one in a flat folder, belongs to no Company, whatever its links.
  if (folder === 'single' || 'flat' in folder) return undefined;

  const link = folderLink(noteKind, note.fields);
  const linked = link && notesById.get(link.id);
  if (!linked || linked.kind !== link.kind) return undefined;
  return companyOf(linked, notesById, noteKinds);
}

/**
 * One more than the highest number `ids` use straight after `stem`: 1 when none does, so a gap is never filled.
 *
 * A `stem` on its own is number 1. More may follow a number, as a round's category does.
 */
function nextNumber(stem: string, ids: readonly string[]): number {
  const numbers = ids.map((id) => {
    if (id === stem) return 1;
    if (!id.startsWith(`${stem}.`)) return 0;
    return Number(LEADING_NUMBER.exec(id.slice(stem.length + 1))?.[1] ?? 0);
  });
  return numbers.reduce((highest, number) => Math.max(highest, number), 0) + 1;
}

/** The link in `fields` that leads to the Note's Company; undefined when the folder rule follows none, or the link is blank. */
function folderLink(noteKind: NoteKind, fields: object): MissingOwner['missing'] | undefined {
  const { folder } = noteKind;
  if (typeof folder !== 'object' || !('companyVia' in folder)) return undefined;
  return linksOf(fields, noteKind).find(({ field }) => field === folder.companyVia);
}

/** A flat folder, holding every Note of one kind: `job-search/contacts`. */
function flatFolder(name: string): string {
  return `${NOTE_FOLDER}/${name}`;
}

/** The folder of the Company `slug`: its Company Note, and every Note of each opportunity there. */
function companyFolder(slug: string): string {
  return `${NOTE_FOLDER}/companies/${slug}`;
}
