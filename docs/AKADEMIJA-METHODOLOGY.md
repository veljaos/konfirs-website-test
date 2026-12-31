# Konfirs Akademija: Learning Methodology and Build Rules

**Audience:** the coding agent building akademija.konfirs.com, and anyone who later authors a course.
**Suggested location in the repo:** `docs/AKADEMIJA-METHODOLOGY.md`
**Version:** 1.0, 27.12.2026.

---

## 0. How to use this file

This file defines **how Akademija teaches** and what the platform must support so that every course, on any topic, follows the same method.

- It does **not** redefine the stack, design, payments or launch scope. Those stay in `KONFIRS-WEB-BUILD-BRIEF.md` and later instructions. If the two conflict on a technical matter, the build brief wins. If they conflict on how a lesson, test or course is structured, this file wins.
- **Inspect the existing code first.** Map the concepts below onto what is already there and extend it. Do not rebuild working parts only to match names used here. Collection and field names are suggestions, the behaviour is the requirement.
- Decide implementation details yourself and report what you decided and why at the end of each block. Stop only for the items in section 13, or when something cannot be undone.
- **MUST** is required. **SHOULD** is the default, deviate only with a stated reason. **MAY** is optional.

### The one-sentence philosophy

> Akademija does not sell lectures. It sells the ability to handle a real business situation correctly, and it proves that ability.

---

## 1. The learner

Adults who work: accountants, small-company owners, directors, administrative staff. Assume that they:

- have little time and often study in 10-minute gaps, frequently on a phone
- arrive with a concrete problem, a deadline or a fear of a penalty
- already know something, and some of what they know is outdated or wrong
- differ widely in prior knowledge inside the same course
- dislike being treated like schoolchildren

**Consequences for the build:** progress is saved at every step, any lesson can be resumed, everything works on a phone, a learner can test out of what they already know, and the tone is professional.

---

## 2. The six principles

Every course MUST follow all six. "Evidence" states how far the principle can be trusted.

| #   | Principle                                                        | Rule for the author                                                 | What the platform must provide                                             | Evidence                                               |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------ |
| P1  | **Start from the end** (backward design, constructive alignment) | Write the outcome, then the assessment, then the content            | Objectives as first-class data, linked to lessons and questions            | Widely accepted design practice                        |
| P2  | **Teach through real tasks** (Merrill)                           | Problem, recall what you know, demonstration, practice, use at work | A reusable case bank and case-based lesson blocks                          | Good. Simulations show large effects on complex skills |
| P3  | **Do not overload** (Sweller, Mayer)                             | One new idea per lesson, nothing decorative                         | Short lessons, segmented video, no autoplay, no distracting motion         | Strong                                                 |
| P4  | **Fade the support** (van Merriënboer, Kalyuga)                  | Worked example, then partly completed case, then independent case   | Three support levels per case, and skipping ahead for experienced learners | Strong                                                 |
| P5  | **Retrieve, and space it out** (Bjork, Karpicke)                 | Make learners recall, repeatedly, over days                         | Low-stakes questions and scheduled follow-ups                              | Strong                                                 |
| P6  | **Protect motivation** (Deci and Ryan)                           | Give choice, visible progress, connection to others                 | Learning paths, honest progress display, cohorts                           | Good                                                   |

### Notes that affect implementation

- **P4, expertise reversal.** Detailed guidance helps beginners and slows down experienced people. The diagnostic test (section 5) exists for this reason. Never force an experienced learner through every worked example.
- **P5, schedule.** The default follow-up is after **2, 7 and 30 days**. The exact intervals matter less than the fact that practice is spaced, so they MUST be editable per course in the admin.
- **Feeling is not learning.** In a controlled Harvard study, students felt they learned more from polished lectures but scored higher after active work. Never use satisfaction ratings as the only measure of quality.

### Do not build on these

