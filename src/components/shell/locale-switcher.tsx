import { LOCALES, LOCALE_META, OFFERED_LOCALES, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { cn } from '@/lib/cn';

export function LocaleSwitcher({
  current,
  path,
  label,
}: {
  current: Locale;
  path: string;
  label: string;
}) {
  // One language is no choice, so nothing is drawn. See OFFERED_LOCALES.
  if (OFFERED_LOCALES.length < 2) return null;

  const bare = path.split('?')[0] ?? '/';
  const withoutLocale = LOCALES.reduce(
    (acc, code) => (acc === `/${code}` ? '/' : acc.replace(new RegExp(`^/${code}(?=/|$)`), '')),
    bare,
  );

  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      {OFFERED_LOCALES.map((code) => (
        <a
          key={code}
          href={localePath(withoutLocale || '/', code)}
          hrefLang={LOCALE_META[code].htmlLang}
          aria-current={code === current ? 'true' : undefined}
          className={cn(
            'rounded-[var(--radius-sm)] px-2 py-1 text-xs uppercase',
            code === current
              ? 'bg-surface-sunken font-semibold text-ink'
              : 'text-ink-body hover:text-ink',
          )}
        >
          {code}
        </a>
      ))}
    </div>
  );
}
