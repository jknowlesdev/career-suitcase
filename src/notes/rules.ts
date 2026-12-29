import { basename } from 'node:path';
import { sectionTexts } from './body.ts';
import { kindOfSchema } from './kinds/note-kinds-roster.ts';
import { readCandidate, type NoteCandidate } from './note-candidate.ts';
import type { NoteKind } from './note-kind.ts';
import { toNote, type Note } from './note.ts';
import { problem, type Problem, type RuleId } from './problem.ts';

/** One file as a Note, or, with no `note`, the Problems that keep it from being one. */
export interface CheckedFile {
  note?: Note;
  problems: Problem[];
}

/**
 * Whether the file at `path`, holding `text`, is a Note: read its front matter, find its kind,
 * and run every Note rule on it. `note` is there only when no Problem is an error;
 * `problems` holds every Problem, warnings included. Checks this one file alone.
 */
export function checkFile(path: string, text: string): CheckedFile {
  const { candidate, problems: unreadable } = readCandidate(path, text);
  if (!candidate) return { problems: unreadable };

  const { schema } = candidate.fields;
  if (!schema) {
    const message = 'This file has no schema: line, so its Note kind is unknown.';
    return { problems: [problem(path, 'schema-missing', message)] };
  }
  const noteKind = kindOfSchema(schema);
  if (!noteKind) {
    const message = `schema: ${String(schema)} names no known Note kind.`;
    return { problems: [problem(path, 'kind-unknown', message)] };
  }

  const problems = noteRules.flatMap((rule) => rule(candidate, noteKind));
  if (problems.some(({ severity }) => severity === 'error')) return { problems };
  return { note: toNote(candidate, noteKind), problems };
}

/** A rule that reads one candidate alone, once its kind is known. */
type NoteRule = (candidate: NoteCandidate, noteKind: NoteKind) => Problem[];

/**
 * Rules for Notes of any kind; they run in this order.
 * A rule for one kind only, such as the Job opportunity's stage rules,
 * goes in that kind's module in `src/notes/kinds/` instead: in its Zod
 * schema when it reads one value, else in its `rules`, which run last.
 */
const noteRules: readonly NoteRule[] = [
  fieldsMatchSchema,
  derivedNotStored,
  idMatchesFileName,
  requiredSectionsPresent,
  sectionsKnown,
  sectionsOnce,
  sectionsInOrder,
  historyWellFormed,
  historyInOrder,
  kindOwnRules
];

/** The name of each top-level `##` section, in order, as written. */
function sectionNames(candidate: NoteCandidate): string[] {
  return candidate.headings.map((heading) => heading.name);
}

/** The kind's schema on every key but its derived ones: a stored one has its own rule, so it isn't also an unknown key. */
function schemaIssues(candidate: NoteCandidate, noteKind: NoteKind) {
  const stored = Object.entries(candidate.fields).filter(([key]) => !noteKind.derived?.includes(key));
  return noteKind.schema.safeParse(Object.fromEntries(stored)).error?.issues ?? [];
}

function fieldsMatchSchema(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  return schemaIssues(candidate, noteKind).map((issue) => {
    // An issue with the whole front matter, such as an unknown key, has no path.
    const message = [issue.path.map(String).join('.'), issue.message].filter(Boolean).join(': ');
    // A schema can name the rule its issue breaks, as `NoteLink` does.
    const rule: RuleId = (issue.code === 'custom' && issue.params?.rule) || 'field-invalid';
    return problem(candidate.path, rule, message);
  });
}

function derivedNotStored(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  return (noteKind.derived ?? [])
    .filter((key) => Object.hasOwn(candidate.fields, key))
    .map((key) => {
      const message = `${key} is worked out when the Note is read; delete the line.`;
      return problem(candidate.path, 'derived-not-stored', message);
    });
}

