import { cn } from '@/lib/cn';

/**
 * One white card per thing a person can change.
 *
 * The security page used to be three pages, each a column of text with
 * forms in it, and nothing said which of them was already set up. A card
 * per section, each with its own state in the corner, answers the question
 * people actually arrive with: is this on or not.
 *
 * At most 720 px, because a form read across a full desktop width is a form
 * whose label and field are a hand's width apart.
 */
export function AccountCard({
  title,
  lead,
  status,
  tone = 'neutral',
  children,
  className,
}: {
  title: string;
  lead?: string;
  /** "Uključeno", "Nije podešeno": the one thing the heading does not say. */
  status?: string;
  tone?: 'neutral' | 'on' | 'off';
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: 'border-border-control bg-surface-sunken text-ink-body',
    on: 'border-success bg-success-soft text-ink',
    off: 'border-warning bg-warning-soft text-ink',
  } as const;

  return (
    <section
      className={cn(
        'border-border bg-surface max-w-[45rem] rounded-[var(--radius-lg)] border p-6 sm:p-8',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-heading text-xl">{title}</h2>
        {status ? (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
              tones[tone],
            )}
          >
            {status}
          </span>
        ) : null}
      </div>
      {lead ? <p className="text-ink-body mt-2 text-sm">{lead}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}
