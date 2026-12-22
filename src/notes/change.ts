/** One change `save` makes to the store: create a Note, or edit one in place. */
export type Change = CreateChange | EditChange;

/** Create a new Note of the kind `create` names, called `name`. */
export interface CreateChange {
  /** A kind id, as a caller such as the CLI was given it; an unknown one is refused with `kind-unknown`. */
  create: string;
  /** Kebab-case parts joined by dots, such as `demo-academy` or `demo-academy.2`. */
  name: string;
}

/** Edit the Note whose Note id `edit` names, in place: every byte the edit doesn't change stays as it was (ADR 0007). */
export interface EditChange {
  /** A Note id, such as `demo-academy.opportunity`. */
  edit: string;
  /** Front-matter fields to set; a field not named stays as it was. */
  set?: Record<string, FieldValue>;
  /** A History line's text, such as `applied: sent the application`; `save` adds it, dated today, after the section's last line. */
  log?: string;
}

/** A value `set` can write: one YAML scalar. `null` is written empty, never as a placeholder (ADR 0007). */
export type FieldValue = string | number | boolean | null;
