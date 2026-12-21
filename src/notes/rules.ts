import { basename } from 'node:path';
import { headingNames, historyDate, historyLines } from './body.ts';
import { noteKinds } from './kinds/note-kinds-roster.ts';
import { schemaOf, type NoteKind } from './note-kind.ts';
import { problem, type Problem } from './problem.ts';
import type { StoreFile } from './store-file.ts';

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
const noteRules: readonly NoteRule[] = [
  fieldsMatchSchema,
  idMatchesFileName,
  requiredSectionsPresent,
  sectionsKnown,
  sectionsOnce,
  sectionsInOrder,
  historyWellFormed,
  historyInOrder
];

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

function requiredSectionsPresent(file: StoreFile, noteKind: NoteKind): Problem[] {
  const found = new Set(headingNames(file.content));
  return noteKind.sections
    .filter((section) => section.required && !found.has(section.name))
    .map((section) => problem(file.path, 'section-missing', `This Note has no ## ${section.name} section, which its kind requires.`));
}

function sectionsKnown(file: StoreFile, noteKind: NoteKind): Problem[] {
  const declared = noteKind.sections.map((section) => section.name);
  return headingNames(file.content)
    .filter((name) => !declared.includes(name))
    .map((name) => {
      const message = `## ${name} is not a section of a ${noteKind.kindId} Note. Its sections: ${declared.join(', ')}.`;
      return problem(file.path, 'section-unknown', message);
    });
}

function sectionsOnce(file: StoreFile, noteKind: NoteKind): Problem[] {
  const names = headingNames(file.content);
  return noteKind.sections
    .filter((section) => names.filter((name) => name === section.name).length > 1)
    .map((section) => {
      const message = `## ${section.name} appears twice; a Note has one ${section.name} section.`;
      return problem(file.path, 'section-unknown', message);
    });
}

function sectionsInOrder(file: StoreFile, noteKind: NoteKind): Problem[] {
  const declared = noteKind.sections.map((section) => section.name);
  const problems: Problem[] = [];
  let latest = { name: '', position: -1 };
  for (const name of headingNames(file.content)) {
    const position = declared.indexOf(name);
    if (position === -1) continue;
    if (position < latest.position) {
      const message = `## ${name} comes after ## ${latest.name}; a ${noteKind.kindId} Note's sections go ${declared.join(', ')}.`;
      problems.push(problem(file.path, 'section-order', message, 'warning'));
    } else {
      latest = { name, position };
    }
  }
  return problems;
}

function historyWellFormed(file: StoreFile): Problem[] {
  return historyLines(file.content)
    .filter((line) => historyDate(line) === undefined)
    .map((line) => problem(file.path, 'history-format', `"${line}" is not a History line: write - YYYY-MM-DD: <text>.`));
}

function historyInOrder(file: StoreFile): Problem[] {
  const problems: Problem[] = [];
  let previous: { line: string; date: Temporal.PlainDate } | undefined;
  for (const line of historyLines(file.content)) {
    const date = historyDate(line);
    if (!date) continue;
    if (previous && Temporal.PlainDate.compare(date, previous.date) < 0) {
      const message = `"${line}" is dated before the line above it, "${previous.line}"; History runs oldest first.`;
      problems.push(problem(file.path, 'history-order', message));
    }
    previous = { line, date };
  }
  return problems;
}
