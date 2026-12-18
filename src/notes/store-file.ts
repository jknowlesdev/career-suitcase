/** One `.md` file read from the Note folder, before any rule runs. Moves with the store read into `load` in #119, which decides its home and name. */
export interface StoreFile {
  /** Relative to the store root. */
  path: string;
  data: Record<string, unknown>;
  content: string;
}