- **Learning styles** (visual, auditory, kinaesthetic). There is no good evidence that matching teaching to a style helps. Do not add a "what is your learning style" quiz.
- **"We remember 10% of what we read, 90% of what we do."** These percentages have no research origin. Never use them in marketing copy.
- **Points, badges and leaderboards as the main motivation.** No public leaderboards. Open Badges are a credential, not a game mechanic.
- **Knowles' andragogy as proof.** It is a useful reminder of what adults need, not a tested theory of instruction.

---

## 3. Course types

Topics will vary greatly. The **lesson type** is what decides the structure. A course can combine types, a single lesson has exactly **one**.

### T1. Concept (`pojam`)

_"Šta su zalihe", "Čime se razlikuju DOO i preduzetnik"_

**Goal:** recognise and explain the concept, tell it apart from similar ones.
**Sequence:** question or everyday situation → explanation (animation or illustration) → clear example → **counterexample** → sorting or classification task → 2 to 3 questions.
**Typical failure:** a definition with no counterexample.

### T2. Procedure (`postupak`)

_"Prijava na ePorezi", "Podnošenje zahteva kroz eBolovanje"_

**Goal:** complete the steps independently.
**Sequence:** when and why you need this → **prerequisites** (accounts, certificates, authorisations) → whole procedure in one view → screen recording split into steps → learner does it → what to do when it fails → downloadable checklist.
**Platform needs:** branching (for example, certificate in the cloud or on a card), links to prerequisite lessons, a step list next to the video.
**Typical failure:** one long recording that cannot be searched by step.

### T3. Regulatory change (`novina u propisu`)

_"Nova pravila za ispravku prethodnog poreza"_

**Goal:** apply the new rule to one's own company from the correct date.
**Sequence:** who is affected and from when → old and new side by side → 3 to 5 cases, including one on the **transition date** → what to do this week → checklist.
**Platform needs:** effective date, legal source, visible "verified on" date, notification to past participants when the lesson changes.
**Typical failure:** retelling the law without cases.

### T4. Decision (`odlučivanje`)

_"Da li smem da odbijem ovaj PDV", "Čitanje bruto bilansa"_

**Goal:** judge correctly in a situation that is not identical to the example.
**Sequence:** situation with an open question → learner **commits to an answer first** → consequence → expert reasoning → varied cases with fading support → mixed cases without hints → discussion or live review.
**Platform needs:** branching scenarios, attached documents (invoice, bruto bilans), free-text reasoning, instructor feedback.
**Typical failure:** every case looks the same, so the learner recognises the pattern instead of reasoning.

### Choosing the type

```text
Must the learner click or fill in something in a fixed order?   -> T2 Procedure
Did a rule change, and is the change the reason for the lesson? -> T3 Regulatory change
Must the learner judge a situation with several valid paths?    -> T4 Decision
Otherwise                                                       -> T1 Concept
```

---

## 4. Course formats

The format is independent of the lesson type.

| Format              | Structure                                                              | Suited to                    |
| ------------------- | ---------------------------------------------------------------------- | ---------------------------- |
| **Free lesson**     | One T1 or T2 lesson, open to everyone                                  | Reach, trust, search traffic |
| **Mini course**     | 3 to 7 lessons, one problem, self-paced                                | One concrete problem         |
| **Cohort course**   | 3 to 4 weeks, fixed dates, live case review each week                  | Complex topics, mainly T4    |
| **Live seminar**    | One date, one topic, recording and test afterwards                     | Regulatory changes           |
| **Company package** | Any of the above for several employees, with a summary for the company | Employers                    |

- Target cohort size SHOULD be **15 to 20**, with an editable capacity and a waiting list. Platform data from another provider shows the highest completion for groups of 11 to 25. This is a correlation, not proof.
- Live sessions MUST be used for cases, questions and feedback. Explanations belong in the recordings.
- Prices, capacity, dates and availability MUST be editable in the admin.

---

## 5. Standard course flow

```text
Course page
  -> Enrolment
  -> Diagnostic test          (may unlock skipping)
  -> Lesson: situation -> attempt -> explanation -> practice -> feedback
  -> Module check             (mixed questions, including earlier modules)
  -> Final assessment         (proctored only if the course requires it)
  -> Certificate
  -> Follow-ups: day 2, 7, 30
  -> "Have you used this at work?" survey
```

