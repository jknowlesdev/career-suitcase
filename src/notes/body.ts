// Reads and writes a Note's body text: its `##` sections and its History lines.
import { fromMarkdown } from 'mdast-util-from-markdown';

/**
 * The name of every top-level `##` heading in a Note's body, in order, as
 * written. Only a `#`-style heading counts: a line underlined with `---` (a
 * pasted email's signature) stays body text. A `##` inside a code fence, list
 * or quote is not a heading here, so a pasted email's `##` is not a section.
 */
export function headingNames(body: string): string[] {
  return sectionHeadings(body).map((heading) => heading.name);
}

/** Every non-blank line of the body's `## History` section, as written; empty when there is none. */
export function historyLines(body: string): string[] {
  const all = sectionHeadings(body);
  const index = all.findIndex((heading) => heading.name === 'History');
  const history = all[index];
  if (!history) return [];
  return body
    .slice(history.end, all[index + 1]?.start)
    .split('\n')
    .filter((line) => line.trim() !== '');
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

/**
 * Each top-level `##` heading with its name and its start and end offsets in
 * the body. Read-only: never stringify the tree (ADR 0007).
 */
function sectionHeadings(body: string): { name: string; start: number; end: number }[] {
  return fromMarkdown(body).children.flatMap((node) => {
    if (node.type !== 'heading' || node.depth !== 2) return [];
    const start = node.position?.start.offset ?? 0;
    // Only a heading that starts with `#` is a section. Skip a line underlined with `---`: the parser makes it a heading too.
    if (body[start] !== '#') return [];
    const nameStart = node.children.at(0)?.position?.start.offset;
    const nameEnd = node.children.at(-1)?.position?.end.offset;
    const name = nameStart === undefined || nameEnd === undefined ? '' : body.slice(nameStart, nameEnd);
    return [{ name, start, end: node.position?.end.offset ?? body.length }];
  });
}
