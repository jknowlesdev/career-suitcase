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

/** Every non-blank line of the body's `## History` section, as written; empty when there is none. */
export function historyLines(body: string, headings: readonly Heading[]): string[] {
  const index = headings.findIndex((heading) => heading.name === 'History');
  const history = headings[index];
  if (!history) return [];
  return body
    .slice(history.end, headings[index + 1]?.start)
    .split('\n')
    .filter((line) => line.trim() !== '');
}

/**
 * `body` with `line` added after the last line of its `## History` section, or after a blank
 * line below the heading when the section has none. Every other byte stays as it was.
 */
export function withHistoryLine(body: string, headings: readonly Heading[], line: string): string {
  const index = headings.findIndex((heading) => heading.name === 'History');
  const history = headings[index];
  if (!history) throw new Error('This body has no History section to add a line to.');
  const sectionEnd = headings[index + 1]?.start ?? body.length;
  const lastLineEnd = history.end + body.slice(history.end, sectionEnd).trimEnd().length;
  const lineBreak = lineBreakOf(body);
  const insert = lastLineEnd === history.end ? `${lineBreak}${lineBreak}${line}` : `${lineBreak}${line}`;
  return `${body.slice(0, lastLineEnd)}${insert}${body.slice(lastLineEnd)}`;
}

/** The line break `text` uses, so a line added to it matches the rest: `\r\n` when it has one, else `\n`. */
export function lineBreakOf(text: string): string {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

/** A History line: `- YYYY-MM-DD: <text>`. Tags inside the text are read by each kind's own rules (#102). */
const HISTORY_LINE = /^- (\d{4}-\d{2}-\d{2}): \S/;

/** A History line's date; undefined when the line lacks the shape or its date does not exist. */
export function historyDate(line: string): Temporal.PlainDate | undefined {
  const date = HISTORY_LINE.exec(line)?.[1];
  if (!date) return undefined;
  try {
    return Temporal.PlainDate.from(date, { overflow: 'reject' });
  } catch {
    return undefined;
  }
}

/** A History line for `date` (YYYY-MM-DD) saying `text`, in the shape `historyDate` reads. */
export function historyLine(date: string, text: string): string {
  return `- ${date}: ${text}`;
}
