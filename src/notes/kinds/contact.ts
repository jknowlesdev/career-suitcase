import { z } from 'zod';
import { NonBlankText, NoteBase, schemaOf, type NoteKind } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';

/** A phone number in international form: `+`, the country code, then groups of digits with single spaces between (ITU-T E.123). */
const INTERNATIONAL_PHONE = /^\+\d+(?: \d+)*$/;

/** Also covers an unquoted `+15550100199`, which YAML reads as a number. */
const PHONE_MESSAGE = 'must be in international form, such as +1 555 010 0199';

/**
 * A Contact's front matter: the Zod schema, and as a type the fields it parses to.
 *
 * It has no lifecycle, so no `status`, and no role: the role lives on the link to it (#90).
 */
export const Contact = NoteBase.extend({
  schema: z.literal(schemaOf('contact')),
  name: NonBlankText,
  title: z.string().nullable(),
  company: NoteLink.nullable(),
  agency: z.string().nullable(),
  email: z.email('must be an email address, such as dana@demo-academy.example').nullable(),
  phone: z.string(PHONE_MESSAGE).regex(INTERNATIONAL_PHONE, PHONE_MESSAGE).nullable(),
  linkedin_url: z.httpUrl('must be a full URL, such as https://www.linkedin.example/in/dana-example').nullable()
}).strict();
export type Contact = z.infer<typeof Contact>;

export const contact = {
  kindId: 'contact',
  schema: Contact,
  part: 'contact',
  folder: { flat: 'contacts' },
  // Tells a second person of the same name apart: `dana-example.acme.contact`.
  takesWord: true,
  initial({ name }) {
    // The slug stands in for the display name until the User writes it.
    return { name, title: null, company: null, agency: null, email: null, phone: null, linkedin_url: null };
  },
  links: { company: 'company' },
  sections: [
    { name: 'Remarks', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
