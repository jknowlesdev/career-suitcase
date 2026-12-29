import { z } from 'zod';
import { pipeRows, type WrittenSection } from '../body.ts';
import { NoteBase, schemaOf, type Breach, type NoteKind, type RuleInput } from '../note-kind.ts';
import { NoteLink } from '../note-link.ts';
import { sectionsOf, type Note } from '../note.ts';
import { noteId } from '../placement.ts';
import type { Problem } from '../problem.ts';
import { isQuoted, uncoveredSentences } from '../prose.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** `ready` means the User approved the text. Sending adds a History line, so there is no `sent` date (#92). */
const statuses = ['draft', 'ready', 'sent'] as const;

/** The form's own limit on an answer; blank when it has none. */
const Limit = z.int('must be a whole number above 0').positive('must be a whole number above 0').nullable();

/** A tailored Career answer's front matter: the Zod schema, and as a type the fields it parses to (#92). */
export const CareerAnswer = NoteBase.extend({
  schema: z.literal(schemaOf('career-answer')),
  opportunity: NoteLink,
  question: NoteLink,
  status: z.enum(statuses),
  limit_words: Limit,
  limit_chars: Limit
}).strict();
export type CareerAnswer = z.infer<typeof CareerAnswer>;

/**
 * An answer's length as a form counts the pasted text: the section's text as written, Markdown marks and all,
 * without the blank lines and spaces at its two ends.
 *
 * Characters are UTF-16 code units, as a browser's `maxlength` counts them, so most emoji are 2; a line break is 1,
 * as in a form's text box, however the file ends its lines.
 */
function lengthOf(section: string): { words: number; characters: number } {
  const text = section.replaceAll('\r\n', '\n').trim();
  // A word is a run with no space or line break in it, so `well-tested` is one, and a list's `-` is one too.
  const words = text === '' ? 0 : text.split(/\s+/).length;
  return { words, characters: text.length };
}

function answerWithinLimit({ fields: { status, limit_words, limit_chars }, sections }: RuleInput<CareerAnswer>): Breach[] {
  const answer = sections.get('Answer');
  if (!answer) return [];
  const { words, characters } = lengthOf(answer.text);

  // A draft may run over while it is written.
  const severity = severityAt(status);
  const limits = [
    { field: 'limit_words', limit: limit_words, count: words, unit: 'words' },
    { field: 'limit_chars', limit: limit_chars, count: characters, unit: 'characters' }
  ];
  return limits.flatMap(({ field, limit, count, unit }) => {
    if (typeof limit !== 'number' || count <= limit) return [];
    return [{ rule: 'answer-within-limit', message: `## Answer has ${count} ${unit}, above ${field}, ${limit}.`, severity }];
  });
}

/** An error once the answer is `ready`; a warning while it is a draft. A refused status is absent, so it may not be a draft. */
function severityAt(status: CareerAnswer['status'] | undefined): Problem['severity'] {
  return status === 'draft' ? 'warning' : 'error';
}

function citationBroken(row: number, fault: string, status: CareerAnswer['status'] | undefined): Breach {
  return { rule: 'citation-broken', message: `## Citations row ${row} ${fault}.`, severity: severityAt(status) };
}

/** The `Citations` table's columns, as a new table writes them; a header may give them in any order (#94). */
const columns = ['Passage', 'Posting', 'Facts', 'Story'] as const;

/** A cell of the line between a table's header and its rows, such as `---` or `:--:`. */
const DIVIDER_CELL = /^:?-+:?$/;

/** One row of the `Citations` table. `row` counts from 1 below the header, empty rows included. */
interface Citation {
  row: number;
  passage: string;
  posting: string;
  facts: string;
  /** Whether it has more cells than the header, so its cells may not be under their columns. */
  overflows: boolean;
}

/** The `Citations` table's rows, or why they can't be read. A section with no table holds none. */
function readCitations(sections: ReadonlyMap<string, WrittenSection>): { citations: Citation[] } | { fault: string } {
  const [header, divider, ...rows] = pipeRows(sections.get('Citations')?.text ?? '');
  if (!header) return { citations: [] };
  if (header.length !== columns.length || !columns.every((column) => header.includes(column))) {
    return { fault: `## Citations needs a table with the columns ${columns.join(', ')}; its header is ${header.join(', ')}.` };
  }
  if (divider?.length !== header.length || !divider.every((cell) => DIVIDER_CELL.test(cell))) {
    return { fault: '## Citations needs a line such as | --- | --- | --- | --- | under its table\'s header.' };
  }

  const citations = rows.map((cells, index) => {
    const under = (column: (typeof columns)[number]) => cells[header.indexOf(column)] ?? '';
    return {
      row: index + 1,
      passage: under('Passage'),
      posting: under('Posting'),
      facts: under('Facts'),
      overflows: cells.length > header.length
    };
  });
  // An empty row, as a table being written may have, cites nothing.
  return { citations: citations.filter((_, index) => rows[index]?.some((cell) => cell !== '')) };
}

