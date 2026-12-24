import { getTranslations } from 'next-intl/server';
import { ChevronRight } from 'lucide-react';
import { JsonLdScript } from '@/components/seo/json-ld';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { trailTo } from '@/lib/seo/trail';
import type { SiteKey } from '@/lib/site';

/**
 * Where a page stands: "Početna › Blog › Porezi". On every page below the
 * first level, and the same line, word for word, goes to the search engines.
 */
export async function Trail({
  site,
  locale,
  path,
  title,
  between = [],
}: {
  site: SiteKey;
  locale: Locale;
  path: string;
  title: string;
  /** A step the address does not show: the topic of a post. */
  between?: { label: string; path: string }[];
}) {
  const t = await getTranslations({ locale, namespace: 'common' });
  const steps = await trailTo(site, locale, path, title, between);
  if (steps.length < 3) return null;

  return (
    <nav aria-label={t('trail')} className="container-site relative pt-5 print:hidden">
      <JsonLdScript data={breadcrumbJsonLd(steps)} />
      <ol className="text-ink-muted flex flex-wrap items-center gap-x-1.5 text-sm">
        {steps.map((step, index) => (
          <li key={step.url} className="flex min-w-0 items-center gap-1.5">
            {index ? (
              <ChevronRight aria-hidden strokeWidth={1.5} className="size-3.5 shrink-0" />
            ) : null}
            {index < steps.length - 1 ? (
              <a
                href={localePath(step.path, locale)}
                className="hover:text-accent-text inline-block py-1 underline-offset-4 hover:underline"
              >
                {step.label}
              </a>
            ) : (
              <span aria-current="page" className="text-ink-body py-1">
                {step.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
