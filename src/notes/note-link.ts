// A link field's two forms (ADR 0007): the file holds a Note link, `"[[demo-academy.company]]"`; callers see its Note id.
import { Scalar } from 'yaml';
import { z } from 'zod';
import type { FieldValue } from './change.ts';
import type { KindId } from './kinds/note-kinds-roster.ts';
import type { NoteKind } from './note-kind.ts';
import type { RuleId } from './problem.ts';

/** A Note link: one Note id in double brackets, with no `|alias`. */
const NOTE_LINK = /^\[\[([^[\]|]+)\]\]$/;

/**
 * The schema of a link field: takes a Note link, and parses to its Note id. The kind also names the field in its `links`.
 *
 * A link that may be blank is `NoteLink.nullable()`; a list of links, empty when there is none, is `z.array(NoteLink)`.
 *
 * A blank or missing field is `field-invalid`; any other value that isn't a Note link is `link-form`.
 */
export const NoteLink = z.unknown().transform((value, context): string => {
  if (value === undefined || value === null) {
    const message = value === null ? 'must not be blank' : 'is missing: every key is always present';
    context.addIssue({ code: 'custom', message });
    return z.NEVER;
  }

  const id = typeof value === 'string' ? NOTE_LINK.exec(value)?.[1] : undefined;
  if (id === undefined) {
    const message = 'must be a Note link in quotes, such as "[[demo-academy.company]]"';
    context.addIssue({ code: 'custom', message, params: { rule: 'link-form' satisfies RuleId } });
    return z.NEVER;
  }
  return id;
});

/**
 * Each link in a Note's `fields` that the store is checked for: the field, the Note id it links, and the kind that Note must be.
 *
 * A list of links gives one entry for each; a blank field or an empty list links nothing.
 *
 * A link checked for its form alone is left out.
 */
export function linksOf(fields: object, noteKind: NoteKind): { field: string; id: string; kind: KindId }[] {
  const values = new Map<string, unknown>(Object.entries(fields));
  return Object.entries(noteKind.links ?? {}).flatMap(([field, kind]) => {
    if (kind === null) return [];
    const value = values.get(field);
    const ids: unknown[] = Array.isArray(value) ? value : [value];
    return ids.filter((id) => typeof id === 'string').map((id) => ({ field, id, kind }));
  });
}

/**
 * `fields` as the file holds them: each Note id in the kind's link fields, alone or in a list, becomes a Note link.
 *
 * Scalar values in give scalar values out, which is all an edit's `set` takes.
 */
export function withNoteLinks(fields: Record<string, FieldValue>, noteKind: NoteKind): Record<string, FieldValue | Scalar>;
export function withNoteLinks(fields: Record<string, unknown>, noteKind: NoteKind): Record<string, unknown>;
export function withNoteLinks(fields: Record<string, unknown>, noteKind: NoteKind): Record<string, unknown> {
  const written = { ...fields };
  for (const field of Object.keys(noteKind.links ?? {})) {
    const value = written[field];
    if (typeof value === 'string') written[field] = noteLink(value);
    if (Array.isArray(value)) written[field] = value.map((id) => noteLink(String(id)));
  }
  return written;
}

/** A Note link to `id`, in double quotes: without them, YAML reads `[[id]]` as a nested list. */
function noteLink(id: string): Scalar {
  const link = new Scalar(`[[${id}]]`);
  link.type = Scalar.QUOTE_DOUBLE;
  return link;
}
