import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';

export interface StatsRowProps {
  variant?: 'three' | 'four' | 'inline' | null;
  eyebrow?: string | null;
  heading?: string | null;
  stats: { value: string; label: string; note?: string | null }[];
  anchor?: string | null;
}

export function StatsRow({ variant = 'three', eyebrow, heading, stats, anchor }: StatsRowProps) {
  return (
    <Section anchor={anchor} spacing="tight">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <dl
        className={cn(
          'grid gap-8',
          variant === 'inline'
            ? 'sm:grid-cols-2 lg:grid-cols-4'
            : variant === 'four'
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-3',
        )}
      >
        {stats.map((stat, index) => (
          <div key={`${String(index)}-${stat.label}`} className="border-s-2 border-accent ps-4">
            <dt className="text-sm text-ink-body">{stat.label}</dt>
            {/* The note belongs inside the dd: a dl may hold only dt and dd
                pairs, and a paragraph between them is not one. */}
            <dd className="font-heading text-3xl tabular md:text-4xl">
              {stat.value}
              {stat.note ? (
                <span className="mt-1 block font-sans text-xs text-ink-body">{stat.note}</span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
