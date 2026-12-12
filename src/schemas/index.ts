import type { KindModule } from './kind.ts';
import { jobOpportunity } from './job-opportunity.ts';

/** The closed list of kind modules, one per Record kind. Adding a kind is one line here. */
export const kindModules: readonly KindModule[] = [jobOpportunity];

export type { KindModule, Placement } from './kind.ts';
