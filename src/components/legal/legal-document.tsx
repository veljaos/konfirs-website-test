import type * as React from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { TableOfContents } from '@/components/content/table-of-contents';
import { Alert } from '@/components/ui/alert';
import { formatDay } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { legalPath } from '@/lib/legal/documents';
import type { LegalVersion } from '@/lib/legal/store';
import { withoutLinks } from '@/lib/legal/text';
import { forReader } from '@/lib/request-context';
import { today } from '@/lib/time/day';
import { LegalText } from './legal-text';

/**
 * A legal text in one version: from when it applies, its numbered articles,
 * and every other version, so whoever accepted an earlier one can read it.
 */
export async function LegalDocument({
  version,
  versions,
  locale,
  children,
}: {
  version: LegalVersion;
  versions: LegalVersion[];
  locale: Locale;
  /** What can be done on this page, after the text: the complaint form. */
  children?: React.ReactNode;
}) {
  const t = await getTranslations({ locale, namespace: 'legal' });
  const said = await forReader(version, locale);
  const now = today();
  const current = versions.find((one) => one.validFrom <= now);
  const coming = versions.filter((one) => one.validFrom > now).at(-1);
  const base = legalPath(version.document);
  const hrefOf = (one: LegalVersion) =>
    localePath(one.id === current?.id ? base : `${base}/${one.validFrom}`, locale);
  const others = versions.filter((one) => one.id !== version.id);

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{said.title}</PageHeading>
          <p className="text-ink-muted mt-4 text-sm" data-valid-from={version.validFrom}>
            {t('validFrom', { date: formatDay(version.validFrom) })}
          </p>
          {locale === 'en' ? <p className="text-ink-muted mt-1 text-sm">{t('inSerbian')}</p> : null}
          {said.lead ? (
            <p className="text-ink-body mt-4 text-lg">{withoutLinks(said.lead)}</p>
          ) : null}
          {current && current.id !== version.id ? (
            <Alert tone="info" className="mt-6">
              <p>
                {t(version.validFrom > now ? 'notYet' : 'notAnyMore')}{' '}
                <Link href={hrefOf(current)} className="underline underline-offset-4">
                  {t('openCurrent')}
                </Link>
              </p>
            </Alert>
          ) : null}
          {coming && coming.id !== version.id ? (
            <Alert tone="info" className="mt-6">
              <p>
                {t('coming', { date: formatDay(coming.validFrom) })}{' '}
                <Link href={hrefOf(coming)} className="underline underline-offset-4">
                  {t('openComing')}
                </Link>
              </p>
            </Alert>
          ) : null}
          {said.changes ? (
            <section className="mt-6">
              <h2 className="text-lg">{t('changes')}</h2>
              <p className="text-ink-body mt-2 whitespace-pre-line">{said.changes}</p>
            </section>
          ) : null}
          <TableOfContents
            className="mt-8"
            label={t('contents')}
            entries={said.articles.map((one, at) => ({
              id: `clan-${String(at + 1)}`,
              text: `${String(at + 1)}. ${one.heading}`,
              level: 2,
            }))}
          />
          <div className="prose-konfirs mt-10">
            {said.articles.map((one, at) => (
              <section key={at} aria-labelledby={`clan-${String(at + 1)}`}>
                <h2 id={`clan-${String(at + 1)}`} className="scroll-mt-28">
                  {`${String(at + 1)}. ${one.heading}`}
                </h2>
                <LegalText text={one.text} label={one.heading} />
              </section>
            ))}
          </div>
        </div>
        {children}
        {others.length ? (
          <section className="measure mt-16">
            <h2 className="text-xl">{t('versions')}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {others.map((one) => (
                <li key={one.id}>
                  <Link
                    href={hrefOf(one)}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {t('versionOf', { date: formatDay(one.validFrom) })}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
