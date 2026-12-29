// Reads and writes a Note's body text: its `##` sections, the blocks in them and its History lines.
import type { fromMarkdown } from 'mdast-util-from-markdown';

/** The parsed top level of a file's text. Read-only: never stringify it (ADR 0007). */
type MarkdownNodes = ReturnType<typeof fromMarkdown>['children'];

type HeadingNode = Extract<MarkdownNodes[number], { type: 'heading' }>;

/** A stretch of text, by its start and end offsets. */
export interface Span {
  start: number;
  end: number;
}

/** A top-level `##` heading in a Note's body: its name as written, and its start and end offsets in the body. */
export interface Heading {
  name: string;
  start: number;
  end: number;
}

/**
 * Each top-level `##` heading among `nodes`, the parsed top level of `text`,
 * with offsets into the body, which starts at `bodyStart` in `text`.
 *
 * Only a `#`-style heading counts: a line underlined with `---` (a pasted email's
 * signature) stays body text. A `##` inside a code fence, list or quote is not
 * a heading here, so a pasted email's `##` is not a section.
 */
export function bodyHeadings(nodes: MarkdownNodes, text: string, bodyStart: number): Heading[] {
  return nodes.flatMap((node) => {
    if (node.type !== 'heading' || node.depth !== 2) return [];

    const start = node.position?.start.offset ?? 0;
    // Only a heading that starts with `#` is a section. Skip a line underlined with `---`: the parser makes it a heading too.
    if (text[start] !== '#') return [];

    const words = wordsOf(node);
    const end = node.position?.end.offset ?? text.length;
    return [{ name: text.slice(words.start, words.end), start: start - bodyStart, end: end - bodyStart }];
  });
}

/** Where a heading's words sit in the parsed text, between the marks that make it a heading; an empty span when it has none. */
function wordsOf(heading: HeadingNode): Span {
  const start = heading.children.at(0)?.position?.start.offset ?? 0;
  const end = heading.children.at(-1)?.position?.end.offset ?? start;
  return { start, end };
}

/**
 * One block of a body as a reader sees it, such as a paragraph, a list item's paragraph, a heading or a code block.
 *
 * Its text is on one line, any run of spaces and line breaks as one space, with the marks inside it kept and
 * the one that makes it a block off: a list item's `-`, a heading's `#`, a quoted line's `>`, a code block's fence.
 */
export interface Block {
  text: string;
  /** Where it starts in the body. */
  start: number;
}

/**
 * Every block among `nodes`, in order, those in a list or a quote too, with offsets into the body as in `bodyHeadings`.
 *
 * `quoteMarks` is where each `>` that opens a quoted line sits in `text`: the tree leaves out those inside a paragraph.
 */
export function bodyBlocks(nodes: MarkdownNodes, text: string, bodyStart: number, quoteMarks: readonly Span[]): Block[] {
  const blocks = nodes.flatMap((node): Block[] => {
    const start = node.position?.start.offset ?? 0;
    const end = node.position?.end.offset ?? text.length;
    const block = (written: string) => [{ text: oneSpaced(written), start: start - bodyStart }];

    switch (node.type) {
      case 'blockquote':
      case 'list':
      case 'listItem':
        return bodyBlocks(node.children, text, bodyStart, quoteMarks);
      case 'yaml':
      case 'thematicBreak':
        return [];
      case 'heading':
        return block(withoutMarks(text, wordsOf(node), quoteMarks));
      case 'code':
        return block(node.value);
      default:
        return block(withoutMarks(text, { start, end }, quoteMarks));
    }
  });
  return blocks.filter((block) => block.text !== '');
}

/** The text in `span`, with each of `marks` inside it left out; `marks` are in order. */
function withoutMarks(text: string, span: Span, marks: readonly Span[]): string {
  const inside = marks.filter(({ start, end }) => start >= span.start && end <= span.end);
  const starts = [span.start, ...inside.map(({ end }) => end)];
  const ends = [...inside.map(({ start }) => start), span.end];
  return starts.map((start, index) => text.slice(start, ends[index])).join('');
}

