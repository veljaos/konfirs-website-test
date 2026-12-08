import type { Script } from '@/lib/i18n/locales';
import { withScript } from '@/lib/i18n/paths';
import { cn } from '@/lib/cn';

/**
 * Latin or Cyrillic. Two links, not a control: the choice is a URL, so it
 * works without JavaScript, can be bookmarked, and is remembered in a cookie
 * the middleware sets.
 */
export function ScriptSwitcher({
  current,
  path,
  labels,
}: {
  current: Script;
  path: string;
  labels: { label: string; latin: string; cyrillic: string };
}) {
  const options: { value: Script; text: string }[] = [
    { value: 'lat', text: labels.latin },
    { value: 'cir', text: labels.cyrillic },
  ];

  return (
    <div className="flex items-center gap-1" role="group" aria-label={labels.label}>
      {options.map((option) => (
        <a
          key={option.value}
          href={withScript(path, option.value)}
          hrefLang={option.value === 'cir' ? 'sr-Cyrl' : 'sr-Latn'}
          aria-current={option.value === current ? 'true' : undefined}
          className={cn(
            'rounded-[var(--radius-sm)] px-2 py-1 text-xs',
            option.value === current
              ? 'bg-surface-sunken font-semibold text-ink'
              : 'text-ink-body hover:text-ink',
          )}
        >
          {option.text}
        </a>
      ))}
    </div>
  );
}
