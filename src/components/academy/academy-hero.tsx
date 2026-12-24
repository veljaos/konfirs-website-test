import { BadgeCheck, Check, PlayCircle } from 'lucide-react';

/**
 * The Akademija's hero: a lesson, a check answered, a Sertifikat arriving.
 *
 * Drawn from the pieces the lessons are actually made of rather than from a
 * screenshot, so it cannot drift out of date the way a picture of a product
 * does. Three layers, each a plain element: the lesson under them, the
 * answered check over it, and the Sertifikat sliding in from the right.
 *
 * The motion runs once, on load, like the home page's composition, and the
 * reduced-motion rule in globals.css shortens every step to nothing, which
 * lands on the finished picture. A reader with no JavaScript sees the same.
 *
 * It says nothing a reader would miss, so the hero hides it from a screen
 * reader; the heading beside it carries the meaning.
 */
export function AcademyHero({
  labels,
}: {
  labels: {
    lesson: string;
    lessonTitle: string;
    question: string;
    answer: string;
    correct: string;
    certificate: string;
    holder: string;
    course: string;
  };
}) {
  return (
    <div className="academy-hero relative mx-auto mb-14 w-full max-w-[620px]" aria-hidden>
      {/* The lesson. */}
      <div className="border-border bg-surface depth-rest rounded-[var(--radius-lg)] border p-5 shadow-[0_24px_48px_rgb(20_20_19_/_0.08)]">
        <p className="text-ink-muted flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
          <PlayCircle aria-hidden strokeWidth={1.5} className="size-4" />
          {labels.lesson}
        </p>
        <p className="font-heading text-ink mt-2 text-lg font-semibold">{labels.lessonTitle}</p>

        {/* The animation inside the lesson: a bar that fills itself once. */}
        <div className="bg-surface-sunken mt-4 h-24 overflow-hidden rounded-[var(--radius)] p-4">
          <div className="flex h-full items-end gap-2">
            {[38, 62, 48, 80, 55].map((height, index) => (
              <span
                key={height}
                className="academy-hero-bar bg-accent/70 flex-1 rounded-t-[3px]"
                style={
                  {
                    height: `${String(height)}%`,
                    '--bar': String(index),
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* The check, answered. */}
        <div className="border-border mt-4 rounded-[var(--radius)] border p-3">
          <p className="text-ink-body text-sm">{labels.question}</p>
          <p className="academy-hero-answer border-accent bg-accent-soft mt-2 flex items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-sm">
            <span className="bg-accent text-accent-ink flex size-5 shrink-0 items-center justify-center rounded-full">
              <Check aria-hidden strokeWidth={3} className="size-3" />
            </span>
            <span className="text-ink font-medium">{labels.answer}</span>
            <span className="text-accent-text ms-auto text-xs">{labels.correct}</span>
          </p>
        </div>
      </div>

      {/* The Sertifikat, arriving. */}
      <div className="academy-hero-certificate border-border bg-surface absolute -end-2 -bottom-14 w-[58%] depth-rest rounded-[var(--radius-lg)] border p-4 shadow-[0_24px_48px_rgb(20_20_19_/_0.14)] sm:-end-6">
        <p className="text-accent-text flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
          <BadgeCheck aria-hidden strokeWidth={1.5} className="size-4" />
          {labels.certificate}
        </p>
        <p className="font-heading text-ink mt-2 font-semibold">{labels.holder}</p>
        <p className="text-ink-body text-sm">{labels.course}</p>
        <p className="tabular text-ink-muted mt-3 text-xs" data-numeric translate="no">
          KA-8TEN-485D-2C9M-8JF8
        </p>
      </div>
    </div>
  );
}
