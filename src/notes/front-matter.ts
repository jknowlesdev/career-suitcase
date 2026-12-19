// Splits a file's text into its front matter fields and its body (ADR 0007).
import { fromMarkdown } from 'mdast-util-from-markdown';
import { frontmatterFromMarkdown } from 'mdast-util-frontmatter';
import { frontmatter } from 'micromark-extension-frontmatter';
import { parse, stringify } from 'yaml';

/** A file's text split into its fields and body, or the message saying why its front matter can't be read. */
export type FrontMatter = (
  | { ok: true; data: Record<string, unknown>; content: string }
  | { ok: false; message: string }
);

/** A line that opens front matter: `---`, then perhaps spaces or tabs. */
const OPEN_FENCE = /^---[ \t]*\r?\n/;

/** The byte order mark some editors put before a file's text. */
const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Read the `---` block at the top of `fileText` as YAML `key: value` lines,
 * after any byte order mark. Text with no block has empty fields and is all body.
 */
export function parseFrontMatter(fileText: string): FrontMatter {
  // micromark skips a byte order mark, so its offsets would fall one short in a text that keeps it.
  const text = fileText.startsWith(BYTE_ORDER_MARK) ? fileText.slice(BYTE_ORDER_MARK.length) : fileText;
  const tree = fromMarkdown(text, { extensions: [frontmatter()], mdastExtensions: [frontmatterFromMarkdown()] });
  const node = tree.children[0]?.type === 'yaml' ? tree.children[0] : undefined;
  if (!node) {
    // With no closing fence the parser finds no block, and reads the opening `---` as a thematic break.
    if (OPEN_FENCE.test(text)) return { ok: false, message: 'The front matter has no closing line of exactly `---`.' };
    return { ok: true, data: {}, content: text };
  }
  const content = text.slice(node.position?.end.offset ?? 0).replace(/^\r?\n/, '');

  let data: unknown;
  try {
    data = parse(node.value);
  } catch (error) {
    // `yaml` follows its first line with a code frame, introduced by a colon.
    const [firstLine = ''] = (error as Error).message.split('\n');
    return { ok: false, message: `The front matter is not valid YAML: ${firstLine.replace(/:$/, '')}.` };
  }
  if (data === null) return { ok: true, data: {}, content };
  if (typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, message: 'The front matter must be key: value lines, not a list or a single value.' };
  }
  return { ok: true, data: data as Record<string, unknown>, content };
}

/** A Note's text: `data` as the `---` block, then `content` as the body. Strings are single-quoted when quoted at all. */
export function stringifyFrontMatter(data: Record<string, unknown>, content: string): string {
  return `---\n${stringify(data, { singleQuote: true })}---\n${content}`;
}
