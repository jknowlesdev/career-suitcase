# How do established methods structure reusable answers to interview and application questions?

Researched 2026-12-04. Primary sources: the US Office of Personnel Management (OPM) structured-interview training, its Senior Executive Service (SES) guide and 2025 hiring memos; the UK Civil Service Success Profiles; the structured-interview reviews by Levashina, Hartwell, Morgeson and Campion (2014), Huffcutt and colleagues (2001), and Campion and colleagues (2011, on competency modeling); DDI's STAR pages; Amazon's interview guidance; Greenhouse's help center and Job Board API; and O\*NET, ESCO and Lightcast. This file answers [How do established methods structure reusable answers to interview and application questions? (#33)](https://github.com/jknowlesdev/career-suitcase/issues/33). Its findings feed [How are answers to application and interview questions built from structured parts? (#34)](https://github.com/jknowlesdev/career-suitcase/issues/34).

Terms follow `GLOSSARY.md`. Statements marked *Judgment* are this research's reasoning, not a source's claim. Statements marked *Unverified* could not be traced to a primary source. The file surfaces options and decides nothing.

## Summary

- **Story formats are prompts for complete evidence, not scoring units.** STAR (Situation/Task, Action, Result) and OPM's CCAR (Challenge, Context, Action, Result) exist to make sure an answer holds context, the candidate's own actions, and an outcome. Structured interviews score each question against a *competency*, on anchored proficiency levels. No source found scores the STAR parts separately. Sources consistently ask for less context and more of *your* actions and measurable results.
- **Questions are classified two ways.** By *format*: past-behavior questions (what you did), situational questions (what you would do, with a dilemma) and future questions (without one). By *content*: the competency or construct probed. Past-behavior questions mostly measure experience; situational ones mostly measure job knowledge. Only past-behavior questions call for a Story.
- **Behavioral competency frameworks stay small; skills taxonomies are huge.** One interview covers 4–6 competencies (OPM). Whole frameworks run 5 qualifications with 15 sub-competencies (SES), 9 behaviors at 6 grade levels (UK), or 16 principles (Amazon). Competency-modeling practice says keep about 12, in at most two levels. Skills taxonomies list 13,939 (ESCO) to 34,000+ (Lightcast) items.
- **Recruiting systems link question → competency by hand-made, many-to-many tags.** Greenhouse links interview questions to "focus attributes", and one attribute can recur across interview stages. OPM checks each question-to-competency link by having a second expert group assign it independently. Candidate-side tools tag stories with 2–3 skills and suggest gaps against a posting. None documents a ranking algorithm.
- **What breaks:** too many competencies per question or story (halo effect; Greenhouse data shows lower comparability); competency words used as "buzzwords" without substance; "we" instead of "I"; stale examples; and question formats a Story cannot answer.
- **Tailoring is expected; drift has a research vocabulary.** Guidance says tailor the selection of examples and their emphasis to the posting. Levashina and Campion separate honest impression management from embellishing, fabricating, and omitting. Requiring elaboration or verification reduces faking. Limits are tight: 200 words per question in the 2025 US federal plan, which also requires applicants to certify they did not use AI.

## 1. Story formats and what gets scored

### The formats