1. **Course page.** States the outcome, who it is for, **who it is not for**, prerequisites, duration, what the learner takes away, and the date the content was last verified.
2. **Diagnostic test.** 5 to 10 questions. It is never graded and never blocks access. A correct result on an objective MAY mark its lessons as optional. The result is stored as the baseline.
3. **Attempt before explanation.** In T3 and T4 lessons the learner answers first and gets the explanation afterwards.
4. **Module check.** At least one third of the questions come from earlier modules.
5. **Final assessment.** Uses new cases, never the ones shown in lessons.
6. **Follow-ups.** 3 questions each, under 2 minutes, opened from an imejl through a secure link. Learners can switch them off. They never affect the certificate.

### Lesson length

- One lesson has one objective. Target **5 to 8 minutes of video or reading**, plus practice.
- A video longer than 10 minutes MUST trigger an editor warning. It does not block publishing, because recordings of live seminars are longer. Those MUST have chapters.

---

## 6. Assessment and feedback

### Objectives

Each objective is one observable ability, written as **"Posle ovoga umete da..."** followed by a verb that can be checked.

- Good: _"Posle ovoga umete da odredite da li firma ima pravo na odbitak prethodnog PDV-a."_
- Not acceptable: _"Razumete PDV", "Upoznati ste sa novinama"_

### Question rules

- Each question belongs to **exactly one objective**.
- Prefer a situation over a definition. "Dunavik Solutions d.o.o. je primila fakturu..." is better than "Šta je prethodni porez?"
- **Every answer option has its own explanation**, including the wrong ones. It says why someone might think so and where the reasoning fails.
- Wrong options come from real mistakes, not from invented nonsense.
- No "sve navedeno", no trick wording, no double negatives.
- 3 good options are better than 5 weak ones.

Supported question types: single choice, multiple choice, ordering of steps, matching, numeric entry with tolerance, classification, case with an attached document, and free text reviewed by an instructor.

### Practice and exams are different things

|                     | Practice                       | Exam                                                 |
| ------------------- | ------------------------------ | ---------------------------------------------------- |
| Purpose             | Learning                       | Proof                                                |
| Attempts            | Unlimited                      | Limited, editable                                    |
| Feedback            | Immediate, after each question | After submission, without exposing the question bank |
| Questions           | Can repeat                     | Drawn at random from a bank, balanced by objective   |
| Proctoring          | **Never**                      | Only if marked as proctored                          |
| Affects certificate | No                             | Yes                                                  |

- Default passing score is **80%**, editable per course. This is a convention, not a research finding.
- A course MAY define **critical objectives** that must be passed regardless of the total score.
- After a failed exam, show which **objectives** were weak and link to those lessons.

### Proctored exams

Some exams must be seriously proctored (screen, eye tracking, everything else closed). Apply these rules:

- Proctoring is a property of the **exam**, off by default.
- Before payment, the learner sees that the exam is proctored, what is recorded and which equipment is needed.
- Before starting, there is a device check and a practice run that does not count.
- Signals (gaze, tab change, second face, sound) are **flags for human review**. They MUST NOT fail anyone automatically, because gaze detection produces false alarms.
- Store only what is needed, encrypted, with an editable retention period and automatic deletion.
- Offer an alternative for people who cannot use the system, for example because of a visual impairment.
- **Technical limit:** a normal website cannot close or block other programs on the learner's computer. It can only detect loss of focus, leaving full screen and screen-share changes. True lockdown needs a separate desktop application. See section 13.

---

## 7. Content standards

### Legal and tax accuracy

This is the largest risk in Akademija. A well-designed lesson with a wrong rule causes real damage.

