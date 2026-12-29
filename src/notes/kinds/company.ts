import { z } from 'zod';
import { NonBlankText, NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';

/** A Company's front matter: the Zod schema, and as a type the fields it parses to. It has no lifecycle, so no `status` (#89). */
export const Company = NoteBase.extend({
  schema: z.literal(schemaOf('company')),
  name: NonBlankText,
  website: z.httpUrl('must be a full URL, such as https://demo-academy.example').nullable()
}).strict();
export type Company = z.infer<typeof Company>;

export const company = {
  kindId: 'company',
  schema: Company,
  part: 'company',
  folder: 'own',
  initial({ name }) {
    // The slug stands in for the display name until the User writes it.
    return { name, website: null };
  },
  sections: [
    { name: 'Research', required: true },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
