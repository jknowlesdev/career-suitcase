/** One `.md` file read from the Note folder, before any rule runs. */
export interface StoreFile {
  /** Relative to the store root. */
  path: string;
  data: Record<string, unknown>;
  content: string;
}
