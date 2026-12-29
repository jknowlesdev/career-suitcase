/** One change `save` makes to the store: create a Note, or edit one in place. */
export type Change = CreateChange | EditChange;

/** Create a new Note of the kind `create` names, called `name`. */
export interface CreateChange {
  /** A kind id, as a caller such as the CLI was given it; an unknown one is refused with `kind-unknown`. */
  create: string;
  /**
   * What the Note is named for, kebab-case with no dots: the Company's slug, such as `demo-academy`, or a Contact's `<first>-<last>`.
   *
   * Left out for a kind with a single Note, such as `fit-criteria`, and only then.
   */
  name?: string;
  /**
   * The User's word that tells a later Note from the first of that name: `data-engineer` in `demo-academy.data-engineer.opportunity`.
   *
   * For a kind whose name ends in a word, the word it ends in, which a create needs: a round's category, `screening`.
   */
  word?: string;
}

/** Edit the Note whose Note id `edit` names, in place: every byte the edit doesn't change stays as it was (ADR 0007). */
export interface EditChange {
  /** A Note id, such as `demo-academy.opportunity`. */
  edit: string;
  /**
   * Front-matter fields to set; a field not named stays as it was, unless the Note's kind settles it from the edit,
   * as a Job opportunity's `status`, `applied` and `last_contact` are. A link field takes a Note id, as `load` returns it.
   *
   * A list of links, such as `recruiters`, can't be set: no caller needs it yet.
   */
  set?: Record<string, FieldValue>;
  /**
   * A History line's text, such as `contact: recruiter emailed`; `save` adds it, dated today, after the section's last line.
   *
   * When `set` moves a Job opportunity's `stage`, this is the move's prose: `save` writes the line, tagged with the
   * new stage, with or without it. A `log` that already opens with a stage tag or `contact:` is written as given.
   */
  log?: string;
}

/** A value `set` can write: one YAML scalar. `null` is written empty, never as a placeholder (ADR 0007). */
export type FieldValue = string | number | boolean | null;
