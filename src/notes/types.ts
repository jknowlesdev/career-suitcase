/**
 * Every rule id a Problem can carry. Code outside this module (the CLI
 * output, the tests, a future git hook) matches on these exact strings,
 * so renaming one is a breaking change.
 */
export const ruleIds = [
  'kind-unknown',
  'name-invalid',
  'id-duplicate',
  'front-matter-invalid',
  'schema-missing',
  'field-invalid',
  'id-mismatch',
  'section-missing',
  'section-unknown',
  'section-order',
  'history-format',
  'history-order'
] as const;

export type RuleId = (typeof ruleIds)[number];

/**
 * One broken rule a check reports, or the reason a create is refused.
 * `path` is relative to the store root, and empty when there is no file.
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

/** One `.md` file read from the Note folder, before any rule runs. */
export interface StoreFile {
  /** Relative to the store root. */
  path: string;
  data: Record<string, unknown>;
  content: string;
}
