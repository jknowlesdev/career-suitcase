# Note, not Record: the domain term for a checked file

A file career-suitcase checks against a kind is a **Note**; a file it never checks, in a **Plain folder**, is a **Plain file**. "Note" is career-suitcase's own term, defined in `GLOSSARY.md` and tied to no tool. We renamed from Record because a major type named `Record` shadows TypeScript's global `Record<K, V>`: a file that declares or imports it can no longer write `Record<string, unknown>` (`TS2315: Type 'Record' is not generic`), and lint is silent by default. Note won over a qualified Record because it is the word the **User** already uses for these files, so code, docs and talk share one word. The code follows: `Note`, `NoteKind`, `NoteFolder`, `NoteParts`, `src/notes/`, `createNote`, `check:note`.

Decided 2026-12-14 in [Cutover: the private store onto the schemas (#66)](https://github.com/jknowlesdev/career-suitcase/issues/66#issuecomment-7722952543); amended 2026-12-16 in [Where do kindless files go during the Cutover? (#85)](https://github.com/jknowlesdev/career-suitcase/issues/85) (Informal note → Plain file; Vault file dropped).

## Considered Options

- **Record**, the term until 2026-12-14. Dropped: it shadows TS `Record<>`, and Zod (`z.record`), Node (`MxRecord`) and the DOM (`MutationRecord`) already use the word; this repo also says "record" for ADRs and other homes of work.
- **Record file** (`RecordFile`), chosen and replaced on 2026-12-14. Qualifying a loaded noun is how the platforms avoid the shadow. Dropped: it is not the User's word, so every conversation would translate.
- **Folio, Docket** and the other fresh words in the research. Dropped: none passed the fit test; Folio is also a substring of "portfolio".
- **Structured note, Record note** for the checked file, with bare "note" for any file. Dropped: longer names, and "structured" fits any file with front matter.
- **Informal note** (chosen 2026-12-14, replaced 2026-12-16), **Plain note**, **Raw note**, **Unstructured note**, **Scratch note** for the unchecked file. Dropped: Informal note and Plain note read as a sort of **Note**, which they are not; Raw suggests waiting to be processed; Unstructured is false for files with front matter; Scratch collides with `.scratch/`. Plain file pairs with **Plain folder** and says "file".

## Consequences

- Capitalized, **Note** is narrower than the everyday word: only a file that passes its kind's rules. Say "file" for any file.
- "Record" stays in its everyday sense (an Architecture Decision Record, a home record in ADR 0005). Tickets and ADRs that use the retired term are read through the glossary's **Note** entry.
