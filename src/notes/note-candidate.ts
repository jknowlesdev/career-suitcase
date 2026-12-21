// A file's text ⇄ its fields and body, with one parse per file (ADR 0007).
import { fromMarkdown } from 'mdast-util-from-markdown';
import { frontmatterFromMarkdown } from 'mdast-util-frontmatter';
import { frontmatter } from 'micromark-extension-frontmatter';
import { parse, stringify } from 'yaml';
import { bodyHeadings, type Heading } from './body.ts';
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
}

/** A line that opens front matter: `---`, then perhaps spaces or tabs. */
const OPEN_FENCE = /^---[ \t]*\r?\n/;

/** The byte order mark some editors put before a file's text. */
const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Read `fileText` as a candidate: the `---` block at its top as YAML
 * `key: value` lines, after any byte order mark, and the rest as its body.
 * Text with no block has empty fields and is all body. Front matter that
 * can't be read comes back as a Problem instead.
 */
export function readCandidate(path: string, fileText: string): NoteCandidate | Problem {
  // micromark skips a byte order mark, so its offsets would fall one short in a text that keeps it.
  const text = fileText.startsWith(BYTE_ORDER_MARK) ? fileText.slice(BYTE_ORDER_MARK.length) : fileText;
  const tree = fromMarkdown(text, { extensions: [frontmatter()], mdastExtensions: [frontmatterFromMarkdown()] });
  const node = tree.children[0]?.type === 'yaml' ? tree.children[0] : undefined;
  const invalid = (message: string) => problem(path, 'front-matter-invalid', message);

  if (!node) {
    // With no closing fence the parser finds no block, and reads the opening `---` as a thematic break.
    if (OPEN_FENCE.test(text)) return invalid('The front matter has no closing line of exactly `---`.');
    return { path, text: fileText, fields: {}, body: text, headings: bodyHeadings(tree.children, text, 0) };
  }

  const blockEnd = node.position?.end.offset ?? 0;
  const bodyStart = blockEnd + (/^\r?\n/.exec(text.slice(blockEnd))?.[0].length ?? 0);
  const body = text.slice(bodyStart);
  const headings = bodyHeadings(tree.children, text, bodyStart);

  let fields: unknown;
  try {
    fields = parse(node.value);
  } catch (error) {
    // `yaml` follows its first line with a code frame, introduced by a colon.
    const [firstLine = ''] = (error as Error).message.split('\n');
    return invalid(`The front matter is not valid YAML: ${firstLine.replace(/:$/, '')}.`);
  }
  if (fields === null) return { path, text: fileText, fields: {}, body, headings };
  if (typeof fields !== 'object' || Array.isArray(fields)) {
    return invalid('The front matter must be key: value lines, not a list or a single value.');
  }
  return { path, text: fileText, fields: fields as Record<string, unknown>, body, headings };
}

/** A Note's text: `fields` as the `---` block, then `body`. Strings are single-quoted when quoted at all. */
export function noteText(fields: Record<string, unknown>, body: string): string {
  return `---\n${stringify(fields, { singleQuote: true })}---\n${body}`;
}
