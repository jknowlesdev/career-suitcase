// A file's text ⇄ its fields and body, with one parse per file (ADR 0007).
import { fromMarkdown, type Token } from 'mdast-util-from-markdown';
import { frontmatterFromMarkdown } from 'mdast-util-frontmatter';
import { frontmatter } from 'micromark-extension-frontmatter';
import { Document, isMap, isNode, isScalar, parse, parseDocument, stringify, type Scalar } from 'yaml';
import { bodyBlocks, bodyHeadings, historyLines, lineBreakOf, type Block, type Heading, type HistoryLine, type Span } from './body.ts';
import type { FieldValue } from './change.ts';
import { problem, type Problem } from './problem.ts';

/** One Markdown file the rules check before it counts as a Note: read by `load`, or about to be written by `save`. */
export interface NoteCandidate {
  /** Relative to the store root. */
  path: string;
  /** The whole file, as read or about to be written, with any byte order mark kept; `body` and the `headings` offsets come from the text after it. */
  text: string;
  /** The front matter's `key: value` lines; empty when the file has none. */
  fields: Record<string, unknown>;
  /** Everything after the front matter. */
  body: string;
  /** The body's top-level `##` headings, in order, from the same parse as the fields. */
  headings: Heading[];
  /** The body's blocks, in order, those above its first heading too, from the same parse as the fields. */
  blocks: Block[];
  /** The lines of `## History`, each with its date and tag, from the same parse as the headings. */
  history: HistoryLine[];
  /** Where the YAML between the `---` lines starts and ends in `text`, byte order mark included; undefined when there is no block. */
  frontMatter?: { start: number; end: number };
}

/** How `save` writes YAML: strings single-quoted when quoted at all, and ADR 0007's options, so front matter round-trips. */
const YAML_OPTIONS = { singleQuote: true, nullStr: '', lineWidth: 0, flowCollectionPadding: false } as const;

/** A line that opens front matter: `---`, then perhaps spaces or tabs. */
const OPEN_FENCE = /^---[ \t]*\r?\n/;

/** The byte order mark some editors put before a file's text. */
const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Read `fileText` as a candidate: the `---` block at its top as YAML
 * `key: value` lines, after any byte order mark, and the rest as its body.
 *
 * Text with no block has empty fields and is all body.
 *
 * Front matter that can't be read comes back as a Problem in `problems`, with no `candidate`.
 */
export function readCandidate(path: string, fileText: string): { candidate?: NoteCandidate; problems: Problem[] } {
  // micromark skips a byte order mark, so its offsets would fall one short in a text that keeps it.
  const text = fileText.startsWith(BYTE_ORDER_MARK) ? fileText.slice(BYTE_ORDER_MARK.length) : fileText;

  // The parser reports the mark of each quoted line as it passes it, though the tree has no node for one.
  const quoteMarks: Span[] = [];
  const noteQuoteMark = ({ start, end }: Token) => {
    quoteMarks.push({ start: start.offset, end: end.offset });
  };
  const tree = fromMarkdown(text, {
    extensions: [frontmatter()],
    mdastExtensions: [frontmatterFromMarkdown(), { enter: { blockQuotePrefix: noteQuoteMark } }]
  });
  const node = tree.children[0]?.type === 'yaml' ? tree.children[0] : undefined;

  const invalid = (message: string) => ({ problems: [problem(path, 'front-matter-invalid', message)] });
  const valid = (candidate: NoteCandidate) => ({ candidate, problems: [] });

  if (!node) {
    // With no closing fence the parser finds no block, and reads the opening `---` as a thematic break.
    if (OPEN_FENCE.test(text)) return invalid('The front matter has no closing line of exactly `---`.');
    const headings = bodyHeadings(tree.children, text, 0);
    const blocks = bodyBlocks(tree.children, text, 0, quoteMarks);
    const history = historyLines(text, headings);
    return valid({ path, text: fileText, fields: {}, body: text, headings, blocks, history });
  }

  // The body starts after the block's closing fence and the line break that ends it.
  const blockEnd = node.position?.end.offset ?? 0;
  const lineBreakLength = /^\r?\n/.exec(text.slice(blockEnd))?.[0].length ?? 0;
  const bodyStart = blockEnd + lineBreakLength;
  const body = text.slice(bodyStart);
  const headings = bodyHeadings(tree.children, text, bodyStart);
  const blocks = bodyBlocks(tree.children, text, bodyStart, quoteMarks);
  const history = historyLines(body, headings);

  // The YAML starts after any byte order mark, then the block's opening fence.
  const byteOrderMarkLength = fileText.length - text.length;
  const blockStart = node.position?.start.offset ?? 0;
  const fenceLength = OPEN_FENCE.exec(text)?.[0].length ?? 0;
  const yamlStart = byteOrderMarkLength + blockStart + fenceLength;
  const frontMatter = { start: yamlStart, end: yamlStart + node.value.length };

  let fields: unknown;
  try {
    fields = parse(node.value);
  } catch (error) {
    // `yaml` follows its first line with a code frame, introduced by a colon.
    const [firstLine = ''] = (error as Error).message.split('\n');
    return invalid(`The front matter is not valid YAML: ${firstLine.replace(/:$/, '')}.`);
  }

  const rest = { path, text: fileText, body, headings, blocks, history, frontMatter };
  if (fields === null) return valid({ ...rest, fields: {} });
  if (typeof fields !== 'object' || Array.isArray(fields)) {
    return invalid('The front matter must be key: value lines, not a list or a single value.');
  }
  return valid({ ...rest, fields: fields as Record<string, unknown> });
}

