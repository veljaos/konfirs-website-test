import {
  Calculator,
  Calendar,
  Check,
  ChartNoAxesColumn,
  Clock,
  FileText,
  Mail,
  Shield,
  Users,
} from 'lucide-react';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';

const ICONS = {
  check: Check,
  file: FileText,
  calendar: Calendar,
  calculator: Calculator,
  shield: Shield,
  chart: ChartNoAxesColumn,
  mail: Mail,
  clock: Clock,
  users: Users,
} as const;

export interface FeaturesProps {
  variant?: 'grid' | 'list' | 'twoColumn' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: { title: string; text: string; icon?: string | null }[];
  anchor?: string | null;
}

export function Features({
  variant = 'grid',
  eyebrow,
  heading,
  intro,
  items,
  anchor,
}: FeaturesProps) {
  const layout = {
    grid: 'grid gap-8 sm:grid-cols-2 lg:grid-cols-3',
    list: 'flex flex-col gap-6',
    twoColumn: 'grid gap-8 md:grid-cols-2',
  }[variant ?? 'grid'];

  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul className={layout}>
        {items.map((item) => {
          const Icon =
            item.icon && item.icon !== 'none' ? ICONS[item.icon as keyof typeof ICONS] : null;
          return (
            <li
              key={item.title}
              className={cn(
                'flex gap-4',
                variant === 'list' && 'border-b border-border pb-6 last:border-0',
              )}
            >
              {Icon ? (
                <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Icon className="size-4" aria-hidden />
                </span>
              ) : null}
              <div className="min-w-0">
                <h3 className="text-lg">{item.title}</h3>
                <p className="mt-2 text-ink-body">{item.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