/** `text` with each run of spaces and line breaks as one space, and none at its ends: how a block's text reads. */
export function oneSpaced(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** Where the text under `heading` sits in the body: from its end to the next heading, `next`, or the body's end. */
function sectionSpan(body: string, heading: Heading, next: Heading | undefined): Span {
  return { start: heading.end, end: next?.start ?? body.length };
}

/** Where the `## History` section's lines sit in the body. */
function historySection(body: string, headings: readonly Heading[]): Span | undefined {
  // The index finds the heading after History, which ends the section.
  const index = headings.findIndex((heading) => heading.name === 'History');
  const history = headings[index];
  if (!history) return undefined;
  return sectionSpan(body, history, headings[index + 1]);
}

/** What a Note holds under one `##` heading. */
export interface WrittenSection {
  /** As the file has it, blank lines and all. */
  text: string;
  /** The text of each of its blocks, in order. */
  blocks: readonly string[];
}

/** What one parse of a body finds in it. */
interface ParsedBody {
  body: string;
  headings: readonly Heading[];
  blocks: readonly Block[];
}

/**
 * What is under each `##` heading, by the heading's name.
 *
 * A heading written twice is left out: neither one is the section.
 */
export function writtenSections({ body, headings, blocks }: ParsedBody): Map<string, WrittenSection> {
  const names = headings.map(({ name }) => name);
  const once = headings.flatMap((heading, index) => {
    if (names.indexOf(heading.name) !== names.lastIndexOf(heading.name)) return [];

    const { start, end } = sectionSpan(body, heading, headings[index + 1]);
    const inside = blocks.filter((block) => block.start >= start && block.start < end);
    const section = { text: body.slice(start, end), blocks: inside.map(({ text }) => text) };
    return [[heading.name, section] as const];
  });
  return new Map(once);
}

/** A `|` that divides two cells of a table row: one with no `\` before it. */
const CELL_DIVIDER = /(?<!\\)\|/;

/**
 * Each line of `text` that holds a `|`, as a pipe table's cells: trimmed, `\|` read as `|`, the outer `|`s optional.
 *
 * Every such line counts, one cut off from its table by a blank line too, so no row is ever passed over.
 * A line with no `|` is not a row.
 */
export function pipeRows(text: string): string[][] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => CELL_DIVIDER.test(line))
    .map((line) => {
      const cells = line.split(CELL_DIVIDER);
      // Nothing lies outside an outer `|`.
      if (cells[0] === '') cells.shift();
      if (cells.at(-1) === '') cells.pop();
      return cells.map((cell) => cell.trim().replaceAll('\\|', '|'));
    });
}

/**
 * One non-blank line of `## History`. A well-formed one reads `- YYYY-MM-DD: <text>`, the text
 * perhaps opening with a tag, `<tag>: <prose>`; a line in any other shape has no `date`.
 *
 * Which tags mean something is each kind's to say: to a kind that doesn't know it, a tag is part of the prose.
 */
export interface HistoryLine {
  /** The line as written, without trailing spaces or its line break. */
  text: string;
  date?: Temporal.PlainDate;
  /** The word before the second colon, such as `applied` in `- 2026-12-11: applied: sent it`. */
  tag?: string | undefined;
  /** What follows the date, or the tag when there is one; empty when a tag has nothing after it. */
  prose?: string;
}

/** Every non-blank line of the body's `## History` section; empty when there is none. */
export function historyLines(body: string, headings: readonly Heading[]): HistoryLine[] {
  const section = historySection(body, headings);
  if (!section) return [];
  return body
    .slice(section.start, section.end)
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => historyLineParts(line.trimEnd()));
}

/**
 * `body` with `line` added after the last line of its `## History` section, or after a blank
 * line below the heading when the section has none. Every other byte stays as it was.
 */
export function withHistoryLine(body: string, headings: readonly Heading[], line: string): string {
  const section = historySection(body, headings);
  if (!section) throw new Error('This body has no History section to add a line to.');
  const lastLineEnd = section.start + body.slice(section.start, section.end).trimEnd().length;
  const lineBreak = lineBreakOf(body);
  const insert = lastLineEnd === section.start ? `${lineBreak}${lineBreak}${line}` : `${lineBreak}${line}`;
  return `${body.slice(0, lastLineEnd)}${insert}${body.slice(lastLineEnd)}`;
}

/** The line break `text` uses, so a line added to it matches the rest: `\r\n` when it has one, else `\n`. */
export function lineBreakOf(text: string): string {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

/** A History line: `- YYYY-MM-DD: <text>`, the text perhaps opening with `<tag>: `. */
const HISTORY_LINE = /^- (?<date>\d{4}-\d{2}-\d{2}): (?=\S)(?:(?<tag>[a-z_]+):(?=\s|$))?(?<prose>.*)$/;

/** `text`, one History line, with its date, tag and prose; only `text` when the shape is wrong or the date does not exist. */
export function historyLineParts(text: string): HistoryLine {
  const { date, tag, prose = '' } = HISTORY_LINE.exec(text)?.groups ?? {};
  if (!date) return { text };
  try {
    return { text, date: Temporal.PlainDate.from(date, { overflow: 'reject' }), tag, prose: prose.trim() };
  } catch {
    return { text };
  }
}

/** A History line for `date` (YYYY-MM-DD) saying `text`, in the shape `historyLines` reads. */
export function historyLine(date: string, text: string): string {
  return `- ${date}: ${text}`;
}
