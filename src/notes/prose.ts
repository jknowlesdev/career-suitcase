// A section's text as a reader reads it: its blocks, their sentences, and where a quote sits in one.

/**
 * Where a sentence ends: `.`, `!`, `?` or `…`, with any quote, bracket or Markdown mark closing
 * it, before a space. Not before a lowercase letter, so `e.g. the` stays in one sentence.
 *
 * An abbreviation before a capital, such as `e.g. SQL`, splits one in two, which at worst warns once more.
 */
const SENTENCE_END = /[.!?…]+["'”’)\]*_`~]*(?= (?!\p{Ll}))/gu;

/** A letter or digit: what makes a run of text a sentence, and what a quote must share with one to cover it. */
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/** A word, or a number with its `.` and `,`, running on past one end of a quote: the pattern that text starts with, and the one the other ends with. */
const CUTS: readonly { ends: RegExp; starts: RegExp }[] = [
  { ends: /[\p{L}\p{M}\p{N}]$/u, starts: /^[\p{L}\p{M}\p{N}]/u },
  { ends: /\p{N}[.,]$/u, starts: /^\p{N}/u },
  { ends: /\p{N}$/u, starts: /^[.,]\p{N}/u }
];

/** Whether a cut between `left` and `right` falls inside a word or number. */
function cutsAWord(left: string, right: string): boolean {
  return CUTS.some(({ ends, starts }) => ends.test(left) && starts.test(right));
}

/** The `>`s that open a quoted line. */
const QUOTE_MARKS = /^(?:\s*>)+/;

/** The `#`s that open a heading. */
const HEADING_MARK = /^#{1,6}(?:\s+|$)/;

/** The mark that opens a list item: a bullet, or in its own group a number. */
const LIST_MARK = /^(?:[-*+]|(\d+)[.)])(?:\s+|$)/;

/**
 * `text` as the blocks a reader sees, each on one line with its Markdown mark off: a paragraph,
 * a list item or a heading. A wrapped line joins the one above it with a space, and any run of
 * spaces is one.
 */
export function blocksOf(text: string): string[] {
  const blocks: string[][] = [];
  /** The lines of the block a next line may join; none once a blank line or a heading ends it. */
  let open: string[] | undefined;
  let inList = false;

  for (const raw of text.split('\n')) {
    const line = raw.replace(QUOTE_MARKS, '').trim();
    if (line === '') {
      open = undefined;
      continue;
    }

    const heading = HEADING_MARK.exec(line);
    if (heading) {
      blocks.push([line.slice(heading[0].length)]);
      open = undefined;
      inList = false;
      continue;
    }

    const item = LIST_MARK.exec(line);
    // As in Markdown, only a list numbered from 1 breaks into a paragraph: any other number, such as a year, wrapped onto its line.
    const itemMark: string = item && (!open || inList || item[1] === undefined || item[1] === '1') ? item[0] : '';
    if (itemMark || !open) {
      open = [];
      blocks.push(open);
      inList = itemMark !== '';
    }
    open.push(line.slice(itemMark.length));
  }

  return blocks.map((lines) => oneSpaced(lines.join(' '))).filter((block) => block !== '');
}

/** `text` with each run of spaces and line breaks as one space, and none at its ends. */
function oneSpaced(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Whether `quote` is in one of `blocks`, character for character, Markdown marks and all,
 * once the quote's spaces are read as the blocks' are, and not cut from a longer word or number.
 */
export function isQuoted(blocks: readonly string[], quote: string): boolean {
  return blocks.some((block) => quoteStarts(block, oneSpaced(quote)).length > 0);
}

/** Every place in `block` where `quote` starts, whole. */
function quoteStarts(block: string, quote: string): number[] {
  const starts: number[] = [];
  // An empty quote is at every place, so it would never end.
  if (quote === '') return starts;
  for (let start = block.indexOf(quote); start !== -1; start = block.indexOf(quote, start + 1)) {
    const end = start + quote.length;
    if (!cutsAWord(block.slice(0, start), quote) && !cutsAWord(quote, block.slice(end))) starts.push(start);
  }
  return starts;
}

/** Where each sentence of `block` starts and ends; a run with no letter or digit is not one. */
function sentencesOf(block: string): { start: number; end: number }[] {
  const ends = [...block.matchAll(SENTENCE_END)].map((match) => match.index + match[0].length);
  return [...ends, block.length]
    .map((end, index) => ({ start: ends[index - 1] ?? 0, end }))
    .filter(({ start, end }) => WORD_CHARACTER.test(block.slice(start, end)));
}

/**
 * Each sentence of `blocks` that no quote covers, as written. A quote covers a sentence when
 * it shares a letter or digit with it, and covers every place it is found.
 */
export function uncoveredSentences(blocks: readonly string[], quotes: readonly string[]): string[] {
  return blocks.flatMap((block) => {
    const quoted = quotes.map(oneSpaced).flatMap((quote) => {
      return quoteStarts(block, quote).map((start) => ({ start, end: start + quote.length }));
    });
    return sentencesOf(block)
      .filter((sentence) => !quoted.some(({ start, end }) => {
        // `slice` gives nothing when the two don't overlap.
        const shared = block.slice(Math.max(start, sentence.start), Math.min(end, sentence.end));
        return WORD_CHARACTER.test(shared);
      }))
      .map(({ start, end }) => block.slice(start, end).trim());
  });
}
