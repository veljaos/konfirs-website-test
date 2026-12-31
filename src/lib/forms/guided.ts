/**
 * A guided form: steps with questions, all of it written in the admin.
 *
 * One engine reads it on both sides. The browser uses it to decide which
 * question is asked and to write the summary; the server uses it again on
 * what arrives, because a form that was posted without a script, or by a
 * machine, has been checked by nobody yet.
 */
export const QUESTION_KINDS = ['one', 'many', 'counts', 'text', 'long', 'files'] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export interface GuidedChoice {
  key: string;
  label: string;
  description: string;
  icon: string;
}

export interface GuidedQuestion {
  key: string;
  text: string;
  hint: string;
  kind: QuestionKind;
  required: boolean;
  choices: GuidedChoice[];
  /** Asked only when that question has this answer. Empty means always. */
  dependsOn: string;
  dependsValue: string;
}

export interface GuidedStep {
  title: string;
  hint: string;
  questions: GuidedQuestion[];
}

export interface GuidedForm {
  kind: string;
  note: string;
  mailSubject: string;
  steps: GuidedStep[];
  companyLabel: string;
  doneTitle: string;
  doneSteps: string[];
}

type Row = Record<string, unknown>;
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const list = (value: unknown): Row[] => (Array.isArray(value) ? (value as Row[]) : []);

/** The row as Payload keeps it, with nothing missing. */
export function parseGuided(row: Row): GuidedForm | null {
  const steps = list(row.steps)
    .map((step) => ({
      title: text(step.title),
      hint: text(step.hint),
      questions: list(step.questions)
        .map((one) => ({
          key: text(one.key),
          text: text(one.text),
          hint: text(one.hint),
          kind: (QUESTION_KINDS as readonly string[]).includes(text(one.kind))
            ? (text(one.kind) as QuestionKind)
            : 'text',
          required: one.required === true,
          choices: list(one.choices)
            .map((choice) => ({
              key: text(choice.key),
              label: text(choice.label),
              description: text(choice.description),
              icon: text(choice.icon),
            }))
            .filter((choice) => choice.key && choice.label),
          dependsOn: text(one.dependsOn),
          dependsValue: text(one.dependsValue),
        }))
        .filter((one) => one.key && one.text),
    }))
    .filter((step) => step.title && step.questions.length);
  if (!steps.length) return null;
  return {
    kind: text(row.kind),
    note: text(row.note),
    mailSubject: text(row.mailSubject),
    steps,
    companyLabel: text(row.companyLabel),
    doneTitle: text(row.doneTitle),
    doneSteps: list(row.doneSteps)
      .map((one) => text(one.text))
      .filter(Boolean),
  };
}

/** The name of a question's field; a count has one for every choice. */
export const fieldOf = (question: string, choice?: string): string =>
  choice ? `q.${question}.${choice}` : `q.${question}`;

/** What the form holds: every field with every value it was sent with. */
export type Sent = Record<string, string[]>;

export function sentOf(data: FormData): Sent {
  const out: Sent = {};
  for (const [name, value] of data.entries()) {
    if (typeof value !== 'string' || value.trim() === '') continue;
    (out[name] ??= []).push(value.trim());
  }
  return out;
}

export function questionsOf(form: GuidedForm): GuidedQuestion[] {
  return form.steps.flatMap((step) => step.questions);
}

/**
 * Whether a question is asked. A question that hangs on another one that is
 * itself not asked is not asked either.
 */
export function isAsked(form: GuidedForm, question: GuidedQuestion, sent: Sent): boolean {
  const all = questionsOf(form);
  let one: GuidedQuestion | undefined = question;
  // As many steps as there are questions: a circle written by mistake ends.
  for (let left = all.length; one?.dependsOn && left > 0; left -= 1) {
    const { dependsOn, dependsValue }: GuidedQuestion = one;
    const parent: GuidedQuestion | undefined = all.find((other) => other.key === dependsOn);
    // The question it hung on was deleted. Better asked than lost.
    if (!parent) return true;
    if (!(sent[fieldOf(dependsOn)] ?? []).includes(dependsValue)) return false;
    one = parent;
  }
  return true;
}

export interface GuidedAnswer {
  question: string;
  answer: string;
}

const TOO_LONG = { text: 300, long: 4000 } as const;

/** One question's answer in words, or null; `wrong` when it cannot be right. */
function answerTo(question: GuidedQuestion, sent: Sent): { words: string; wrong: boolean } {
  const values = sent[fieldOf(question.key)] ?? [];
  switch (question.kind) {
    case 'one':
    case 'many': {
      const labels = values.map((value) => question.choices.find((one) => one.key === value));
      return {
        words: labels.flatMap((one) => (one ? [one.label] : [])).join(', '),
        wrong: labels.some((one) => !one) || (question.kind === 'one' && values.length > 1),
      };
    }
    case 'counts': {
      const counted = question.choices.map((choice) => {
        const typed = sent[fieldOf(question.key, choice.key)]?.[0] ?? '';
        return { label: choice.label, typed, right: typed === '' || /^\d{1,6}$/.test(typed) };
      });
      return {
        words: counted
          .filter((one) => one.right && Number(one.typed) > 0)
          .map((one) => `${one.label}: ${String(Number(one.typed))}`)
          .join(', '),
        wrong: counted.some((one) => !one.right),
      };
    }
    case 'files':
      // The files travel as ids of their own and are named in the admin.
      return { words: '', wrong: false };
    default: {
      const words = values[0] ?? '';
      return { words, wrong: words.length > TOO_LONG[question.kind] };
    }
  }
}

/**
 * The answers in the order they were asked, in words, and what is wrong with
 * them. A question that was not asked is not in either, whatever arrived.
 */
export function readAnswers(
  form: GuidedForm,
  sent: Sent,
  steps: GuidedStep[] = form.steps,
): { answers: GuidedAnswer[]; errors: Record<string, 'fieldInvalid' | 'answerNeeded'> } {
  const answers: GuidedAnswer[] = [];
  const errors: Record<string, 'fieldInvalid' | 'answerNeeded'> = {};
  for (const question of steps.flatMap((step) => step.questions)) {
    if (!isAsked(form, question, sent)) continue;
    const { words, wrong } = answerTo(question, sent);
    if (wrong) errors[fieldOf(question.key)] = 'fieldInvalid';
    else if (words) answers.push({ question: question.text, answer: words });
    else if (question.required && question.kind !== 'files') {
      errors[fieldOf(question.key)] = 'answerNeeded';
    }
  }
  return { answers, errors };
}