- **The agent MUST NOT write legal, tax or accounting facts from its own knowledge into published content.** Drafts are allowed only with the status `needsExpertReview`.
- Every T3 lesson, and every lesson that states a rule, MUST have: legal source, `effectiveFrom`, `verifiedOn`, `verifiedBy`, `reviewBy`.
- When `reviewBy` passes, the lesson appears in an admin list "Za proveru" and the responsible person gets an imejl. The lesson stays online unless the admin chose otherwise.
- Amounts and rates that change yearly (non-taxable amount, contribution bases, thresholds) MUST come from central yearly parameters in the CMS, never typed into lesson text. A video that contains such amounts carries the note _"Iznosi se menjaju iz godine u godinu"_.
- If the exact article number is not known, refer to the law generally ("u skladu sa zakonom kojim se uređuje računovodstvo"). Never invent an article number.

### Video and animation

- Show and narrate together. Do not put the full narration on screen as text.
- Point to the thing being discussed (highlight, zoom, arrow) at the moment it is mentioned.
- Animation is for concepts and processes. Screen recording is for procedures.
- People appear in a scene only when they are needed to understand it.
- Every video has captions, a transcript, chapters if longer than 5 minutes, and speed control. No autoplay.

### Language

- Three versions: Serbian Latin, Serbian Cyrillic, English. This includes images that contain text. If a translation is missing, say so openly instead of silently showing another language.
- "Konfirs d.o.o. Beograd" always stays in Latin script. Product names, URLs, codes and form field names must be protected from automatic transliteration.
- Always capitalise the formal address in texts for learners: Vi, Vam, Vaš.
- The word is **imejl**. Dates are written `DD.MM.YYYY.` without spaces.
- Explain a technical term on first use and link it to its T1 lesson, if there is one.

### Cases

- Use the approved demo companies (Dunavik Solutions, Morava Trade Group, Vektor Plus, Zlatni Horizont, Nova Era Systems, Balkan Vision, Sigma Projekt, all d.o.o.). Never use data from real clients.
- Keep one company through a whole course, so the learner does not have to learn a new context each time.
- Each T4 objective needs at least **4 cases**: worked, partly completed, independent, and one with a misleading detail.

### Accessibility

WCAG 2.2 AA: keyboard operation, visible focus, sufficient contrast, reduced motion respected, no information carried by colour alone. Drag-and-drop tasks MUST have a keyboard alternative.

---

## 8. Data model

Suggested entities. Reuse existing ones where they already cover the need.

### Content (Payload CMS)

| Entity         | Key fields                                                                                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `courses`      | title, slug, outcome, audience, notFor, prerequisites, format, level, modules, objectives, passingScore, followUpDays `[2,7,30]`, examRequired, badge image, price data, status, version |
| `modules`      | title, order, lessons                                                                                                                                                                    |
| `lessons`      | title, **type** (`concept`, `procedure`, `regulatoryChange`, `decision`), objective, blocks, duration, prerequisites, downloads, legal metadata, version                                 |
| `objectives`   | statement, course, critical (boolean)                                                                                                                                                    |
| `cases`        | company, situation, documents, objective, **supportLevel** (`worked`, `partial`, `independent`), misleadingDetail, solution, reasoning                                                   |
| `questions`    | type, stem, options with **per-option feedback**, objective, usage (`diagnostic`, `practice`, `exam`, `followUp`), status, version                                                       |
| `legalSources` | title, gazette reference, URL, effectiveFrom, verifiedOn, verifiedBy, reviewBy                                                                                                           |
| `cohorts`      | course, start and end, capacity, sessions with meeting links, instructor                                                                                                                 |
| `instructors`  | name, title, biography, photo                                                                                                                                                            |

### Learner data

| Entity               | Key fields                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `enrolments`         | user, course, **courseVersion**, cohort, company, payment status, access dates                               |
| `progress`           | enrolment, lesson, state, last position                                                                      |
| `attempts`           | enrolment, assessment type, **snapshot of questions and versions**, answers, score per objective, timestamps |
| `followUps`          | enrolment, due date, sent, opened, score                                                                     |
| `certificates`       | enrolment, courseVersion, number, issue date, signing status, verification token, badge data                 |
| `applicationSurveys` | enrolment, used at work (yes, partly, no), obstacle, example                                                 |

### Rules