| Format | Parts | Owner / primary source |
| --- | --- | --- |
| STAR | Situation or Task, Action, Result | DDI says it "introduced the STAR Method in 1974 with Targeted Selection" [DDI: STAR Method](https://www.ddi.com/solutions/behavioral-interviewing/star-method). OPM's structured-interview training uses the same three pieces [OPM: Structured Interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf) |
| STAR/AR | STAR plus Alternative action, Alternative result | DDI, for improvement feedback rather than selection [DDI: STAR Method](https://www.ddi.com/solutions/behavioral-interviewing/star-method) |
| CCAR | Challenge, Context, Action, Result | OPM, for SES qualifications [OPM: Guide to SES Qualifications, Aug 2025](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf) |
| CAR | Context, Actions, Results | Offered as the STAR alternative in a UK Civil Service employer's guidance [Wilton Park: Hints and tips on Behaviour examples](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf) |
| CARL, SOAR, PAR | CAR + Learning; Situation, Obstacle, Action, Result; Problem, Action, Result | Listed by prep tools such as JobMentis [JobMentis: Story Bank](https://www.jobmentis.com/en/story-bank). *Unverified:* no originating owner found |

DDI defines the parts as: Situation/Task, "Explain the situation or task so others understand the context"; Action, "Give details about what you or another person did to handle the situation"; Result, "Describe what was achieved by the action and why it was effective" [DDI](https://www.ddi.com/solutions/behavioral-interviewing/star-method). OPM's CCAR asks for a challenge "that YOU needed to overcome", actions "YOU took … in a linear fashion", and results that "align with the challenge highlighted" [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).

*Judgment:* the formats differ mainly in how they split the front matter (situation vs task vs challenge vs context vs obstacle). Action and Result are common to all, and a Learning part is optional. A schema can treat them as one shape: context, own actions, result, optional learning.

### What interviewers score

- **The unit is a question × competency pair, rated against anchored levels.** OPM tells interviewers to "individually rate the candidate's responses for each question/competency combination, one at a time", by reviewing the competency definition, "the example responses for each proficiency level" and their notes. Scales typically run "between 3 and 7 levels", with "at least 3" labeled [OPM: Structured Interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf). DDI likewise says "STARs are typically given in relation to a specific competency" and rated "against key competencies" [DDI](https://www.ddi.com/solutions/behavioral-interviewing/star-method).
- **STAR's job is completeness.** OPM says questions "should elicit three important pieces of information" (situation or task, action, result). Probes exist "to guide the candidate in providing the three important pieces of information necessary to accurately assess their response" [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf).
- **Anchored scales and per-question rating are core structure.** Campion, Palmer and Campion's 15-component typology includes "rating each answer or using multiple scales" and "using anchored rating scales". In Taylor and Small's meta-analysis of 19 past-behavior studies, anchored scales gave validity of .35 and interrater reliability of .77, against .26 and .73 without them [Levashina et al. 2014, pp. 244–245, 273–274](https://doi.org/10.1111/peps.12052) ([full text](https://apps.it.purdue.edu/sites/Home/DirectoryApi/Files/42d5154c-ccc5-403e-b3ed-edd69e3f6896/Download)).
- **Weight goes on own actions and results.** OPM SES lists as a pitfall "Excessive descriptions of challenges and context versus specific leadership actions and results", and "Too many actions described in terms of 'we' instead of 'I'". It asks that results be quantified ("numbers, percentages, and timelines") [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf). OPM's probes "Seek clarification when candidates say 'we did…'" [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf). Wilton Park: "Keep the situation and task parts brief. Concentrate on the action and the result", and "focus more words on the 'how' than the 'what'" [Wilton Park](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf). Amazon asks for "personal contributions and quantifiable results" [Amazon](https://www.aboutamazon.com/news/workplace/amazon-leadership-principles-interview).
- **Written answers get no probes.** "The sift panel cannot infer what is not included in the example and can only assess what you have actually written" [Wilton Park](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf).
- **Not every indicator is needed.** The UK guidance says "There is no expectation that you need to demonstrate every part of each example to be successful" [GOV.UK: Civil Service behaviours](https://www.gov.uk/government/publications/success-profiles/success-profiles-civil-service-behaviours). By contrast, the SES board expects "a majority of competencies in each ECQ" to be discussed [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).

*Unverified:* no source found that scores Situation, Action and Result separately, or that measures which part drives the rating.

## 2. Question taxonomies

### By format

- **Past-behavior questions (PBQs)** ask "what they did in past job-related situations", on the premise that past behavior predicts future behavior (Janz, 1982). **Situational questions (SQs)** ask what applicants "would do in hypothetical job-related situations" and, as originally designed, pose "a dilemma" (Latham et al., 1980). SQs without a dilemma "can be thought of as future questions (FQs)" [Levashina et al. 2014, pp. 266–269](https://doi.org/10.1111/peps.12052).
- **They measure different things.** When designed for the same characteristics, "SQs primarily measur[e] job knowledge or cognitive ability and PBQs primarily measur[e] experience and perhaps some personality facets". Mean uncorrected validities: SQs .25–.26, PBQs .31 (Taylor & Small 2002; Huffcutt et al. 2004). Researchers "commonly recommend the use of both" [Levashina et al. 2014, pp. 267–269](https://doi.org/10.1111/peps.12052).
- **Applicants without work experience** "may use nonwork experience in responding to PBQs, which is common in practice" (Gibb & Taylor, 2003) [Levashina et al. 2014, p. 268](https://doi.org/10.1111/peps.12052).
- OPM's training uses the same two kinds, behavioral and situational, and gives an example of each [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf).

### By content (construct or competency)

- Huffcutt, Roth, Conway and Stone built "a comprehensive taxonomy of 7 types of constructs" an interview could assess. In 338 ratings from 47 studies, personality and social skills were rated most, then mental ability and job knowledge [Huffcutt et al. 2001, abstract](https://scholarsmine.mst.edu/psysci_facwork/30). A course summary of the paper gives the shares: basic personality tendencies 35%, applied social skills 28%, mental capability 16%, knowledge and skills 10% [Donsbach outline (secondary)](https://web.pdx.edu/~mccunee/quant_621/Outlines/Huffcutt%20et%20al_%202001.doc). *Unverified:* the full list of seven category names, and these percentages, against the paper itself.
- The UK Success Profiles assess five elements: Ability, Technical, Behaviours, Strengths and Experience. Behavior questions ask for "specific times when you have shown a certain skill or behaviour". Strengths questions ask "about your interests and what you enjoy doing" [GOV.UK: Success Profiles candidate overview](https://www.gov.uk/government/publications/success-profiles/success-profiles-candidate-overview).

### Application-form questions

- **The ATS types them by answer format only.** Greenhouse's Job Board API gives each question a `label`, `required` and `fields` with a type: `input_file`, `input_text`, `input_hidden`, `textarea`, `multi_value_single_select` or `multi_value_multi_select`. The API documents no competency tag and no length-limit field [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html).
- **The US federal form has swung between essays and none.** A 2010 Presidential memorandum told agencies to "eliminate any requirement that applicants respond to essay-style questions" in initial applications [Presidential Memorandum, May 11, 2010](https://obamawhitehouse.archives.gov/the-press-office/presidential-memorandum-improving-federal-recruitment-and-hiring-process). The 2025 Merit Hiring Plan added "four short, free-response essay questions" for GS-05 and above. They mix motivation and values ("How has your commitment to the Constitution … inspired you to pursue this role"), competency ("Provide specific examples where you improved processes, reduced costs, or improved outcomes") and work ethic, each capped at 200 words [Merit Hiring Plan, May 29, 2025, p. 10](https://www.opm.gov/chcoc/transmittals/2025/Merit%20Hiring%20Plan%205-29-2025%20FINAL.pdf).
- **Self-rating questionnaires are a separate type.** Occupational questionnaires "ask applicants to self-report on their level of competence or proficiency in carrying out critical tasks and demonstrating critical competencies identified through job analysis". OPM now bars them for rating and ranking (effective September 30, 2025) [OPM: Guidance on the Use of Self-Reported Assessments, Feb 2026](https://www.opm.gov/policy-data-oversight/hiring-information/merit-hiring-plan-resources/guidance-on-the-use-of-self-reported-assessments.pdf).

*Unverified:* no primary source counts real application or interview questions by type, so "how many types cover most questions" has no direct answer. *Judgment:* the proxies point to a short list of format types (past-behavior, situational or future, motivation or values, strengths or preference, knowledge or technical, experience or eligibility), crossed with a small competency vocabulary.

## 3. Competency frameworks and granularity

| Framework | Top level | Detail level | Proficiency levels |
| --- | --- | --- | --- |
| OPM structured interview | 4–6 competencies per interview "unless the job is unique or at a particularly high level" | Each competency has a definition; example: Interpersonal Skills | 3–7, with example responses per level [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf) |
| US SES (2025) | 5 Executive Core Qualifications (ECQs) | "15 competencies, all specific to the ECQs" | Pass/fail board decision [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf) |
| UK Civil Service | 9 behaviors (e.g., "Seeing the big picture", "Working together", "Delivering at pace") | A bulleted list of effective behaviors per behavior per level, roughly 3–9 bullets (*count approximate*) | 6 grade-based levels, from AA/AO to Director and Director General [GOV.UK](https://www.gov.uk/government/publications/success-profiles/success-profiles-civil-service-behaviours) |
| Amazon | "These 16 guiding principles" | — | — [Amazon](https://www.aboutamazon.com/news/workplace/amazon-leadership-principles-interview) |
| O\*NET | Content Model domains | Abilities 52, Work Styles 21, Essential Skills 10, Transferable Skills 25, plus 8,753 software-skill examples | Rated per occupation [O\*NET Content Model](https://www.onetcenter.org/content.html) |
| ESCO v1.2.1 | Skills pillar: skills, knowledge, language, transversal | "3,039 occupations and 13,939 skills" | None [ESCO](https://esco.ec.europa.eu/en/about-esco/what-esco) |
| Lightcast Open Skills | Category → Subcategory → Skill | "34,000+ skills", typed as specialized skill, common skill or certification; new version monthly | None [Lightcast](https://lightcast.io/open-skills), [FAQ](https://lightcast.io/open-skills/faqs) |

**Competency-modeling practice** (Campion, Fink, Ruggeberg, Carr, Phillips & Odman, 2011) [full text](https://apps.it.purdue.edu/sites/Home/DirectoryApi/Files/0e3546ac-6f92-4520-bc41-d38da187f4e0/Download):

- **Anatomy.** A competency has "(a) a descriptive label or title; (b) a definition … in detailed behavioral terms …; and (c) a detailed description of the levels of proficiency". The authors define competencies as knowledge, skills, abilities and other characteristics (KSAOs), "with behaviors used to describe or illustrate the observable actions … (as in behavioral indicators)" (p. 239).
- **Granularity.** "There is a tension between a desire for detail on the one hand and a desire for simplicity and parsimony on the other." "It is considered better to have fewer and more detailed competencies than a large number of brief descriptors." In a hierarchy, "Two levels seem to be the preferred maximum". Boeing capped each job family at "10 to 12 general competencies and an additional 10 to 12 technical competencies"; Microsoft used "8 to 14 competencies applied to each role". The authors' advice: "keep it to around 12" (pp. 247–249).
- **Separate technical from general.** The Boeing split, and Microsoft's extra "Career Stage Profiles" layer per discipline and level, keep job-specific skills apart from cross-job competencies (p. 248).

ESCO notes "there is no distinction between skills and competences recorded in the ESCO skills pillar" [ESCO FAQ](https://esco.ec.europa.eu/en/about-esco/faq).

*Judgment:* two kinds of vocabulary sit under the word "competency". Behavioral frameworks run to tens of items with proficiency levels, and interview questions probe these (teamwork, conflict, influencing). Skills taxonomies run to tens of thousands of flat items (a language, a tool, a domain), and postings and resumes are matched against these. The career-suitcase **Competency** definition's examples ("a language, a practice, or a domain") sit nearer the skills end. The behavioral end is what most interview questions target.

## 4. Matching: question → competency → story → evidence

### How the recruiting side builds the links

- **Job analysis first.** OPM's eight steps run: review job analysis, determine competencies, write questions, write probes, write rating scales, pilot, write an interviewer's guide, document. The guide holds "Definitions of Competencies Being Assessed", "Questions and Rating Scales with Example Responses" and "Example Probes for Each Question" [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf).
- **Blind re-assignment checks each tag.** For behavioral questions, "A second group of SMEs should read the questions and identify the competency they believe fits best". Situational ones go through the same step [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf).
- **Greenhouse:** a scorecard is "a list of the skills, traits, and qualifications someone will need", and its attributes "are what the interview process will be designed to test and verify" [Greenhouse: Scorecard definitions](https://support.greenhouse.io/hc/en-us/articles/360007247412-Structured-hiring-Scorecard-definitions). Each interview kit gets focus attributes. "You can also link focus attributes to specific interview questions", and one attribute can appear in several stages [Greenhouse: Focus attributes](https://support.greenhouse.io/hc/en-us/articles/360018399451-Focus-Attributes-on-Scorecards). The overall vote is Definitely Not, No, Yes or Strong Yes [Greenhouse: Scorecard overview](https://support.greenhouse.io/hc/en-us/articles/4414777492891-Scorecard-overview).
- **Amazon** evaluates all candidates on its Leadership Principles, and "Each person will assess different aspects of your skills and experience" [Amazon](https://www.aboutamazon.com/news/workplace/amazon-leadership-principles-interview), [Amazon: interview loop](https://atoz.amazon/en-us/jobs/hiring-process/interview-loop).

### How the candidate side builds the links

- **OPM SES:** "Prepare a response outline for each ECQ using the CCAR method", covering most of its competencies; "using one or two examples per ECQ is recommended". Outlines may be consulted during the interview [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).
- **Amazon:** prepare "multiple examples for each Leadership Principle" [Amazon](https://www.aboutamazon.com/news/workplace/amazon-leadership-principles-interview); think of "stories and examples related to the requirements in the job description" [Amazon recruiters](https://aboutamazon.com/news/workplace/recruiters-offer-their-best-tips-for-interviewing-at-amazon).
- **UK:** "keep referring back to the job advert and the Success Profiles framework document for effective behaviour indicators" [Wilton Park](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf).
- **A prep tool (JobMentis):** each story is kept in one of five frameworks (STAR, CARL, SOAR, CAR, PAR) and tagged with the skills it shows, two or three per its template. Given a saved job or pasted posting, it "suggests the stories it asks for that your bank does not hold yet". One story can answer several questions. The page does not describe its matching or ranking method [JobMentis](https://www.jobmentis.com/en/story-bank).
- *Unverified:* the "interview preparation grid" in Gayle Laakmann McDowell's *Cracking the Coding Interview* (stories as columns, question themes as rows) is widely cited, but the primary text was not checked.

### What breaks

- **Halo.** OPM warns against "Allowing ratings of performance in one competency to influence ratings for other competencies" [OPM](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/structured-interviews.pdf).
- **Too many attributes per interview.** Greenhouse analyzed about 10.3 million scorecards from about 1.28 million interviews. Comparability "is 31 - 38% higher when an interview uses Focus Attributes", and "assigning three to five Focus Attributes in an interview appears to strike a good balance" [Greenhouse](https://www.greenhouse.com/uk/guidance/how-focus-attributes-improve-comparability-of-interview-scorecards). Also: "the more attributes you add to the scorecard, the more interviews you will need" [Greenhouse](https://support.greenhouse.io/hc/en-us/articles/360007247412-Structured-hiring-Scorecard-definitions).
- **Tags without substance.** SES pitfall: "Mention of the competencies as 'buzzwords', with no substantive information" [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).
- **Attribution and age.** "We" instead of "I" (above). SES also discourages "Describing experiences over 10 years old" [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).
- **Transparency changes scores.** In four studies, transparent interviews (applicants told the dimensions, or given the questions in advance) "led to higher interview ratings". Separately, applicants' ability to identify what is measured "was related to their ratings" (König et al., 2007) [Levashina et al. 2014, pp. 250–251](https://doi.org/10.1111/peps.12052).
- **Probes can cue faking.** Levashina and Campion (2007) found "probing actually increased faking", because applicants read it "as a cue signaling what types of answers were important" [Levashina et al. 2014, p. 272](https://doi.org/10.1111/peps.12052).
- *Judgment:* two more failure points follow from the sources above. (1) **Vocabulary mismatch.** An employer's framework (9 UK behaviors, 16 Amazon principles, 5 SES qualifications) rarely lines up one-to-one with a personal tag set, so each posting needs a crosswalk. (2) **Format mismatch.** A situational or strengths question has no Story to retrieve; forcing one answers a different question.

## 5. Reuse versus tailoring without drifting from the facts

- **Tailoring is the norm, in selection and emphasis.** "Tailor your responses on strengths within the behavior to the job that you are applying for"; "Underline any key words and phrases in the job advert to include in your examples"; levels differ by grade [Wilton Park](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf). SES asks for "the 'before' and 'after'" and results that "align with the challenge highlighted" [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf).
- **Where tailoring becomes drift.** Levashina and Campion (2007) separate honest impression management ("when applicants describe their real accomplishments") from four deceptive kinds: "slight image creation—distorting or embellishing prior experiences"; "extensive image creation (EIC)—intentional fabrication"; "image protection (IP)—intentionally omitting or masking undesirable experiences"; and "deceptive ingratiation". Structure decreased faking, and applicants faked more on SQs than PBQs. EIC helped interview outcomes in one study and hurt mock-interview ratings in another (Swider et al., 2011) [Levashina et al. 2014, pp. 258–259](https://doi.org/10.1111/peps.12052). Wilton Park: "Be careful not to take credit of something that you did not do" [Wilton Park](https://www.wiltonpark.org.uk/app/uploads/2024/04/Hints-and-tips-on-Behaviour-examples.pdf).
- **Verification reduces faking.** "requiring elaboration for biodata items reduces faking" (Levashina, Morgeson & Campion, 2012; Schmitt & Kunce, 2002) [Levashina et al. 2014, p. 272](https://doi.org/10.1111/peps.12052). For federal self-rating questionnaires, items should be verifiable against the resume, and "some policies require that the staffing specialist change the applicant's self-report score" when a claim cannot be verified [OPM FAQ](https://www.opm.gov/frequently-asked-questions/assessment-policy-faq/occupational-questionnaires/what-can-we-do-if-an-applicant-does-not-have-the-experience-they-claimed-to-have-or-indicated-on-an-occupational-questionnaire-eg-cannot-verify-via-the-applicants-resume/). OPM dropped them for ranking because they "lack the ability to distinguish a top performer from an average performer" [OPM, Feb 2026](https://www.opm.gov/policy-data-oversight/hiring-information/merit-hiring-plan-resources/guidance-on-the-use-of-self-reported-assessments.pdf). One prep tool says its AI does not add figures the user did not provide [JobMentis](https://www.jobmentis.com/en/story-bank).
- **Length limits are tight and vary.**
  - 200 words per essay question [Merit Hiring Plan, p. 10](https://www.opm.gov/chcoc/transmittals/2025/Merit%20Hiring%20Plan%205-29-2025%20FINAL.pdf).
  - SES: a two-page resume, "no less than 11pt font and 0.8 margins", replacing "10-page narrative essays" [OPM SES guide](https://www.opm.gov/policy-data-oversight/senior-executive-service/reference-materials/guide-to-ses-qualifications.pdf), [OPM SES memo, May 29, 2025](https://www.opm.gov/chcoc/transmittals/2025/OPM%20SES%20Hiring%20Memo%205-29-2025%20FINAL.pdf). The SES interview is five questions in 45 minutes.
  - UK: no limit is stated in the central guidance [GOV.UK](https://www.gov.uk/government/publications/success-profiles/success-profiles-candidate-overview); limits are set per advert. *Unverified:* the often-quoted 250-word UK limit.
  - Wilton Park: "Don't get caught up telling a story … Just give enough to show - how you went about the task, why you did it the way you did".
- **Who may draft.** Merit Hiring Plan applicants "will be required to certify that they are using their own words, and did not use a consultant or AI (such as a large language model [LLM])" [Merit Hiring Plan, p. 10](https://www.opm.gov/chcoc/transmittals/2025/Merit%20Hiring%20Plan%205-29-2025%20FINAL.pdf). *Unverified:* whether this rule is still in force as of this writing.

## 6. Implications for the proposed chain

The chain proposed in [How are answers to application and interview questions built from structured parts? (#34)](https://github.com/jknowlesdev/career-suitcase/issues/34): question as asked → question type → **Competencies** → **Stories** citing Fact bank ids (`F-NNNN`) → Answer for one **Job opportunity** within its limit. Options and trade-offs only; that ticket decides.

**Question → question type.**
- Options: (a) a format-only type (past-behavior, situational or future, motivation or values, strengths, knowledge, experience or eligibility); (b) format plus the employer's stated framework (for example, Amazon principle or UK behavior).
- Trade-off: the format decides *whether* Stories apply at all; only past-behavior questions call for one (section 2). Postings arrive untyped (the Greenhouse API carries no competency tag), so the type is always inferred, by an agent or the User. Inference can be checked the way OPM checks its own tags: a second, independent assignment.

**Question type → Competencies.**
- Options: (a) a small personal vocabulary of about 12 behavioral Competencies, in at most two levels, crosswalked to each employer's framework; (b) store each employer's framework as its own tag set; (c) use public taxonomy ids (ESCO, O\*NET, Lightcast) for skill-type Competencies.
- Trade-off: (a) follows competency-modeling practice and stays memorable, but needs a crosswalk per posting. (b) needs no crosswalk but fragments the bank. (c) is precise for skills but has no behavioral layer and no proficiency levels.
- Open point: the glossary's **Competency** today leans to skills (language, practice, domain), while interview questions probe behavioral competencies. Whether one record kind covers both, or two kinds are needed, is for that ticket to settle.

**Competencies → Stories.**
- The link is many-to-many in every source (one story, several questions; several examples per competency).
- Bounds seen in practice: 1–2 examples per SES qualification; "multiple" per Amazon principle; 2–3 skill tags per story in one tool; 3–5 competencies per interview.
- Risks: halo, from over-tagging one Story; and the "buzzword" failure, a tag with no supporting action.
- Options: cap tags per Story; record a strength or primary flag per tag; require each tag to point at the action that shows it.

**Stories → Fact bank ids.**
- A Story's parts line up with what scorers look for: context (brief), own actions ("I", in order), result (quantified, aligned with the challenge), optional learning.
- *Judgment:* facts would most naturally back the result figures, the role and attribution, and the date. The date lets a recency check flag examples over about 10 years old.
- The deceptive impression-management types give a drift checklist:
  - embellishment: wording stronger than the fact;
  - fabrication: a claim with no fact behind it;
  - omission: harder to check mechanically.
- Required elaboration and verification reduce faking in the research. *Judgment:* fact citations play the same role.

**Story → Answer for one Job opportunity within a limit.**
- Tailoring by selecting Stories and stressing the posting's terms is sanctioned. Changing facts is not.
- Limits run from 200 words per question, to a two-page resume, to about nine minutes per interview question. Written answers must be complete on the page; interview answers can lean on probes.
- Options:
  - Store each Story once at full length and derive Answers per limit; or store pre-cut variants (short or long).
  - Record which Stories went to which employer, as some prep tools do.
- Some postings forbid AI drafting (the 2025 federal certification). *Judgment:* an Answer record may need to note that rule for its Job opportunity.

**Interview prep.** OPM, DDI, UK and SES guidance use one structure for both written and spoken answers. The differences are length, probes, and whether notes may be consulted (SES allows an outline). *Judgment:* this suggests one chain could serve both uses, with the delivery step differing.

## Could not verify

- The full list of seven category names in Huffcutt et al. (2001), and the per-category percentages (taken from a secondary course outline).
- An originating source for CAR, CARL, SOAR and PAR. DDI's own definition of a "false STAR" (its pages link to the term without defining it).
- Any study that scores STAR parts separately.
- McDowell's interview preparation grid, from the primary text.
- The commonly quoted UK 250-word limit and 1–7 sift scale. Both appear to be set per department or advert.
- Campion, Palmer and Campion's (1997) own list of "better" question types (seen only through Levashina et al. 2014).
- Whether repeating one story across interviewers in a loop is penalized (no primary source addresses it).
- The matching or ranking method of any prep tool or ATS. None is documented publicly.
- Whether the 2025 federal essay questions and AI certification are still in use in December 2026.
