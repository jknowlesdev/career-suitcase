import type { z } from 'zod';
import type { KindId, noteKinds } from './kinds/note-kinds-roster.ts';
import type { NoteCandidate } from './note-candidate.ts';
import type { NoteKind } from './note-kind.ts';

/** A Note's fields, typed by its kind's schema. */
type FieldsOf<Kind extends KindId> = z.output<(typeof noteKinds)[Kind]['schema']>;

/**
 * One file that passes its kind's rules: no Problem in it is an error.
 * `Note<'job-opportunity'>` is one kind; `Note` alone is the union of every kind, narrowed by `kind`.
 */
export type Note<Kind extends KindId = KindId> = Kind extends KindId
  ? {
      kind: Kind;
      /** Relative to the store root. */
      path: string;
      id: string;
      fields: FieldsOf<Kind>;
      /** The whole file, as read. */
      text: string;
    }
  : never;

/** A candidate as a Note, once no rule of `noteKind` found an error in it. */
export function toNote(candidate: NoteCandidate, noteKind: NoteKind): Note {
  // The rules passed, so the kind's schema reads these fields, and its id is a string.
  const fields = noteKind.schema.parse(candidate.fields) as { id: string };
  return { kind: noteKind.kindId, path: candidate.path, id: fields.id, fields, text: candidate.text } as Note;
}