/** Every block a quote of the opportunity's Job postings may sit in: all they hold under their headings but History, the User's own lines. */
function postingBlocks(opportunity: string, notesById: ReadonlyMap<string, Note>): string[] {
  return [...notesById.values()]
    .filter((note) => note.kind === 'job-posting' && note.fields.opportunity === opportunity)
    .flatMap((posting) => [...sectionsOf(posting)])
    .filter(([name]) => name !== 'History')
    .flatMap(([, { blocks }]) => blocks);
}

/** Reads each row's posting quote against the opportunity's Job postings, which only the whole store holds. */
function postingQuotesBroken(
  { status, opportunity }: CareerAnswer,
  notesById: ReadonlyMap<string, Note>,
  sections: ReadonlyMap<string, WrittenSection>
): Breach[] {
  // A link to no Note, or to one of another kind, has its own Problem.
  if (notesById.get(opportunity)?.kind !== 'job-opportunity') return [];
  // So does a table or a row that can't be read.
  const read = readCitations(sections);
  if ('fault' in read) return [];
  const blocks = postingBlocks(opportunity, notesById);

  return read.citations.flatMap(({ row, posting, overflows }) => {
    // A blank cell: the passage answers nothing in the posting.
    if (overflows || posting === '' || isQuoted(blocks, posting)) return [];
    const fault = `quotes "${posting}", which is in none of the Job postings of [[${opportunity}]] (one with an error Problem is not read)`;
    return [citationBroken(row, fault, status)];
  });
}

/** `citation-broken` for each row's passage and facts, then `sentence-uncovered` for each `Answer` sentence no passage covers. */
function answerCitations({ fields: { status }, sections, headings }: RuleInput<CareerAnswer>): Breach[] {
  // Written twice, neither is the table, and the doubled section has its own Problem.
  if (headings.includes('Citations') && !sections.has('Citations')) return [];
  // A missing Answer has its own Problem; no passage is judged against it.
  const blocks = sections.get('Answer')?.blocks;
  const read = readCitations(sections);
  // A table that can't be read is one Problem, not one more for every sentence.
  if ('fault' in read) return [{ rule: 'citation-broken', message: read.fault, severity: severityAt(status) }];

  const broken = read.citations.flatMap(({ row, passage, facts, overflows }) => {
    const faults: string[] = [];
    if (overflows) {
      faults.push('has more cells than the header; write a | inside a cell as \\|');
    } else {
      if (passage === '') faults.push('has no passage');
      else if (blocks && !isQuoted(blocks, passage)) faults.push(`quotes "${passage}", which is not in ## Answer`);
      // Until phase "Banks" (#116) builds the Fact bank, any text is a fact id.
      if (facts === '') faults.push('names no fact');
    }
    return faults.map((fault) => citationBroken(row, fault, status));
  });

  // Only a warning: a greeting is a sentence too, and the User judges which sentences claim something.
  const passages = read.citations.map(({ passage }) => passage);
  const uncovered = uncoveredSentences(blocks ?? [], passages).map((sentence): Breach => {
    const message = `No ## Citations row covers this ## Answer sentence: "${sentence}".`;
    return { rule: 'sentence-uncovered', message, severity: 'warning' };
  });

  return [...broken, ...uncovered];
}

export const careerAnswer = {
  kindId: 'career-answer',
  schema: CareerAnswer,
  part: 'answer',
  folder: { companyVia: 'opportunity' },
  namedByPrefix: true,
  // Named for the question it answers, `demo-academy.answer.cover-letter`; until #116, any slug.
  endingWord: z.string('must be the Career question it answers, such as cover-letter'),
  initial({ name, word }) {
    return {
      opportunity: noteId(name, jobOpportunity.part),
      // The Career question kind is not built yet (#116); its ids are taken to read `<slug>.question`.
      // `save` refuses a create with no word, so it is never the empty one.
      question: noteId(word ?? '', 'question'),
      status: 'draft',
      limit_words: null,
      limit_chars: null
    };
  },
  rules: (note: RuleInput<CareerAnswer>) => [...answerWithinLimit(note), ...answerCitations(note)],
  storeRules: postingQuotesBroken,
  // Until the Career question kind exists (#116), `question` is checked only for its Note link form.
  links: { opportunity: 'job-opportunity', question: null },
  sections: [
    { name: 'Asked', required: false },
    // The text exactly as sent, with no markers.
    { name: 'Answer', required: true },
    { name: 'Citations', required: false },
    { name: 'History', required: true }
  ]
} satisfies NoteKind;
