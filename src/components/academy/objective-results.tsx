import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import type { Programme } from '@/lib/academy/data';
import type { ObjectiveResult } from '@/lib/academy/exam/grade';
import { lessonsFor } from '@/lib/academy/flow';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';

/**
 * A result taken apart by what was being tested, weakest first, and for each
 * thing that did not go well the lesson it is taught in. A single per cent
 * tells somebody that they failed; this tells them what to read.
 */
export async function ObjectiveResults({
  results,
  plan,
  slug,
  locale,
}: {
  results: readonly ObjectiveResult[];
  plan: Programme;
  slug: string;
  locale: Locale;
}) {
  if (!results.length) return null;
  const t = await getTranslations('academy');
  const sorted = [...results].sort((a, b) => a.percent - b.percent);
  return (
    <section className="mt-10">
      <h2 className="font-heading text-xl">{t('resultByObjective')}</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {sorted.map((goal) => {
          const lessons = goal.passed ? [] : lessonsFor(plan, goal.id);
          return (
            <li
              key={goal.id}
              className="border-border bg-surface rounded-[var(--radius-sm)] border p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 flex-1 basis-60">{goal.statement}</p>
                <Badge tone={goal.passed ? 'success' : 'warning'}>
                  {goal.passed ? t('objectiveGood') : t('objectiveWeak')}
                </Badge>
              </div>
              {goal.critical && !goal.passed ? (
                <p className="text-small text-ink-body mt-2">{t('objectiveCritical')}</p>
              ) : null}
              {lessons.length ? (
                <p className="text-small mt-2">
                  {t('objectiveGoBack')}{' '}
                  {lessons.map((lesson, at) => (
                    <span key={lesson.id}>
                      {at ? ', ' : ''}
                      <Link
                        href={localePath(`/kursevi/${slug}/${lesson.slug}`, locale)}
                        className="text-accent-text underline underline-offset-4"
                      >
                        {lesson.title}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
