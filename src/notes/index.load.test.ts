/** `load`'s tests, through the notes module's interface (`index.ts`), grouped by behavior. How they are laid out: **Tests** in CODING_STANDARDS.md. */
import { readFile, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { describe, expect, vi } from 'vitest';
import { load, save } from './index.ts';
import {
  acceptedAnswers,
  acceptedCitations,
  acceptedContacts,
  acceptedEdits,
  acceptedPeopleLinks,
  brokenAnswers,
  brokenCitations,
  brokenCompanies,
  brokenContacts,
  brokenFitCriteria,
  brokenNotes,
  brokenPostings,
  acceptedRounds,
  brokenRounds,
  countedAnswers,
  coveredSentences,
  movedNotes,
  silentPaths,
  unknownPaths,
  validStates,
  type State
} from './test-utils/load-cases.ts';
import {
  answerPath,
  blankName,
  blankRoleAndSource,
  companyPath,
  contactPath,
  dataEngineerPath,
  demoStoreDir,
  demoStorePaths,
  demoStorePathsWithout,
  fitCriteriaPath,
  opportunityPath,
  postingPath,
  problem,
  roundPath,
  test,
  today
} from './test-utils/store.ts';

// An exception to Test through the interface (CODING_STANDARDS.md) that keeps the real code: counting Markdown parses for "parses each file once".
vi.mock('mdast-util-from-markdown', { spy: true });

/** Turns the demo opportunity in a copied store into `state`, checking that each replacement finds its text. */
async function enter(store: { editOpportunity(from: string, to: string): Promise<string> }, state: State) {
  for (const [from, to] of state) expect(await store.editOpportunity(from, to)).toContain(from);
}

/** As `enter`, for any file of a copied store. */
async function enterFile(
  store: { read(path: string): Promise<string>; write(path: string, text: string): Promise<void> },
  path: string,
  state: State
) {
  for (const [from, to] of state) {
    const text = await store.read(path);
    expect(text).toContain(from);
    await store.write(path, text.replace(from, to));
  }
}

// Most of a test's time goes to file I/O on its copy of the demo store, so `Problems` and `which files` run their tests
// concurrently. `Notes` must not: "parses each file once" counts parser calls, so no other test may run beside it.
describe('load', () => {
  describe('Notes', () => {
    test('returns every demo store file as a Note, a Note link read as its Note id, with no Problems', async () => {
      const postingText = await readFile(join(demoStoreDir, postingPath), 'utf8');
      const answerText = await readFile(join(demoStoreDir, answerPath), 'utf8');
      const contactText = await readFile(join(demoStoreDir, contactPath), 'utf8');
      const companyText = await readFile(join(demoStoreDir, companyPath), 'utf8');
      const opportunityText = await readFile(join(demoStoreDir, opportunityPath), 'utf8');
      const fitCriteriaText = await readFile(join(demoStoreDir, fitCriteriaPath), 'utf8');
      const roundText = await readFile(join(demoStoreDir, roundPath), 'utf8');

      const { notes, problems } = await load(demoStoreDir);

      expect(problems).toEqual([]);
      // Every Note by path, then one Note of each kind in full.
      expect(notes.map(({ path }) => path)).toEqual(demoStorePaths);
      expect(notes).toEqual(
        expect.arrayContaining([
          {
            kind: 'career-answer',
            path: answerPath,
            id: 'demo-academy.answer.cover-letter',
            fields: {
              schema: 'career-answer/v1',
              id: 'demo-academy.answer.cover-letter',
              opportunity: 'demo-academy.opportunity',
              question: 'cover-letter.question',
              status: 'draft',
              limit_words: 200,
              limit_chars: null
            },
            text: answerText
          },
          {
            kind: 'company',
            path: companyPath,
            id: 'demo-academy.company',
            fields: {
              schema: 'company/v1',
              id: 'demo-academy.company',
              name: 'Demo Academy, LLC',
              website: 'https://demo-academy.example'
            },
            text: companyText
          },
          {
            kind: 'job-opportunity',
            path: opportunityPath,
            id: 'demo-academy.opportunity',
            fields: {
              schema: 'job-opportunity/v1',
              id: 'demo-academy.opportunity',
              company: 'demo-academy.company',
              role: 'Senior Software Engineer',
              source: 'company_site',
              status: 'open',
              stage: 'drafting',
              close_reason: null,
              fit: null,
              applied: null,
              last_contact: null,
              recruiters: ['dana-example.contact'],
              hiring_manager: null,
              pay_posted_min: 140000,
              pay_posted_max: 165000,
              pay_ask_min: null,
              pay_ask_max: null,
              pay_period: 'year'
            },
            text: opportunityText
          },
          {
            kind: 'job-posting',
            path: postingPath,
            id: 'demo-academy.posting',
            fields: {
              schema: 'job-posting/v1',
              id: 'demo-academy.posting',
              opportunity: 'demo-academy.opportunity',
              captured: '2026-12-10',
              listing_url: 'https://jobs.example.com/demo-academy/senior-software-engineer',
              apply_url: 'https://demo-academy.example/careers/senior-software-engineer',
              title: 'Senior Software Engineer',
              date_posted: '2026-12-08',
              valid_through: null,
              posting_id: 'DA-104',
              locations: ['United States'],
              work_mode: 'remote',
              employment_type: 'full_time',
              pay_posted_min: 140000,
              pay_posted_max: 165000,
              pay_period: 'year'
            },
            text: postingText
          },
          {
            kind: 'interview-round',
            path: roundPath,
            id: 'demo-academy.round.1.screening',
            fields: {
              schema: 'interview-round/v1',
              id: 'demo-academy.round.1.screening',
              opportunity: 'demo-academy.opportunity',
              category: 'screening',
              status: 'unscheduled',
              date: null,
              interviewers: ['dana-example.contact']
            },
            text: roundText
          },
          {
            kind: 'contact',
            path: contactPath,
            id: 'dana-example.contact',
            fields: {
              schema: 'contact/v1',
              id: 'dana-example.contact',
              name: 'Dana Example',
              title: 'Talent Partner',
              company: 'demo-academy.company',
              agency: null,
              email: 'dana@demo-academy.example',
              phone: '+1 555 555 0199',
              linkedin_url: 'https://www.linkedin.example/in/dana-example'
            },
            text: contactText
          },
          {
            kind: 'fit-criteria',
            path: fitCriteriaPath,
            id: 'fit-criteria',
            fields: { schema: 'fit-criteria/v1', id: 'fit-criteria' },
            text: fitCriteriaText
          }
        ])
      );
    });

    test('shows in each demo Job opportunity the feature it is there to show', async () => {
      const { notes } = await load(demoStoreDir);

      // One row per Job opportunity: where it stands, the pay of each of its Job postings (an empty list is
      // no posting, two are a repost, null is pay not stated), and how many rounds and answers it has.
      const shown = notes.flatMap((note) => {
        if (note.kind !== 'job-opportunity') return [];
        const { id, fields: { stage, close_reason } } = note;
        const postedPay = notes.flatMap((other) => other.kind === 'job-posting' && other.fields.opportunity === id ? [other.fields.pay_posted_min] : []);
        const rounds = notes.filter((other) => other.kind === 'interview-round' && other.fields.opportunity === id).length;
        const answers = notes.filter((other) => other.kind === 'career-answer' && other.fields.opportunity === id).length;
        return [{ id, stage, close_reason, postedPay, rounds, answers }];
      });

      expect(shown).toEqual([
        { id: 'demo-academy.data-engineer.opportunity', stage: 'drafting', close_reason: null, postedPay: [null], rounds: 0, answers: 0 },
        { id: 'demo-academy.opportunity', stage: 'drafting', close_reason: null, postedPay: [140000], rounds: 1, answers: 1 },
        { id: 'example-freight.opportunity', stage: 'skipped', close_reason: 'role_fit', postedPay: [], rounds: 0, answers: 0 },
        { id: 'placeholder-press.opportunity', stage: 'applied', close_reason: null, postedPay: [125000, 125000], rounds: 0, answers: 0 },
        { id: 'sample-clinic.opportunity', stage: 'interviewing', close_reason: null, postedPay: [135000], rounds: 3, answers: 0 }
      ]);
    });

    test('parses each file once', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read();
      await store.write(
        'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md',
        text.replace('demo-academy.opportunity', 'demo-academy.qa-engineer.opportunity')
      );
      // The spy counts across the whole file, so start this test's count at zero.
      vi.mocked(fromMarkdown).mockClear();

      const { notes } = await load(store.dir);

      // The demo store's Notes and the one written above.
      expect(notes).toHaveLength(demoStorePaths.length + 1);
      expect(fromMarkdown).toHaveBeenCalledTimes(demoStorePaths.length + 1);
    });

    test('a store with no job-search folder has no Notes and no Problems', async ({ store }) => {
      expect(await load(store.dir)).toEqual({ notes: [], problems: [] });
    });

    test('a Note that save creates with a dotted id loads with no errors', async ({ store }) => {
      await store.copyDemoStore();

      const result = await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word: 'qa-engineer' }], { today });

      expect(result).toMatchObject({ ok: true, notes: [{ id: 'demo-academy.qa-engineer.opportunity' }] });
      const path = 'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md';
      expect((await load(store.dir)).problems).toEqual(blankRoleAndSource(path));
    });

    test.for(validStates)('accepts an opportunity $why', async ({ state }, { store }) => {
      await store.copyDemoStore();
      await enter(store, state);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(acceptedEdits)('accepts $why', async ({ to }, { store }) => {
      await store.copyDemoStore();
      await store.editOpportunity('## History', to);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(acceptedPeopleLinks)('accepts $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      const text = await store.editOpportunity(from, to);
      expect(text).toContain(from);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('accepts a byte order mark before the front matter', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(opportunityPath, `\uFEFF${await store.read()}`);

      expect((await load(store.dir)).problems).toEqual([]);
    });
  });

  describe.concurrent('Problems', () => {
    test.for(brokenNotes)(
      'reports $rule for $why, and loads the file as a Note only if no Problem is an error',
      async ({ rule, state = [], from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        // The opportunity's parts link it, so each would report a second Problem for the one broken thing.
        await store.removeParts();
        await enter(store, state);
        const text = await store.editOpportunity(from, to);
        expect(text).toContain(from);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(opportunityPath, rule, severity)]);
        const others = demoStorePathsWithout(answerPath, opportunityPath, postingPath, roundPath);
        const all = demoStorePathsWithout(answerPath, postingPath, roundPath);
        expect(notes.map(({ path }) => path)).toEqual(severity === 'error' ? others : all);
      }
    );

    test.for(movedNotes)('reports $rule for $why, and does not load it as a Note', async ({ rule, from, to }, { store }) => {
      await store.copyDemoStore();
      await store.move(from, to);

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([problem(to, rule)]);
      expect(notes.map(({ path }) => path)).toEqual(demoStorePathsWithout(from));
    });

    test('reports note-misplaced for a second Fit criteria Note under another name, since the store has one', async ({ store }) => {
      const second = 'job-search/fit-criteria-old.md';
      await store.copyDemoStore();
      await store.write(second, (await store.read(fitCriteriaPath)).replace('id: fit-criteria', 'id: fit-criteria-old'));

      expect((await load(store.dir)).problems).toEqual([problem(second, 'note-misplaced')]);
    });

    test('reports a renamed Company folder once, on the Company Note, though its opportunity moved with it', async ({ store }) => {
      await store.copyDemoStore();
      const movedCompany = 'job-search/companies/other-co/demo-academy.company.md';
      await store.move(companyPath, movedCompany);
      await store.move(opportunityPath, 'job-search/companies/other-co/demo-academy.opportunity.md');
      await store.move(postingPath, 'job-search/companies/other-co/demo-academy.posting.md');
      await store.move(answerPath, 'job-search/companies/other-co/demo-academy.answer.cover-letter.md');

      expect((await load(store.dir)).problems).toEqual([problem(movedCompany, 'note-misplaced')]);
    });

    test('reports only the link\'s Problem for a moved opportunity whose Company link names no Note', async ({ store }) => {
      const moved = 'job-search/companies/other-co/demo-academy.opportunity.md';
      await store.copyDemoStore();
      await store.editOpportunity('[[demo-academy.company]]', '[[nope.company]]');
      await store.move(opportunityPath, moved);

      expect((await load(store.dir)).problems).toEqual([problem(moved, 'link-unresolved')]);
    });

    test('reports id-duplicate on each opportunity of one id in two Companies\' folders, not also on the parts that link it', async ({ store }) => {
      const second = 'job-search/companies/z-co/demo-academy.opportunity.md';
      await store.copyDemoStore();
      await save(store.dir, [{ create: 'company', name: 'z-co' }], { today });
      await store.write(second, (await store.read()).replace('[[demo-academy.company]]', '[[z-co.company]]'));

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([
        problem(opportunityPath, 'id-duplicate'),
        problem(second, 'id-duplicate'),
        blankName('job-search/companies/z-co/z-co.company.md')
      ]);
      expect(notes.filter(({ id }) => id === 'demo-academy.opportunity')).toEqual([]);
      // With paths, only the named one's.
      expect((await load(store.dir, { paths: [second] })).problems).toEqual([problem(second, 'id-duplicate')]);
    });

    test.for(brokenCompanies)(
      'reports field-invalid for a Company with $why, and loads it as a Note only if the Problem is a warning',
      async ({ from, to, severity = 'error' as const }, { store }) => {
        const text = await readFile(join(demoStoreDir, companyPath), 'utf8');
        expect(text).toContain(from);
        // The Company alone: a Note linking to it would report its own Problem.
        await store.write(companyPath, text.replace(from, to));

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(companyPath, 'field-invalid', severity)]);
        expect(notes.map(({ path }) => path)).toEqual(severity === 'warning' ? [companyPath] : []);
      }
    );

    test.for(brokenPostings)(
      'reports $rule for a Job posting with $why, and loads it as a Note only if the Problem is a warning',
      async ({ rule, from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        // The posting alone: the answer quotes it, so it would report its own Problems.
        await rm(join(store.dir, answerPath));
        await enterFile(store, postingPath, [[from, to]]);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(postingPath, rule, severity)]);
        expect(notes.some(({ path }) => path === postingPath)).toBe(severity === 'warning');
      }
    );

    test('accepts a Job posting with its optional sections deleted', async ({ store }) => {
      await store.copyDemoStore();
      // The posting alone: the answer quotes the sections deleted here.
      await rm(join(store.dir, answerPath));
      const text = await store.read(postingPath);
      await store.write(postingPath, text.replace(/## About the company[\s\S]*(?=## History)/, ''));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenRounds)(
      'reports $rule for an Interview round with $why, and loads it as a Note only if the Problem is a warning',
      async ({ rule, opportunity = [], from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        await enter(store, opportunity);
        await enterFile(store, roundPath, [[from, to]]);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(roundPath, rule, severity)]);
        expect(notes.some(({ path }) => path === roundPath)).toBe(severity === 'warning');
      }
    );

    test('lists the categories when an Interview round\'s is not one of them', async ({ store }) => {
      await store.copyDemoStore();
      await store.write(roundPath, (await store.read(roundPath)).replace('category: screening', 'category: phone'));

      expect((await load(store.dir)).problems).toEqual([
        { ...problem(roundPath, 'field-invalid'), message: expect.stringContaining('screening, interview, assessment') }
      ]);
    });

    test.for(acceptedRounds)('accepts an Interview round with $why', async ({ opportunity = [], from, to }, { store }) => {
      await store.copyDemoStore();
      await enter(store, opportunity);
      await enterFile(store, roundPath, [[from, to]]);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('accepts an Interview round with its optional sections deleted', async ({ store }) => {
      await store.copyDemoStore();
      const text = (await store.read(roundPath)).replace(/## Prep[^]*(?=## History)/, '');
      expect(text).not.toContain('## Debrief');
      await store.write(roundPath, text);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenFitCriteria)('reports field-invalid for a Fit criteria Note with $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      await enterFile(store, fitCriteriaPath, [[from, to]]);

      expect((await load(store.dir)).problems).toEqual([problem(fitCriteriaPath, 'field-invalid')]);
    });

    test('accepts a Fit criteria Note with every section deleted but History', async ({ store }) => {
      await store.copyDemoStore();
      const text = (await store.read(fitCriteriaPath)).replace(/## Role fit[^]*(?=## History)/, '');
      expect(text).not.toContain('## Past decisions');
      await store.write(fitCriteriaPath, text);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenContacts)(
      'reports one Problem for a Contact with $why, and loads it as a Note only if the Problem is a warning',
      async ({ from, to, rule = 'field-invalid' as const, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        // Nothing left may link the Contact: a Note linking to it would report its own Problem,
        // and so would each part, without the opportunity it links.
        await rm(join(store.dir, opportunityPath));
        await store.removeParts();
        await enterFile(store, contactPath, [[from, to]]);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(contactPath, rule, severity)]);
        const all = demoStorePathsWithout(answerPath, opportunityPath, postingPath, roundPath);
        const others = all.filter((path) => path !== contactPath);
        expect(notes.map(({ path }) => path)).toEqual(severity === 'error' ? others : all);
      }
    );

    test.for(acceptedContacts)('accepts a Contact with $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      await enterFile(store, contactPath, [[from, to]]);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(brokenAnswers)(
      'reports $rule for a tailored Career answer with $why, and loads it as a Note only if the Problem is a warning',
      async ({ rule, from, to, severity = 'error' as const }, { store }) => {
        await store.copyDemoStore();
        await enterFile(store, answerPath, [[from, to]]);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(answerPath, rule, severity)]);
        expect(notes.some(({ path }) => path === answerPath)).toBe(severity === 'warning');
      }
    );

    test.for(acceptedAnswers)('accepts a tailored Career answer with $why', async ({ from, to }, { store }) => {
      await store.copyDemoStore();
      await enterFile(store, answerPath, [[from, to]]);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(countedAnswers)('counts $count $unit in an answer with $why', async ({ answer, unit, count }, { store }) => {
      await store.copyDemoStore();
      const field = unit === 'words' ? 'limit_words' : 'limit_chars';
      // At `ready`, one over the limit is an error.
      const demo = (await store.read(answerPath)).replace('status: draft\nlimit_words: 200', 'status: ready\nlimit_words:');
      // A section after Answer shows that the count stops at the next heading.
      const counted = demo.replace(/(?<=## Answer)[^]*(?=## History)/, () => `${answer}## Citations\n\nNone of this is counted.\n\n`);
      const limitedTo = (limit: number) => counted.replace(`${field}:`, `${field}: ${limit}`);
      // No row cites these answers, so each sentence warns too; only the other Problems are the count's.
      const countProblems = async () => (await load(store.dir)).problems.filter(({ rule }) => rule !== 'sentence-uncovered');

      await store.write(answerPath, limitedTo(count));
      expect(await countProblems()).toEqual([]);

      await store.write(answerPath, limitedTo(count - 1));
      expect(await countProblems()).toEqual([problem(answerPath, 'answer-within-limit')]);
    });

    test('reports answer-within-limit once for each limit an answer is over', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read(answerPath);
      await store.write(answerPath, text.replace('limit_words: 200', 'limit_words: 1').replace('limit_chars:', 'limit_chars: 1'));

      const over = problem(answerPath, 'answer-within-limit', 'warning');
      expect((await load(store.dir)).problems).toEqual([over, over]);
    });

    test('reports answer-within-limit as an error when the answer\'s status is refused, since it may not be a draft', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read(answerPath);
      await store.write(answerPath, text.replace('status: draft\nlimit_words: 200', 'status: final\nlimit_words: 50'));

      expect((await load(store.dir)).problems).toEqual([
        problem(answerPath, 'field-invalid'),
        problem(answerPath, 'answer-within-limit')
      ]);
    });

    test.for(brokenCitations.flatMap((broken) => [
      { ...broken, status: 'draft', severity: 'warning' as const },
      { ...broken, status: 'ready', severity: 'error' as const },
      { ...broken, status: 'sent', severity: 'error' as const }
    ]))(
      'reports citation-broken for a $status tailored Career answer with $why',
      async ({ answer, status, severity }, { store }) => {
        await store.copyDemoStore();
        await enterFile(store, answerPath, [...answer, ['status: draft', `status: ${status}`]]);

        const { notes, problems } = await load(store.dir);

        expect(problems).toEqual([problem(answerPath, 'citation-broken', severity)]);
        expect(notes.some(({ path }) => path === answerPath)).toBe(severity === 'warning');
      }
    );

    test.for(acceptedCitations)('accepts Citations with $why', async ({ answer, posting = [] }, { store }) => {
      await store.copyDemoStore();
      // At `ready`, anything read wrong is an error.
      await enterFile(store, answerPath, [...answer, ['status: draft', 'status: ready']]);
      await enterFile(store, postingPath, posting);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('reports citation-broken as an error when the answer\'s status is refused, since it may not be a draft', async ({ store }) => {
      await store.copyDemoStore();
      await enterFile(store, answerPath, [['status: draft', 'status: final'], ['| FACT-0007 |', '| |']]);

      expect((await load(store.dir)).problems).toEqual([
        problem(answerPath, 'field-invalid'),
        problem(answerPath, 'citation-broken')
      ]);
    });

    test('reads the Citations columns by their names, whatever order the header gives them', async ({ store }) => {
      await store.copyDemoStore();
      const text = await store.read(answerPath);
      // Every table line, its four cells reversed.
      const reversed = text.replace(/^(\|[^|\n]*)(\|[^|\n]*)(\|[^|\n]*)(\|[^|\n]*)\|$/gm, '$4$3$2$1|');
      expect(reversed).toContain('| Story | Facts | Posting | Passage |');
      await store.write(answerPath, reversed.replace('status: draft', 'status: ready'));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('reads a CRLF answer and posting as it reads LF ones', async ({ store }) => {
      await store.copyDemoStore();
      for (const path of [answerPath, postingPath]) {
        const text = (await store.read(path)).replace('status: draft', 'status: ready').replaceAll('\n', '\r\n');
        // A quote that spans a line wrap, too.
        await store.write(path, text.replace('newer teammates through', 'newer\r\nteammates through'));
      }

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('accepts a posting quote from any of the opportunity\'s Job postings', async ({ store }) => {
      await store.copyDemoStore();
      const repost = (await store.read(postingPath))
        .replace('id: demo-academy.posting', 'id: demo-academy.posting.2')
        .replace('- Time spent teaching or mentoring.', '- Time spent coaching.');
      await store.write('job-search/companies/demo-academy/demo-academy.posting.2.md', repost);
      await enterFile(store, answerPath, [['status: draft', 'status: ready'], ['| Time spent teaching or mentoring. |', '| Time spent coaching. |']]);

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test('reports citation-broken for a posting quote from another opportunity\'s Job posting', async ({ store }) => {
      await store.copyDemoStore();
      const word = 'qa-engineer';
      await save(store.dir, [{ create: 'job-opportunity', name: 'demo-academy', word }], { today });
      const other = (await store.read(postingPath))
        .replace('id: demo-academy.posting', `id: demo-academy.${word}.posting`)
        .replace('[[demo-academy.opportunity]]', `[[demo-academy.${word}.opportunity]]`)
        .replace('- Time spent teaching or mentoring.', '- Time spent coaching.');
      await store.write(`job-search/companies/demo-academy/demo-academy.${word}.posting.md`, other);
      await enterFile(store, answerPath, [['| Time spent teaching or mentoring. |', '| Time spent coaching. |']]);

      const problems = (await load(store.dir)).problems.filter(({ path }) => path === answerPath);

      expect(problems).toEqual([problem(answerPath, 'citation-broken', 'warning')]);
    });

    test('reports each posting quote as citation-broken for an opportunity with no Job posting, and accepts blank ones', async ({ store }) => {
      await store.copyDemoStore();
      await rm(join(store.dir, postingPath));
      // The demo table quotes the posting in six rows; the first row's Posting cell is blank.
      const broken = problem(answerPath, 'citation-broken', 'warning');
      expect((await load(store.dir)).problems).toEqual(Array(6).fill(broken));

      const text = await store.read(answerPath);
      await store.write(answerPath, text.replace(/^(\| (?!Passage|---)[^|]+\|)[^|]*\|/gm, '$1 |'));

      expect((await load(store.dir)).problems).toEqual([]);
    });

    test.for(['draft', 'ready', 'sent'])(
      'warns sentence-uncovered for every Answer sentence of a %s answer with no Citations section, naming it',
      async (status, { store }) => {
        await store.copyDemoStore();
        const text = (await store.read(answerPath)).replace(/## Citations[^]*(?=## History)/, '');
        expect(text).not.toContain('## Citations');
        await store.write(answerPath, text.replace('status: draft', `status: ${status}`));

        const { notes, problems } = await load(store.dir);

        const sentences = [
          'I would like to join you as a Senior Software Engineer.',
          'I have spent six years building web applications in TypeScript and SQL, the last three on a library\'s booking service that people rely on every day.',
          'The part of that work I am proudest of is making the booking page load quickly on old phones.',
          'I measured where the time went, removed what the page did not need and wrote down each decision for the next person.',
          'I also mentor newer teammates through code review.',
          'A course player that stays quick on an old laptop is a problem I would enjoy, because the learner who needs it most often has the slowest one.'
        ];
        expect(problems).toEqual(sentences.map((sentence) => (
          { ...problem(answerPath, 'sentence-uncovered', 'warning'), message: expect.stringContaining(`"${sentence}"`) }
        )));
        expect(notes.some(({ path }) => path === answerPath)).toBe(true);
      }
    );

    test.for(coveredSentences)('warns sentence-uncovered by sentence for $why', async ({ answer, passages, uncovered }, { store }) => {
      await store.copyDemoStore();
      const rows = passages.map((passage) => `| ${passage} | | FACT-0001 | |\n`).join('');
      const citations = `## Citations\n\n| Passage | Posting | Facts | Story |\n| --- | --- | --- | --- |\n${rows}\n`;
      const text = await store.read(answerPath);
      await store.write(answerPath, text.replace(/## Answer[^]*(?=## History)/, () => `## Answer\n\n${answer}\n\n${citations}`));

      const { problems } = await load(store.dir);

      expect(problems).toEqual(uncovered.map((sentence) => (
        { ...problem(answerPath, 'sentence-uncovered', 'warning'), message: expect.stringContaining(`"${sentence}"`) }
      )));
    });

    test('reports only the doubled section for Citations written twice, which is neither table', async ({ store }) => {
      await store.copyDemoStore();
      await enterFile(store, answerPath, [['## History', '## Citations\n\n## History']]);

      expect((await load(store.dir)).problems).toEqual([problem(answerPath, 'section-unknown')]);
    });

    test('reports link-unresolved for a Note link to a file that fails its own check, since that file is not a Note', async ({ store }) => {
      await store.copyDemoStore();
      await enterFile(store, companyPath, [['name: Demo Academy, LLC', 'name: \'\'']]);

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([
        problem(companyPath, 'field-invalid'),
        problem(dataEngineerPath, 'link-unresolved'),
        problem(opportunityPath, 'link-unresolved'),
        problem(contactPath, 'link-unresolved')
      ]);
      // Each opportunity's parts stay Notes: the opportunity passes its own check, so one broken link is reported once, where it is.
      // The Fit criteria and the other Companies' Notes don't link that Company, so they stay Notes too.
      expect(notes.map(({ path }) => path)).toEqual(demoStorePathsWithout(companyPath, dataEngineerPath, opportunityPath, contactPath));
    });

    test('reports Problems in path order, whichever rule found them', async ({ store }) => {
      const first = 'job-search/companies/a-co/a-co.opportunity.md';
      const second = 'job-search/companies/b-co/b-co.opportunity.md';
      await store.copyDemoStore();
      await store.write(first, 'No schema line.\n');
      await store.write(second, '---\nrole: [unclosed\n---\n');

      expect((await load(store.dir)).problems.map(({ path, rule }) => [path, rule])).toEqual([
        [first, 'schema-missing'],
        [second, 'front-matter-invalid']
      ]);
    });

    test('reports invalid front matter on every read, not only the first', async ({ store }) => {
      await store.write(opportunityPath, '---\nrole: [read twice\n---\n');
      const expected = [problem(opportunityPath, 'front-matter-invalid')];

      expect((await load(store.dir)).problems).toEqual(expected);
      expect((await load(store.dir)).problems).toEqual(expected);
    });
  });

  describe.concurrent('which files', () => {
    test('ignores Plain folders, views and non-Markdown files', async ({ store }) => {
      await store.copyDemoStore();
      await store.write('notes/scratch.md', 'A Plain file with no schema line.\n');
      await store.write('job-search/views/board.md', 'A view with no schema line.\n');
      await store.write('job-search/companies/demo-academy/demo-academy.posting.pdf', 'not Markdown');

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([]);
      expect(notes.map(({ path }) => path)).toEqual(demoStorePaths);
    });

    test('ignores an Original beside its Note', async ({ store }) => {
      await store.copyDemoStore();
      await store.write('job-search/companies/demo-academy/demo-academy.posting.original.pdf', 'No schema line.\n');

      const { notes, problems } = await load(store.dir);

      expect(problems).toEqual([]);
      expect(notes.map(({ path }) => path)).toEqual(demoStorePaths);
    });

    test('checks a company folder named views; only job-search/views is skipped', async ({ store }) => {
      const path = 'job-search/companies/views/views.opportunity.md';
      await store.copyDemoStore();
      await store.write(path, 'No schema line.\n');

      expect((await load(store.dir)).problems).toEqual([problem(path, 'schema-missing')]);
    });

    test('with paths, still resolves a named file\'s Note links against the whole store', async ({ store }) => {
      await store.copyDemoStore();
      const options = { paths: [opportunityPath] };

      expect((await load(store.dir, options)).problems).toEqual([]);

      await rm(join(store.dir, companyPath));
      expect((await load(store.dir, options)).problems).toEqual([problem(opportunityPath, 'link-unresolved')]);
      // The deleted file's own name now names no file; the opportunity's Problem stays out.
      expect((await load(store.dir, { paths: [companyPath] })).problems).toEqual([problem(companyPath, 'path-unknown')]);
    });

    test('with paths, reports only the named files\' Problems, and still returns every Note', async ({ store }) => {
      await store.copyDemoStore();
      // Named: a file with only a warning, so it is still a Note.
      const text = await store.editOpportunity('- 2026-12-10: drafting: created', '- 2026-12-10: drafting: created\n\n## Remarks');
      // Not named: a Note with no Problems, and a file with an error.
      const otherNotePath = 'job-search/companies/demo-academy/demo-academy.qa-engineer.opportunity.md';
      await store.write(otherNotePath, text.replace('demo-academy.opportunity', 'demo-academy.qa-engineer.opportunity'));
      await store.write('job-search/companies/other-co/other-co.opportunity.md', '---\nrole: [unclosed\n---\n');

      const { notes, problems } = await load(store.dir, { paths: [opportunityPath] });

      expect(problems).toEqual([problem(opportunityPath, 'section-order', 'warning')]);
      // `load` returns Notes in path order, which the default sort gives too.
      expect(notes.map(({ path }) => path)).toEqual([...demoStorePaths, otherNotePath].sort());
    });

    test.for(unknownPaths)('with paths, reports $rule for $why', async ({ rule, path }, { store }) => {
      await store.copyDemoStore();

      expect((await load(store.dir, { paths: [path] })).problems).toEqual([problem(path, rule)]);
    });

    test('with paths, reports path-unknown for a file outside the store, reached through ..', async ({ store }) => {
      await store.write('outside.md', 'A file beside the store.\n');
      await store.write('private-store/notes/scratch.md', 'A Plain file.\n');

      const { problems } = await load(join(store.dir, 'private-store'), { paths: ['../outside.md'] });

      expect(problems).toEqual([problem('../outside.md', 'path-unknown')]);
    });

    test('with paths, reports path-unknown for a symlink, since load reads no Note through one', async ({ store }) => {
      const link = 'job-search/companies/demo-academy/linked.opportunity.md';
      await store.copyDemoStore();
      await symlink(join(store.dir, opportunityPath), join(store.dir, link));

      expect((await load(store.dir, { paths: [link] })).problems).toEqual([problem(link, 'path-unknown')]);
    });

    test('with paths, reports path-unknown in a store folder that does not exist', async ({ store }) => {
      const { problems } = await load(join(store.dir, 'no-such-store'), { paths: [companyPath] });

      expect(problems).toEqual([problem(companyPath, 'path-unknown')]);
    });

    test('with several paths, reports each unknown one once and the known files\' Problems, in path order', async ({ store }) => {
      const unknown = 'job-search/companies/demo-academy/demo-academy.oportunity.md';
      await store.copyDemoStore();
      await store.editOpportunity('role: Senior Software Engineer', 'role: 42');

      const { problems } = await load(store.dir, { paths: [opportunityPath, unknown, opportunityPath, unknown] });

      expect(problems).toEqual([problem(unknown, 'path-unknown'), problem(opportunityPath, 'field-invalid')]);
    });

    test.for(silentPaths)('with paths, stays silent about $why', async ({ path }, { store }) => {
      await store.copyDemoStore();
      await store.write(path, 'No schema line.\n');

      expect((await load(store.dir, { paths: [path] })).problems).toEqual([]);
    });
  });
});
