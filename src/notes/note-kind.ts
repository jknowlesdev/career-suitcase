import type { z } from 'zod';

/** Where a new Note goes: its folder, relative to the store root, and its id. */
export interface Placement {
  folder: string;
  id: string;
}

/** The shape every Note kind fills. The notes module reads only this. */
export interface NoteKind {
  /** The kind id, written in each Note as `schema: <kind>/v1`. */
  kind: string;
  /** The fields and the kind's snapshot rules. */
  schema: z.ZodType;
  /** The folder and id for a new Note of this kind. May read the store. */
  place(name: string, storeDir: string): Promise<Placement>;
  /** The fields a new Note starts with, besides `schema` and `id`. */
  initial(options: { name: string; today: string }): Record<string, unknown>;
  /** Required body headings, in order. Always ends with `History`. */
  sections: readonly string[];
}
