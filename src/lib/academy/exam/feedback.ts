import { rightSides, type AskedQuestion } from './draw';
import { judge } from './grade';

/**
 * What a learner is told about one answer.
 *
 * It is made on the server, after the answer has arrived. The page has no
 * right answer in it before that, and this is the only thing that ever puts
 * one there.
 */
export interface Feedback {
  correct: boolean;
  answered: boolean;
  /** What they said, in words. */
  given: string;
  /** What was right, in words. */
  right: string;
  /** The choices worth a word: the ones taken and the right ones. */
  notes: { text: string; feedback: string; chosen: boolean; correct: boolean }[];
  explanation: string | null;
}

const DASH = ' → ';

/** What was answered, in words rather than positions. */
export function inWords(question: AskedQuestion, answer: unknown): string {
  const list = Array.isArray(answer) ? (answer as unknown[]) : [];
  switch (question.type) {
    case 'single':
      return answer === null || answer === undefined || answer === ''
        ? ''
        : (question.options?.[question.shown[Number(answer)] ?? -1]?.text ?? '');
    case 'multiple':
      return list
        .map((one) => question.options?.[question.shown[Number(one)] ?? -1]?.text ?? '')
        .filter(Boolean)
        .join(', ');
    case 'order':
      return list
        .map((one) => question.items?.[question.shown[Number(one)] ?? -1]?.text ?? '')
        .filter(Boolean)
        .join(DASH);
    case 'match':
    case 'classify': {
      const sides = rightSides(question);
      return (question.pairs ?? [])
        .map((pair, at) => {
          const one = list[at];
          const side =
            one === null || one === undefined ? '' : sides[question.shown[Number(one)] ?? -1];
          return side ? `${pair.left}: ${side}` : '';
        })
        .filter(Boolean)
        .join('; ');
    }
    default:
      return answer === null || answer === undefined ? '' : String(answer as string | number);
  }
}

/** What was right, in words. */
export function rightInWords(question: AskedQuestion): string {
  switch (question.type) {
    case 'single':
    case 'multiple':
      return (question.options ?? [])
        .flatMap((option) => (option.correct ? [option.text] : []))
        .join(', ');
    case 'number':
      return String(question.answerNumber ?? '');
    case 'text':
      return (question.accepted ?? []).map((row) => row.text).join(' / ');
    case 'order':
      return (question.items ?? []).map((row) => row.text).join(DASH);
    case 'match':
    case 'classify':
      return (question.pairs ?? []).map((pair) => `${pair.left}: ${pair.right}`).join('; ');
    case 'free':
      return '';
  }
}

export function feedbackOn(question: AskedQuestion, answer: unknown): Feedback {
  const verdict = judge(question, answer);
  const taken = new Set(
    (question.type === 'single'
      ? [answer]
      : question.type === 'multiple' && Array.isArray(answer)
        ? (answer as unknown[])
        : []
    ).map((one) => question.shown[Number(one)]),
  );
  return {
    ...verdict,
    given: inWords(question, answer),
    right: rightInWords(question),
    notes: (question.options ?? []).flatMap((option, at) => {
      const chosen = taken.has(at);
      if (!chosen && !option.correct) return [];
      return [
        {
          text: option.text,
          feedback: option.feedback ?? '',
          chosen,
          correct: option.correct === true,
        },
      ];
    }),
    explanation: question.explanation || null,
  };
}