- **Version everything that affects a result.** When a question or lesson changes, old attempts and certificates keep pointing to the version the person actually saw.
- An active learner stays on the course version they started, unless the author marks the change as a **mandatory correction** (for example, a legal error). In that case the learner is notified.
- Learner data is separate from public content and never reachable through public API responses. Correct answers MUST NOT be sent to the browser before submission.
- Everything an editor may want to change (intervals, thresholds, texts, imejl templates, warnings) is editable in the admin.

### Lesson blocks

Lessons are assembled from Payload blocks. Minimum set:

`Situation`, `CommitAnswer`, `Explanation`, `Video`, `Animation`, `StepList`, `BranchChoice`, `WorkedExample`, `CaseTask`, `OldVsNew`, `Classify`, `QuestionSet`, `DocumentViewer`, `Checklist`, `CommonMistake`, `LegalSource`, `KeyTakeaway`, `Reflection`

When a lesson type is chosen, the editor SHOULD be pre-filled with the block sequence from section 3. The author can reorder, add and remove blocks.

---

## 9. Publishing gate

The method must be enforced by the system, not by memory. Publishing is **blocked** until all of these pass, and the editor shows exactly what is missing:

- [ ] The course has an outcome that starts with "Posle ovoga umete da" (or the equivalent in the other languages)
- [ ] Every lesson has exactly one type and one objective
- [ ] Every objective has at least 2 practice questions, and 3 exam questions if there is an exam
- [ ] Every answer option has an explanation
- [ ] No question used in the exam also appears in practice
- [ ] Every lesson that states a rule has complete legal metadata and a named verifier
- [ ] No content has the status `needsExpertReview`
- [ ] Videos have captions and a transcript
- [ ] A review date and a responsible person are set

**Warnings** that do not block: video over 10 minutes, a lesson without practice, a T1 lesson without a counterexample, a T4 objective with fewer than 4 cases, a missing translation, no pilot recorded.

An administrator MAY override a block with a written reason, which is logged. **Expert review of legal content cannot be overridden.**

Before the first paid run, a course SHOULD be tried by 3 to 5 real participants. Record where they stopped and what they misunderstood.

---

## 10. Certificates

Follow the decisions already made:

- One **Sertifikat** per completed training, electronic only. A **Potvrda** is issued only on request, as a plain Liro Folio document.
- The director signs each certificate **manually**. The system therefore needs the states `earned → awaitingSignature → signed → issued`, a list of those waiting, download for signing, and upload of the signed file. The learner is told the certificate is being prepared.
- **Open Badges 3.0** is issued with the certificate. The badge lists the objectives achieved, not only the course title.
- A public verification page shows validity, name, course, date and course version, and nothing else.
- For courses based on regulations, the certificate states the date up to which the content was current.
- Texts MUST NOT suggest that the certificate brings continuing-education points or is a state-recognised qualification.

---

## 11. Measuring whether it works

| Level                | Question                                   | Measure                                                                       |
| -------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| 1. Reaction          | Was it worth their time?                   | Short survey at the end                                                       |
| 2. Learning          | Did they learn?                            | Final result compared with the diagnostic, per objective                      |
| 3. Retention and use | Do they still know it, and do they use it? | Day 30 result and survey                                                      |
| 4. Result            | Did anything improve for the company?      | For company packages: errors or questions before and after, agreed in advance |

**Admin report per course:** enrolled, started, completed, drop-off **by lesson**, gain per objective, day 30 retention, hardest questions, questions almost everyone answers correctly, survey answers.

- Report medians and the number of participants. With fewer than 20 participants, show the label "mali uzorak".
- Diagnostic and final questions must be of similar difficulty, but not identical.
- A company sees only completion and overall results for its employees, and employees are told this **before** enrolling. Individual answers are not shown to the employer.

**When to act**

| Signal                                | Likely cause                           | First thing to try                  |
| ------------------------------------- | -------------------------------------- | ----------------------------------- |
| Many stop at the same lesson          | Too long, or a missing prerequisite    | Split it, add the prerequisite      |
| Good final result, poor day 30 result | Not enough spaced practice             | More follow-ups and mixed questions |
| Good knowledge, not used at work      | No tool, or an obstacle in the company | Add a checklist or template         |
| High satisfaction, low gain           | Entertaining but passive               | Replace explanation with cases      |
| Most pass the diagnostic              | Course is too easy for its audience    | Change level or audience            |

