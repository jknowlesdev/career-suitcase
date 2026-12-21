import { z } from 'zod';
import type { KindId } from './kinds/note-kinds-roster.ts';

/** The `schema:` value a Note of this kind carries, its exact text kept in the type. The one place the version is written. */
export function schemaOf<Id extends KindId>(kindId: Id): `${Id}/v1` {
  return `${kindId}/v1`;
}

/** The fields every Note carries. Each kind's schema extends it, narrowing `schema` and `status` to its own values (ADR 0007). */
export const NoteBase = z.object({
  schema: z.string(),
  id: z.string(),
  status: z.string()
});

/** Where a new Note goes: its folder, relative to the store root, and its id. */
export interface Placement {
  folder: string;
  id: string;
}

/** The shape every Note kind fills. The notes module reads only this. */
export interface NoteKind {
  /** The kind id, written in each Note as `schema: <kind id>/v1`. */
  kindId: KindId;
  /** The fields and the kind's snapshot rules. */
  schema: z.ZodType;
  /** The folder and id for a new Note of this kind. May read the store. */
  place(name: string, storeDir: string): Promise<Placement>;
  /** The fields a new Note starts with, besides `schema` and `id`. */
  initial(options: { name: string; today: string }): Record<string, unknown>;
  /** The tag on a new Note's first History line, `- <today>: <tag>: created`; without one, `- <today>: created`. */
  initialHistoryTag?: string;
  /** The body's `##` sections, in order. Always ends with `History`, required. */
  sections: readonly Section[];
}

/** One `##` section a kind declares. An optional section may be empty or deleted. */
export interface Section {
  name: string;
  required: boolean;
}
