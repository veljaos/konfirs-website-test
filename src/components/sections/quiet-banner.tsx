import { ArrowRight } from 'lucide-react';
import { Section } from './section';
import type { LinkLike } from './types';

/**
 * One sentence and one link, in a tinted strip.
 *
 * Quiet is the point: it is not a call to action, it is a fact a reader of
 * this page would want. So it is the sunken surface and the body ink, one
 * line deep on a wide screen, with the link at the end of the sentence
 * rather than as a button under it.
 */
export function QuietBanner({
  text,
  cta,
  anchor,
}: {
  text: string;
  cta?: LinkLike | null;
  anchor?: string | null;
}) {
  if (!text) return null;

  return (
    <Section anchor={anchor} spacing="tight">
      <div className="border-border bg-surface-sunken flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-lg)] border px-5 py-4">
        <p className="text-ink-body measure text-sm">{text}</p>
        {cta?.href ? (
          <a
            href={cta.href}
            className="text-accent-text inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
          >
            {cta.label}
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </a>
        ) : null}
      </div>
    </Section>
  );
}
