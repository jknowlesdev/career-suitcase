// The field schemas more than one Note kind uses, and the warning for a field left blank; a link field's schema is
// `NoteLink` (`note-link.ts`), a pay field's is in `pay.ts`.
import { z } from 'zod';
import type { Breach, RuleInput } from './note-kind.ts';

/** Text with something in it, such as a display name; a field not known yet is empty (null), never a blank string (ADR 0007). */
export const NonBlankText = z.string().regex(/\S/, 'must not be blank');

/**
 * The rule that warns, as `field-invalid`, for each of these fields left blank.
 *
 * They are never meant to be blank, but a new Note has none of them yet, since a create asks for no field.
 * So each one's schema takes null, as a schema's Problems are errors, and this rule asks for the value.
 */
export function fieldsFilled(fieldNames: readonly string[]) {
  return ({ fields }: RuleInput): Breach[] => fieldNames
    .filter((field) => fields[field] === null)
    .map((field) => ({ rule: 'field-invalid', severity: 'warning', message: `${field}: is blank; fill it in.` }));
}

/** A date as YYYY-MM-DD that exists. */
export const CalendarDate = z.iso.date('must be a date written YYYY-MM-DD');

/** A full web address: http or https, on a real domain. */
export const WebUrl = z.httpUrl('must be a full URL, such as https://demo-academy.example');
