import { basename } from 'node:path';
import { noteKinds } from './kinds/index.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import type { Problem, RuleId, StoreFile } from './types.ts';

/** Find the file's kind; then run every Note rule on it. */
export function checkFile(file: StoreFile): Problem[] {
  if (!file.data.schema) {
    return [problem(file.path, 'schema-missing', 'This file has no schema: line, so its Note kind is unknown.')];
  }
  const noteKind = Object.values(noteKinds).find((kind) => schemaOf(kind.kindId) === file.data.schema);
  if (!noteKind) {
    return [problem(file.path, 'kind-unknown', `schema: ${String(file.data.schema)} names no known Note kind.`)];
  }
  return noteRules.flatMap((rule) => rule(file, noteKind));
}

/** A rule that reads one Note alone, once its kind is known. */
type NoteRule = (file: StoreFile, noteKind: NoteKind) => Problem[];

/**
 * Rules for Notes of any kind; they run in this order.
 * A rule for one kind only, such as the Job opportunity's stage rules,
 * goes in that kind's Zod schema in `src/notes/kinds/` instead.
 */
const noteRules: readonly NoteRule[] = [fieldsMatchSchema, idMatchesFileName, hasHistory];

function fieldsMatchSchema(file: StoreFile, noteKind: NoteKind): Problem[] {
  const issues = noteKind.schema.safeParse(file.data).error?.issues ?? [];
  return issues.map((issue) => problem(file.path, 'field-invalid', `${issue.path.map(String).join('.')}: ${issue.message}`));
}

function idMatchesFileName(file: StoreFile): Problem[] {
  const fileId = basename(file.path, '.md');
  const { id } = file.data;
  if (typeof id !== 'string' || id === fileId) return [];
  return [problem(file.path, 'id-mismatch', `id: ${id} does not match the file name, ${fileId}.`)];
}

function hasHistory(file: StoreFile): Problem[] {
  if (/^## History$/m.test(file.content)) return [];
  return [problem(file.path, 'history-missing', 'This Note has no ## History section.')];
}

/** An error-level Problem: the default for every rule. */
export function problem(path: string, rule: RuleId, message: string): Problem {
  return { path, rule, severity: 'error', message };
}