---

## 12. Build order

The launch scope and date come from the build brief. This is the priority **among the additions in this file**.

**A. Foundation, cannot be added cheaply later**
Objectives, lesson types, question bank with per-option feedback, versioning, attempt snapshots, legal metadata, publishing gate.

**B. Learning flow**
Lesson blocks and templates per type, diagnostic test, practice, final assessment, results by objective, certificate states.

**C. After the first participants**
Follow-ups on day 2, 7 and 30 (the first ones are due two days after the first completion, so scheduling must exist at launch), reports, cohort tools, company packages.

**D. Later, behind a feature flag, off by default**
AI tutor. If it is approved:

- answers only from verified Akademija content and links to the lesson it used
- gives hints and questions first, not the full solution
- says when it does not know and directs the learner to written contact
- is unavailable during exams
- never gives advice about the learner's own company as if it were a consultant
- is tested on one course against a fixed set of questions before wider use

### Acceptance test for the foundation

The foundation is done when an editor with no developer can, using only the admin:

1. create one lesson of each of the four types from its template
2. be **stopped** from publishing when an explanation or legal source is missing
3. publish a course, complete it as a learner on a phone, and see the result by objective
4. change a question and confirm that the earlier attempt still shows the old version
5. receive the first follow-up (with the clock moved forward in the test environment)

Automate 2, 3, 4 and 5 as end-to-end tests.

---

## 13. Decisions that belong to Veljko

Do not decide these alone. Build so that either answer works, and list them in the report.

1. **Proctoring level.** Browser-based monitoring, or a separate lockdown application. The requirement "everything else shut off" cannot be fully met in a browser.
2. **Proctoring and privacy.** Face and gaze recording needs a legal basis, a notice and probably an impact assessment under the personal data protection law. Needs a legal check before the first proctored exam.
3. **First paid course** and its price.
4. **Exam retakes:** how many, and whether they are paid.
5. **Length of access** to a purchased course, and whether later legal updates are included.
6. **AI tutor:** yes or no, and which provider.
7. **Who verifies** legal content when Veljko is the author. A second person SHOULD check it.

---

## 14. Worked example

Use this as seed data for development. **The tax content is a draft with the status `needsExpertReview`** and must be checked against the law in force before anyone outside the team sees it.

**Course:** _Da li smem da odbijem ovaj PDV?_
**Format:** mini course, 5 lessons
**Outcome:** _Posle ovoga umete da za primljenu fakturu odredite da li firma ima pravo na odbitak prethodnog PDV-a i da to obrazložite._
**For:** bookkeepers and small-company owners in the PDV system
**Not for:** companies outside the PDV system
**Take-away:** one-page checklist _"Provera fakture pre odbitka"_

| #   | Lesson                         | Type      | Objective: "umete da..."                 |
| --- | ------------------------------ | --------- | ---------------------------------------- |
| 1   | Šta je prethodni PDV           | Concept   | razlikujete prethodni i obračunati PDV   |
| 2   | Uslovi za odbitak              | Decision  | proverite da li su ispunjeni svi uslovi  |
| 3   | Kada odbitka nema              | Decision  | prepoznate nabavke bez prava na odbitak  |
| 4   | Provera fakture korak po korak | Procedure | proverite fakturu pomoću kontrolne liste |
| 5   | Pomešani slučajevi             | Decision  | donesete odluku bez pomoći               |

### Lesson 3 in blocks

