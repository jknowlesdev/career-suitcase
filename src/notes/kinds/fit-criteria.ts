import { z } from 'zod';
import { NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';

/**
 * The Fit criteria's front matter: the Zod schema, and as a type the fields it parses to.
 *
 * It holds no field of its own, so no `status`: there is one Note, and it is always current.
 * What a role must clear is in its sections (#108).
 */
export const FitCriteria = NoteBase.extend({
  schema: z.literal(schemaOf('fit-criteria'))
}).strict();
export type FitCriteria = z.infer<typeof FitCriteria>;

export const fitCriteria = {
  kindId: 'fit-criteria',
  schema: FitCriteria,
  part: 'fit-criteria',
  folder: 'single',
  initial() {
    return {};
  },
  // By reason, as a root's `close_reason` names them: a role skipped for `pay` points at Pay.
  sections: [
    { name: 'Role fit', required: false },
    { name: 'Pay', required: false },
    { name: 'Location', required: false },
    { name: 'Company', required: false },
    { name: 'Past decisions', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
