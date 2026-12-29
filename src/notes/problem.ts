/**
 * Every rule id a Problem can carry. Code outside this module (the CLI
 * output, the tests, a future git hook) matches on these exact strings,
 * so renaming one is a breaking change.
 */
export const ruleIds = [
  'kind-unknown',
  'name-invalid',
  'id-duplicate',
  'id-unknown',
  'front-matter-invalid',
  'schema-missing',
  'field-invalid',
  'id-mismatch',
  'link-form',
  'link-unresolved',
  'link-wrong-kind',
  'note-misplaced',
  'section-missing',
  'section-unknown',
  'section-order',
  'history-format',
  'history-order',
  'path-unknown',
  'stage-known',
  'derived-not-stored',
  'status-matches-stage',
  'close-reason-known',
  'reason-required',
  'stage-in-history',
  'applied-matches-history',
  'last-contact-matches-history',
  'pay-range-order',
  'round-date-status',
  'stage-behind-rounds',
  'answer-within-limit',
  'citation-broken',
  'sentence-uncovered'
] as const;

export type RuleId = (typeof ruleIds)[number];

/**
 * One broken rule a check reports, or the reason a create is refused.
 * `path` is relative to the store root, and empty when there is no file;
 * for `path-unknown`, it is the path `load` was given.
 */
export interface Problem {
  path: string;
  rule: RuleId;
  severity: 'error' | 'warning';
  message: string;
}

/** A Problem; an error unless the rule says warning. */
export function problem(path: string, rule: RuleId, message: string, severity: Problem['severity'] = 'error'): Problem {
  return { path, rule, severity, message };
}
