import type { KindModule } from './kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** The closed list of Record kinds. Adding a kind is one line here. */
export const kinds: readonly KindModule[] = [jobOpportunity];

export type { KindModule, Placement } from './kind.ts';
