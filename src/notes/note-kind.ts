import { z } from 'zod';
import type { HistoryLine, WrittenSection } from './body.ts';
import type { EditChange } from './change.ts';
import type { KindId } from './kinds/note-kinds-roster.ts';
import type { Note } from './note.ts';
import type { Problem } from './problem.ts';

/** The `schema:` value a Note of this kind carries, its exact text kept in the type. The one place the version is written. */
export function schemaOf<Id extends KindId>(kindId: Id): `${Id}/v1` {
  return `${kindId}/v1`;
}

/** The fields every Note carries. Each kind's schema extends it, narrowing `schema` to its own value (ADR 0007); a kind with a lifecycle adds its `status`. */
export const NoteBase = z.object({
  schema: z.string(),
  id: z.string()
});

/** The folder a kind's Notes sit in, as data `placement.ts` reads. */
export type FolderRule = (
  /** A folder of its own, one per Company: the Company Note's rule. */
  | 'own'
  /** The Company's folder, found by following this link field, straight to the Company or through another Note. */
  | { companyVia: string }
  /** One folder for every Note of the kind, of this name, whatever the Note links: the Contact's rule. */
  | { flat: string }
  /** The Note folder itself, for a kind with exactly one Note: its id is its part alone, so a create takes no name. Fit criteria's rule. */
  | 'single'
);

/** What a kind's own rules read: one file's fields, sections and History, holding only what no other rule has reported. */
export interface RuleInput<Fields = Record<string, unknown>> {
  /**
   * The fields the schema accepted, as the file writes them: a link field still holds its Note link.
   * One the schema refused, or one left out, is absent, so a rule never judges it a second time.
   */
  fields: Partial<Fields>;
  /** What is under each `##` heading, by its name; a section missing or written twice is absent. */
  sections: ReadonlyMap<string, WrittenSection>;
  /** The name of each `##` heading, as written, so a rule can tell a section written twice from a missing one. */
  headings: readonly string[];
  /** History's lines, oldest first; undefined when History is missing, written twice, has a malformed line or is out of order. */
  history: readonly HistoryLine[] | undefined;
}

/** A rule of one kind that a file breaks; the notes module adds which file. An error unless it says warning. */
export type Breach = Pick<Problem, 'rule' | 'message'> & Partial<Pick<Problem, 'severity'>>;

/** What an edit writes: the fields to set, and the History line's text. */
export type EditWrites = Pick<EditChange, 'set' | 'log'>;

/** What a kind's `settle` reads: a Note as it is before an edit, the edit asked for, and the date. */
export interface SettleInput {
  /** The front matter as the file writes it: a link field still holds its Note link. */
  fields: Record<string, unknown>;
  /** History's lines, oldest first, before the edit adds one. */
  history: readonly HistoryLine[];
  edit: EditWrites;
  today: string;
}

/** The shape every Note kind fills. The notes module reads only this. */
export interface NoteKind {
  /** The kind id, written in each Note as `schema: <kind id>/v1`. */
  kindId: KindId;
  /** The fields and the kind's snapshot rules. */
  schema: z.ZodType;
  /**
   * The part that ends a Note's name, such as `opportunity` in `demo-academy.opportunity`, before any number or `endingWord`;
   * a `single` kind's whole name.
   */
  part: 'company' | 'opportunity' | 'posting' | 'round' | 'answer' | 'contact' | 'fit-criteria';
  /** The folder its Notes sit in. */
  folder: FolderRule;
  /** Whether a create may add a word of the User's before the part, to tell a later Note from the first. */
  takesWord?: boolean;
  /** Whether a create names it by its Job opportunity's prefix, `<co>[.<word>]`, rather than by one slug. */
  namedByPrefix?: boolean;
  /**
   * Whether Notes of one name are numbered. With `true`, the first has no number and the next is `.2`,
   * as a repost's Job posting is; with `'from-1'`, every one has a number, as an Interview round does.
   */
  numbered?: boolean | 'from-1';
  /**
   * For a kind whose name ends in a word, such as a round's category in `demo-academy.round.1.screening`:
   * the words it takes, its message saying which. A create of such a kind needs one.
   */
  endingWord?: z.ZodType<string>;
  /** The fields a new Note starts with, besides `schema` and `id`; `word` is the create's, when it takes one. */
  initial(options: { name: string; word?: string | undefined; today: string }): Record<string, unknown>;
  /** The tag on a new Note's first History line, `- <today>: <tag>: created`; without one, `- <today>: created`. */
  initialHistoryTag?: string;
  /** What its schema can't report: a field read against another, a section or History, and any warning. */
  rules?(note: RuleInput): Breach[];
  /**
   * The rules that read this kind's Note against the rest of the store, such as `stage-behind-rounds`.
   *
   * `fields` are the Note's own, which passed its kind's rules; a link field holds the Note id it links.
   * `sections` are its own too, what is under each `##` heading.
   */
  storeRules?(fields: Record<string, unknown>, notesById: ReadonlyMap<string, Note>, sections: ReadonlyMap<string, WrittenSection>): Breach[];
  /**
   * The edit `save` writes: the one asked for, plus what follows from it, such as the `status` a new `stage` takes.
   *
   * A value the caller set stays as asked, for the rules to judge.
   */
  settle?(input: SettleInput): EditWrites;
  /** Keys worked out each time they are read, such as `quiet`, so no Note stores one. */
  derived?: readonly string[];
  /**
   * Each link field, by name, with the kind of Note it links; its schema is `NoteLink`.
   *
   * `null` is a link checked for its form alone, never against the store, such as `question` until its kind exists (#116).
   */
  links?: Readonly<Record<string, KindId | null>>;
  /** The body's `##` sections, in order. Always ends with `History`, required. */
  sections: readonly Section[];
}

/** One `##` section a kind declares. An optional section may be empty or deleted. */
export interface Section {
  name: string;
  required: boolean;
  /** What a new Note holds under the heading, such as `###` headings to write under; no rule checks it. */
  startingText?: string;
}
