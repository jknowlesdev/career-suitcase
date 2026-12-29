// The field schemas more than one Note kind uses; a link field's is `NoteLink` (`note-link.ts`), a pay field's is in `pay.ts`.
import { z } from 'zod';

/** Text a field must have, such as a display name. */
export const NonBlankText = z.string().regex(/\S/, 'must not be blank');

/** A date as YYYY-MM-DD that exists. */
export const CalendarDate = z.iso.date('must be a date written YYYY-MM-DD');

/** A full web address: http or https, on a real domain. */
export const WebUrl = z.httpUrl('must be a full URL, such as https://demo-academy.example');