```yaml
title: Kada odbitka nema
type: decision
objective: Posle ovoga umete da prepoznate nabavke bez prava na odbitak.
status: needsExpertReview
blocks:
  - Situation: >
      Dunavik Solutions d.o.o. kupuje putnički automobil za direktora.
      Faktura je ispravna i na njoj je iskazan PDV.
  - CommitAnswer: Da li firma sme da odbije taj PDV? Odgovorite pre objašnjenja.
  - Explanation: Zašto ispravna faktura sama po sebi nije dovoljna.
  - WorkedExample: Automobil, sa celim tokom razmišljanja.
  - CaseTask: { supportLevel: partial, topic: Poslovni ručak sa kupcem }
  - CaseTask: { supportLevel: independent, topic: Teretno vozilo za dostavu }
  - CaseTask:
      supportLevel: independent
      topic: Automobil u firmi koja se bavi iznajmljivanjem vozila
      misleadingDetail: Izgleda isto kao prvi slučaj, ali je delatnost drugačija.
  - CommonMistake: „Imam fakturu, znači imam i odbitak.“
  - QuestionSet: { usage: practice, count: 3 }
  - LegalSource: '[AUTHOR: law, article, effectiveFrom, verifiedOn, verifiedBy]'
```

### A question with complete feedback

```yaml
stem: >
  Dunavik Solutions d.o.o. bavi se izradom softvera. Kupila je putnički
  automobil za potrebe direktora i dobila ispravnu fakturu sa PDV-om.
  Da li ima pravo na odbitak prethodnog PDV-a?
objective: prepoznate nabavke bez prava na odbitak
usage: practice
status: needsExpertReview
options:
  - text: Da, jer je faktura ispravna.
    correct: false
    feedback: >
      Ispravna faktura jeste uslov, ali nije jedini. Za putničke automobile
      postoji posebno ograničenje, bez obzira na to kakva je faktura.
  - text: Ne, jer za putničke automobile važi ograničenje.
    correct: true
    feedback: >
      Tako je. Izuzetak postoji za firme kojima je vozilo predmet delatnosti,
      na primer za iznajmljivanje, a to ovde nije slučaj.
  - text: Da, ali samo polovinu iznosa.
    correct: false
    feedback: >
      Podela na pola postoji u nekim drugim zemljama, pa se ovo pravilo često
      pogrešno prenosi kod nas.
```

### Follow-ups for this course

- **Day 2:** 3 questions, one each from lessons 1, 2 and 3
- **Day 7:** 3 new cases, mixed, without lesson titles
- **Day 30:** 3 new cases, plus _"Da li ste kontrolnu listu koristili na poslu?"_

---

## 15. References

- Biggs, J. (1996). Enhancing teaching through constructive alignment.
- Bjork, E. L. and Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning.
- Chernikova, O. et al. (2020). Simulation-based learning in higher education: A meta-analysis. _Review of Educational Research_. doi.org/10.3102/0034654320933544
- Deslauriers, L. et al. (2019). Measuring actual learning versus feeling of learning. _PNAS_. doi.org/10.1073/pnas.1821936116
- Kalyuga, S. et al. (2003). The expertise reversal effect. _Educational Psychologist_.
- Karpicke, J. D. (2025). Retrieval-based learning (review chapter).
- Kestin, G. et al. (2025). AI tutoring outperforms in-class active learning. _Scientific Reports_. doi.org/10.1038/s41598-025-97652-6 (one physics course, 194 students, so apply with caution)
- Kirkpatrick, D. L. and Kirkpatrick, J. D. _Evaluating Training Programs_.
- Latimier, A. et al. (2021). A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention. _Educational Psychology Review_. doi.org/10.1007/s10648-020-09572-8
- Mayer, R. E. _Multimedia Learning_.
- Merrill, M. D. (2002). First principles of instruction. _Educational Technology Research and Development_.
- Pashler, H. et al. (2008). Learning styles: Concepts and evidence. _Psychological Science in the Public Interest_.
- Ruzuku (2026). Cohort vs self-paced courses, platform data (observational). ruzuku.com/learn/articles/cohort-vs-self-paced
- Ryan, R. M. and Deci, E. L. (2000). Self-determination theory. _American Psychologist_.
- Sweller, J. (1988). Cognitive load during problem solving. _Cognitive Science_.
- van Merriënboer, J. J. G. and Kirschner, P. A. _Ten Steps to Complex Learning_.
- Wiggins, G. and McTighe, J. _Understanding by Design_.
