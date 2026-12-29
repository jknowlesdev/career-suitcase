// Reads and writes a Note's body text: its `##` sections and its History lines.
import type { fromMarkdown } from 'mdast-util-from-markdown';

/** A top-level `##` heading in a Note's body: its name as written, and its start and end offsets in the body. */
export interface Heading {
  name: string;
  start: number;
  end: number;
}

/**
 * Each top-level `##` heading among `nodes`, the parsed top level of `text`,
 * with offsets into the body, which starts at `bodyStart` in `text`. Only a
 * `#`-style heading counts: a line underlined with `---` (a pasted email's
 * signature) stays body text. A `##` inside a code fence, list or quote is not
 * a heading here, so a pasted email's `##` is not a section. Read-only: never
 * stringify the tree (ADR 0007).
 */
export function bodyHeadings(nodes: ReturnType<typeof fromMarkdown>['children'], text: string, bodyStart: number): Heading[] {
  return nodes.flatMap((node) => {
    if (node.type !== 'heading' || node.depth !== 2) return [];
    const start = node.position?.start.offset ?? 0;
    // Only a heading that starts with `#` is a section. Skip a line underlined with `---`: the parser makes it a heading too.
    if (text[start] !== '#') return [];
    const nameStart = node.children.at(0)?.position?.start.offset;
    const nameEnd = node.children.at(-1)?.position?.end.offset;
    const name = nameStart === undefined || nameEnd === undefined ? '' : text.slice(nameStart, nameEnd);
    const end = node.position?.end.offset ?? text.length;
    return [{ name, start: start - bodyStart, end: end - bodyStart }];
  });
}

/** Where the `## History` section's lines sit in the body: from its heading's end to the next heading, or the body's end. */
function historySection(body: string, headings: readonly Heading[]): { start: number; end: number } | undefined {
  // The index finds the heading after History, which ends the section.
  const index = headings.findIndex((heading) => heading.name === 'History');
  const history = headings[index];
  if (!history) return undefined;
  return { start: history.end, end: headings[index + 1]?.start ?? body.length };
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
