import { fromMarkdown } from 'mdast-util-from-markdown';

/**
 * The name of every top-level `##` heading in a Note's body, in order, setext
 * form included, as written. A `##` inside a code fence, list or quote is not a
 * heading here, so a pasted email's `##` is not a section.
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

/**
 * Each top-level `##` heading with its name and its start and end offsets in
 * the body. Read-only: never stringify the tree (ADR 0007).
 */
function sectionHeadings(body: string): { name: string; start: number; end: number }[] {
  return fromMarkdown(body).children.flatMap((node) => {
    if (node.type !== 'heading' || node.depth !== 2) return [];
    const nameStart = node.children.at(0)?.position?.start.offset;
    const nameEnd = node.children.at(-1)?.position?.end.offset;
    const name = nameStart === undefined || nameEnd === undefined ? '' : body.slice(nameStart, nameEnd);
    return [{ name, start: node.position?.start.offset ?? 0, end: node.position?.end.offset ?? body.length }];
  });
}
