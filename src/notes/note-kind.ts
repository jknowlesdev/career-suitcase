import type { z } from 'zod';

/** Every kind id: the closed list. Adding a kind adds its id here, and the kind list must then hold it. */
export const kindIds = ['job-opportunity'] as const;

export type KindId = (typeof kindIds)[number];

/** Narrows a string from outside (the CLI, a file) to a KindId. */
export function isKindId(value: unknown): value is KindId {
  return kindIds.includes(value as KindId);
}

/** The `schema:` value a Note of this kind carries. The one place the version is written. */
export function schemaOf(kindId: KindId): string {
  return `${kindId}/v1`;
}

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