/**
 * The candidate's text with each field in `set` given its new value.
 *
 * Only the span from the field's key to the end of its value changes, so comments, spacing
 * and every other line stay as they were.
 *
 * Never stringifies the whole block or the Markdown (ADR 0007).
 */
export function setFields(candidate: NoteCandidate, set: Record<string, FieldValue | Scalar>): string {
  const { text, frontMatter } = candidate;
  if (!frontMatter) throw new Error(`${candidate.path} has no front matter to set fields in.`);

  const document = parseDocument(text.slice(frontMatter.start, frontMatter.end));
  const pairs = isMap(document.contents) ? document.contents.items : [];

  const splices = Object.entries(set).map(([key, value]) => {
    const written = new Document(value).toString(YAML_OPTIONS).replace(/\n$/, '');
    const colonAndValue = written === '' ? ':' : `: ${written}`;

    const pair = pairs.find((item) => isScalar(item.key) && item.key.value === key);
    const keyEnd = isScalar(pair?.key) ? pair.key.range?.[1] : undefined;

    // A field the block lacks becomes its last line.
    if (keyEnd === undefined) {
      const newLine = `${lineBreakOf(text)}${key}${colonAndValue}`;
      return { start: frontMatter.end, end: frontMatter.end, insert: newLine };
    }

    // The key's range ends before its colon: rewrite from there to the value's end. A block
    // value's range takes in its last line break, which belongs to the next line, so stop before it.
    const rangeEnd = isNode(pair?.value) ? (pair.value.range?.[1] ?? keyEnd) : keyEnd;
    const start = frontMatter.start + keyEnd;
    const oldColonAndValue = text.slice(start, frontMatter.start + rangeEnd).replace(/[\r\n]+$/, '');

    return { start, end: start + oldColonAndValue.length, insert: colonAndValue };
  });

  // Splice from the end, so earlier offsets stay true. New fields share one offset: the later
  // one goes in first, so they read in the order `set` names them.
  return splices
    .map((splice, order) => ({ ...splice, order }))
    .toSorted((a, b) => b.start - a.start || b.order - a.order)
    .reduce((edited, { start, end, insert }) => `${edited.slice(0, start)}${insert}${edited.slice(end)}`, text);
}

/**
 * `text` with its body replaced by `newBody`. `body` is the candidate's body, which is always
 * the text's tail; `text` may differ from the candidate's text only in its front matter.
 */
export function withBody(text: string, body: string, newBody: string): string {
  return `${text.slice(0, text.length - body.length)}${newBody}`;
}

/** A Note's text: `fields` as the `---` block, written as `setFields` writes a value, then `body`. */
export function noteText(fields: Record<string, unknown>, body: string): string {
  return `---\n${stringify(fields, YAML_OPTIONS)}---\n${body}`;
}
