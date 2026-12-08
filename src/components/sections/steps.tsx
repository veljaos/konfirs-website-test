import { Button } from '@/components/ui/button';
import { Section, SectionHeading } from './section';
import type { LinkLike } from './types';

export interface StepsProps {
  variant?: 'timeline' | 'numbered' | 'horizontal' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: { title: string; text: string; duration?: string | null }[];
  cta?: LinkLike | null;
  anchor?: string | null;
}

export function Steps({
  variant = 'timeline',
  eyebrow,
  heading,
  intro,
  items,
  cta,
  anchor,
}: StepsProps) {
  return (
    <Section anchor={anchor} tone="sunken">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      {variant === 'horizontal' ? (
        <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <li key={item.title}>
              <p className="font-heading text-3xl text-accent tabular">{index + 1}</p>
              <h3 className="mt-2 text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-ink-body">{item.text}</p>
              {item.duration ? (
                <p className="mt-2 text-xs uppercase tracking-wide text-ink-body">
                  {item.duration}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <ol className="measure flex flex-col">
          {items.map((item, index) => (
            <li key={item.title} className="relative flex gap-5 pb-8 last:pb-0">
              {variant === 'timeline' && index < items.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute start-[0.9375rem] top-9 bottom-0 w-px bg-border-control"
                />
              ) : null}
              <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-accent bg-bg text-sm font-semibold text-accent tabular">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-lg">{item.title}</h3>
                <p className="mt-1 text-ink-body">{item.text}</p>
                {item.duration ? (
                  <p className="mt-2 text-xs uppercase tracking-wide text-ink-body">
                    {item.duration}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}

      {cta?.label && cta.href ? (
        <div className="mt-10">
          <Button asChild>
            <a href={cta.href}>{cta.label}</a>
          </Button>
        </div>
      ) : null}
    </Section>
  );
}
