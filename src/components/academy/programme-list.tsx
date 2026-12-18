import Link from 'next/link';
import { Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import type { Programme } from '@/lib/academy/data';

/**
 * The programme: modules and the lessons in each, titles only.
 *
 * Before enrolling, a lesson is a title; only a preview lesson is a link. The
 * point is that somebody can see what a training covers without being able to
 * read it, which is the honest shape of a prospectus.
 */
export function ProgrammeList({
  programme,
  courseSlug,
  locale,
  enrolled,
  doneIds,
  labels,
}: {
  programme: Programme;
  courseSlug: string;
  locale: Locale;
  enrolled: boolean;
  doneIds?: ReadonlySet<string>;
  labels: {
    preview: string;
    enrolledOnly: string;
    minutes: (count: number) => string;
    done: string;
  };
}) {
  return (
    <ol className="mt-4 flex flex-col gap-6">
      {programme.modules.map((module, index) => (
        <li key={module.id ?? `loose-${String(index)}`}>
          {module.title ? <h3 className="text-lg font-medium">{module.title}</h3> : null}
          {module.summary ? (
            <p className="text-ink-body text-small mt-1">{module.summary}</p>
          ) : null}
          <ul className="mt-3 flex flex-col gap-2">
            {module.lessons.map((lesson) => {
              const open = enrolled || lesson.preview;
              const done = doneIds?.has(lesson.id) ?? false;
              return (
                <li
                  key={lesson.id}
                  className="border-border flex flex-wrap items-baseline justify-between gap-2 rounded-sm border p-4"
                >
                  <span className="font-medium">
                    {open ? (
                      <Link
                        href={localePath(`/kursevi/${courseSlug}/${lesson.slug}`, locale)}
                        className="underline-offset-4 hover:underline"
                      >
                        {lesson.title}
                      </Link>
                    ) : (
                      lesson.title
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    {lesson.durationMinutes ? (
                      <span className="text-small text-ink-muted">
                        {labels.minutes(lesson.durationMinutes)}
                      </span>
                    ) : null}
                    {done ? <Badge tone="success">{labels.done}</Badge> : null}
                    {/* A badge said "Otvorena lekcija" and did nothing. It
                        is a link now, which is what it was describing. */}
                    {!enrolled && lesson.preview ? (
                      <Link
                        href={localePath(`/kursevi/${courseSlug}/${lesson.slug}`, locale)}
                        className="text-accent-text inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
                      >
                        <Play aria-hidden strokeWidth={2} className="size-3.5" />
                        {labels.preview}
                      </Link>
                    ) : null}
                    {!enrolled && !lesson.preview ? (
                      <span className="text-small text-ink-muted">{labels.enrolledOnly}</span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