function idMatchesFileName(candidate: NoteCandidate): Problem[] {
  const fileId = basename(candidate.path, '.md');
  const { id } = candidate.fields;
  if (typeof id !== 'string' || id === fileId) return [];
  return [problem(candidate.path, 'id-mismatch', `id: ${id} does not match the file name, ${fileId}.`)];
}

function requiredSectionsPresent(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  const found = new Set(sectionNames(candidate));
  return noteKind.sections
    .filter((section) => section.required && !found.has(section.name))
    .map((section) => problem(candidate.path, 'section-missing', `This Note has no ## ${section.name} section, which its kind requires.`));
}

function sectionsKnown(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  const declared = noteKind.sections.map((section) => section.name);
  return sectionNames(candidate)
    .filter((name) => !declared.includes(name))
    .map((name) => {
      const message = `## ${name} is not a section of a ${noteKind.kindId} Note. Its sections: ${declared.join(', ')}.`;
      return problem(candidate.path, 'section-unknown', message);
    });
}

function sectionsOnce(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  const names = sectionNames(candidate);
  return noteKind.sections
    .filter((section) => names.filter((name) => name === section.name).length > 1)
    .map((section) => {
      const message = `## ${section.name} appears twice; a Note has one ${section.name} section.`;
      return problem(candidate.path, 'section-unknown', message);
    });
}

function sectionsInOrder(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  const declared = noteKind.sections.map((section) => section.name);
  const problems: Problem[] = [];
  let latest = { name: '', position: -1 };
  for (const name of sectionNames(candidate)) {
    const position = declared.indexOf(name);
    if (position === -1) continue;
    if (position < latest.position) {
      const message = `## ${name} comes after ## ${latest.name}; a ${noteKind.kindId} Note's sections go ${declared.join(', ')}.`;
      problems.push(problem(candidate.path, 'section-order', message, 'warning'));
    } else {
      latest = { name, position };
    }
  }
  return problems;
}

function historyWellFormed(candidate: NoteCandidate): Problem[] {
  return candidate.history
    .filter(({ date }) => !date)
    .map(({ text }) => problem(candidate.path, 'history-format', `"${text}" is not a History line: write - YYYY-MM-DD: <text>.`));
}

function historyInOrder(candidate: NoteCandidate): Problem[] {
  const problems: Problem[] = [];
  let previous: { text: string; date: Temporal.PlainDate } | undefined;
  for (const { text, date } of candidate.history) {
    if (!date) continue;
    if (previous && Temporal.PlainDate.compare(date, previous.date) < 0) {
      const message = `"${text}" is dated before the line above it, "${previous.text}"; History runs oldest first.`;
      problems.push(problem(candidate.path, 'history-order', message));
    }
    previous = { text, date };
  }
  return problems;
}

/** The kind's own `rules`, given only the fields, sections and History that no rule above reports, so one broken thing is one Problem. */
function kindOwnRules(candidate: NoteCandidate, noteKind: NoteKind): Problem[] {
  const refused = new Set<PropertyKey | undefined>(schemaIssues(candidate, noteKind).map(({ path }) => path[0]));
  const fields = Object.fromEntries(Object.entries(candidate.fields).filter(([key]) => !refused.has(key)));
  const sections = sectionTexts(candidate.body, candidate.headings);
  const breaches = noteKind.rules?.({ fields, sections, headings: sectionNames(candidate), history: wholeHistory(candidate) }) ?? [];
  return breaches.map(({ rule, message, severity }) => problem(candidate.path, rule, message, severity));
}

/** The candidate's History lines; undefined unless there is one History section, every line well formed and in order. */
function wholeHistory(candidate: NoteCandidate): NoteCandidate['history'] | undefined {
  const sections = sectionNames(candidate).filter((name) => name === 'History');
  const broken = [...historyWellFormed(candidate), ...historyInOrder(candidate)];
  return sections.length === 1 && broken.length === 0 ? candidate.history : undefined;
}
