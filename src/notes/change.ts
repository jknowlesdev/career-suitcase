/**
 * One change `save` makes to the store. Editing a Note lands with
 * [`save` edits a Note in place (#120)](https://github.com/jknowlesdev/career-suitcase/issues/120).
 */
export type Change = CreateChange;

/** Create a new Note of the kind `create` names, called `name`. */
export interface CreateChange {
  /** A kind id, as a caller such as the CLI was given it; an unknown one is refused with `kind-unknown`. */
  create: string;
  /** Kebab-case parts joined by dots, such as `demo-academy` or `demo-academy.2`. */
  name: string;
}
