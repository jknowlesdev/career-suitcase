/**
 * What the notes module's test files share: a test's store, the demo store's paths and date, and the Problem a test expects.
 * Why it lives here, not in a test file: **Tests** in CODING_STANDARDS.md.
 */
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as baseTest } from 'vitest';
import type { RuleId } from '../index.ts';

export const today = '2026-12-10';
export const demoStoreDir = fileURLToPath(new URL('../../../demo-store', import.meta.url));
export const answerPath = 'job-search/companies/demo-academy/demo-academy.answer.cover-letter.md';
export const companyPath = 'job-search/companies/demo-academy/demo-academy.company.md';
export const contactPath = 'job-search/contacts/dana-example.contact.md';
export const fitCriteriaPath = 'job-search/fit-criteria.md';
export const opportunityPath = 'job-search/companies/demo-academy/demo-academy.opportunity.md';
export const postingPath = 'job-search/companies/demo-academy/demo-academy.posting.md';
export const roundPath = 'job-search/companies/demo-academy/demo-academy.round.1.screening.md';
export const dataEngineerPath = 'job-search/companies/demo-academy/demo-academy.data-engineer.opportunity.md';

/** The path of every Note in the demo store, in `load`'s order. */
export const demoStorePaths = [
  answerPath,
  companyPath,
  dataEngineerPath,
  'job-search/companies/demo-academy/demo-academy.data-engineer.posting.md',
  opportunityPath,
  postingPath,
  roundPath,
  'job-search/companies/example-freight/example-freight.company.md',
  'job-search/companies/example-freight/example-freight.opportunity.md',
  'job-search/companies/placeholder-press/placeholder-press.company.md',
  'job-search/companies/placeholder-press/placeholder-press.opportunity.md',
  'job-search/companies/placeholder-press/placeholder-press.posting.2.md',
  'job-search/companies/placeholder-press/placeholder-press.posting.md',
  'job-search/companies/sample-clinic/sample-clinic.company.md',
  'job-search/companies/sample-clinic/sample-clinic.opportunity.md',
  'job-search/companies/sample-clinic/sample-clinic.posting.md',
  'job-search/companies/sample-clinic/sample-clinic.round.1.screening.md',
  'job-search/companies/sample-clinic/sample-clinic.round.2.interview.md',
  'job-search/companies/sample-clinic/sample-clinic.round.3.assessment.md',
  contactPath,
  'job-search/contacts/jordan-example.contact.md',
  'job-search/contacts/morgan-example.contact.md',
  'job-search/contacts/riley-example.contact.md',
  fitCriteriaPath
];

/** `demoStorePaths` without `paths`: the Notes a test still expects once it has broken or removed those. */
export const demoStorePathsWithout = (...paths: string[]) => demoStorePaths.filter((path) => !paths.includes(path));

/** A Problem as `save` and `load` report it; its message wording isn't tested. */
export const problem = (path: string, rule: RuleId, severity: 'error' | 'warning' = 'error') =>
  ({ path, rule, severity, message: expect.any(String) });

/** What `load` reports for a Company, a Contact or a Job posting `save` has just created: a warning for its blank `name` or `title`. */
export const blankName = (path: string) => problem(path, 'field-invalid', 'warning');

/** What `load` reports for an opportunity `save` has just created: a warning each for its blank `role` and `source`. */
export const blankRoleAndSource = (path: string) =>
  [problem(path, 'field-invalid', 'warning'), problem(path, 'field-invalid', 'warning')];

/** Every path in a folder, with each file's text, to show a call wrote nothing. */
export async function storeContents(dir: string) {
  const paths = (await readdir(dir, { recursive: true })).sort();
  return Promise.all(paths.map(async (path) => {
    return [path, await readFile(join(dir, path), 'utf8').catch(() => null)];
  }));
}

/**
 * A test's **Store** (GLOSSARY.md): a temporary folder, empty until `copyDemoStore` fills it, removed after the test even when it fails.
 * Take it as `{ store }`: Vitest makes the fixture only for a test that destructures it.
 */
export const test = baseTest.extend('store', async ({}, { onCleanup }) => {
  const dir = await mkdtemp(join(tmpdir(), 'career-suitcase-test-store-'));
  onCleanup(() => rm(dir, { recursive: true, force: true }));
  return {
    dir,
    copyDemoStore: () => cp(demoStoreDir, dir, { recursive: true }),
    /** The text of a file in the store; the demo opportunity when no path is given. */
    read: (path = opportunityPath) => readFile(join(dir, path), 'utf8'),
    /** Removes the parts of the demo opportunity, each of which would report its own `link-unresolved` once that opportunity fails. */
    async removeParts() {
      for (const path of [postingPath, roundPath, answerPath]) await rm(join(dir, path));
    },
    /** Writes a file in the store, making its folder first. */
    async write(path: string, text: string) {
      await mkdir(join(dir, dirname(path)), { recursive: true });
      await writeFile(join(dir, path), text);
    },
    /** Moves a file in the store, making the folder it goes to first. */
    async move(from: string, to: string) {
      await mkdir(join(dir, dirname(to)), { recursive: true });
      await rename(join(dir, from), join(dir, to));
    },
    /** Replaces `from` with `to` in the demo opportunity, and returns its text from before. */
    async editOpportunity(from: string, to: string) {
      const path = join(dir, opportunityPath);
      const text = await readFile(path, 'utf8');
      await writeFile(path, text.replace(from, to));
      return text;
    }
  };
});
