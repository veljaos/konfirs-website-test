import { getTranslations } from 'next-intl/server';
import type { ReviewedQuestion } from '@/lib/academy/exam/attempt';

/** The questions of a finished attempt, with what was said and why. */
export async function ReviewedAnswers({ rows }: { rows: readonly ReviewedQuestion[] }) {
  const t = await getTranslations('academy');
  return (
    <section className="mt-10">
      <h2 className="font-heading text-xl">{t('testShowAnswers')}</h2>
      <ol className="mt-4 flex flex-col gap-6">
        {rows.map((row) => (
          <li key={row.position}>
            <p className="font-medium">{row.prompt}</p>
            <p className="text-small text-ink-body mt-1 whitespace-pre-line">
              {t('testYourAnswer')}: {row.given || '-'}
            </p>
            {!row.correct && row.right ? (
              <p className="text-small text-ink-body mt-1">
                {t('testCorrectAnswer')}: {row.right}
              </p>
            ) : null}
            {row.notes.map((note) => (
              <p key={note.text} className="text-small text-ink-body mt-1">
                <span className="font-medium">{note.text}:</span> {note.feedback}
              </p>
            ))}
            {row.explanation ? (
              <p className="text-small text-ink-body mt-1 whitespace-pre-line">{row.explanation}</p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
