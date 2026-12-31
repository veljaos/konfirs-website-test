import Link from 'next/link';
import { Check, Lock } from 'lucide-react';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import type { Programme } from '@/lib/academy/data';
import { optionalOf } from '@/lib/academy/edition';
import { unlocked } from '@/lib/academy/completion';
import { cn } from '@/lib/cn';

/**
 * The list of lessons beside the one being read.
 *
 * It is a plain navigation list: links, a tick on what is done, a padlock on
 * what is not open yet. `aria-current` marks where the reader is, which is
 * what a screen reader reads out and what the highlight is drawn from, so the
 * two can never disagree.
 */
export function PlayerSidebar({
  programme,
  courseSlug,
  currentLessonId,
  locale,
  sequential,
  doneIds,
  percent,
  labels,
}: {
  programme: Programme;
  courseSlug: string;
  currentLessonId: string;
  locale: Locale;
  sequential: boolean;
  doneIds: ReadonlySet<string>;
  percent: number;
  labels: { progress: string; done: string; locked: string; programme: string; optional: string };
}) {
  const ids = programme.lessons.map((lesson) => lesson.id);
  const optionalIds = optionalOf(programme);

  return (
    <nav aria-label={labels.programme} className="flex flex-col gap-4">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-small text-ink-muted">{labels.progress}</p>
          <p className="text-small font-medium">{percent}%</p>
        </div>
        <div
          className="bg-surface-sunken mt-2 h-2 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={labels.progress}
        >
          <div className="bg-accent h-full" style={{ width: `${String(percent)}%` }} />
        </div>
      </div>

      <ol className="flex flex-col gap-4">
        {programme.modules.map((module, moduleIndex) => (
          <li key={module.id ?? `loose-${String(moduleIndex)}`}>
            {module.title ? (
              <p className="text-small text-ink-muted mb-1 font-medium">{module.title}</p>
            ) : null}
            <ul className="flex flex-col">
              {module.lessons.map((lesson) => {
                const index = ids.indexOf(lesson.id);
                const open =
                  lesson.preview ||
                  lesson.optional ||
                  unlocked({ sequential, index, doneIds, lessonIds: ids, optionalIds });
                const done = doneIds.has(lesson.id);
                const current = lesson.id === currentLessonId;

                if (!open) {
                  return (
                    <li
                      key={lesson.id}
                      className="text-ink-muted text-small flex items-center gap-2 px-2 py-2"
                    >
                      <Lock aria-hidden className="size-4 shrink-0" />
                      <span>{lesson.title}</span>
                      <span className="sr-only">{labels.locked}</span>
                    </li>
                  );
                }

                return (
                  <li key={lesson.id}>
                    <Link
                      href={localePath(`/kursevi/${courseSlug}/${lesson.slug}`, locale)}
                      aria-current={current ? 'page' : undefined}
                      className={cn(
                        'text-small flex items-center gap-2 rounded-sm px-2 py-2',
                        current ? 'bg-accent-soft font-medium' : 'hover:bg-surface-sunken',
                      )}
                    >
                      {done ? (
                        <>
                          <Check aria-hidden className="text-success size-4 shrink-0" />
                          <span className="sr-only">{labels.done}</span>
                        </>
                      ) : (
                        <span
                          aria-hidden
                          className="border-border-control size-4 shrink-0 rounded-full border"
                        />
                      )}
                      <span className="min-w-0">
                        {lesson.title}
                        {lesson.optional ? (
                          <span className="text-ink-muted block text-xs">{labels.optional}</span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}
