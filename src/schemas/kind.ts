import type { z } from 'zod';

/** Where a new Record goes: its folder, relative to the store root, and its id. */
export interface Placement {
  folder: string;
  id: string;
}

/** The shape every kind module fills. The records module reads only this. */
export interface KindModule {
  /** The kind id, written in each Record as `schema: <kind>/v1`. */
  kind: string;
  /** The fields and the kind's snapshot rules. */
  schema: z.ZodType;
  /** The folder and id for a new Record of this kind. May read the store. */
  place(name: string, storeDir: string): Promise<Placement>;
  /** The fields a new Record starts with, besides `schema` and `id`. */
  initial(options: { name: string; today: string }): Record<string, unknown>;
  /** Required body headings, in order. Always ends with `History`. */
  sections: readonly string[];
}
