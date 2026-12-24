import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Prose } from '@/components/content/prose';
import { Section, SectionHeading } from '@/components/sections/section';
import { CopyHash } from '@/components/programs/copy-hash';
import { ProgramWaitlistForm } from '@/components/programs/waitlist-form';
import { publicText } from '@/lib/blocks/placeholders';
import { forReader } from '@/lib/request-context';
import { previewing } from '@/lib/payload/queries';
import { isPreparing, programBySlug, releasesOf } from '@/lib/programs-data';
import {
  checksumCommand,
  newestStable,
  orderedFor,
  platformOf,
  readableSize,
} from '@/lib/programs';
import { PLATFORM_LABELS, type Platform } from '@/payload/collections/programs';
import { formatDate } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { keepToLanguage } from '@/lib/i18n/available';
import { requireRoute } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey, type SiteKey } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

export const dynamic = 'force-dynamic';

/**
 * One program: what it is, the build for the machine you are reading this
 * on, and everything else a click away.
 *
 * One primary button, because a page that opens with six of them makes
 * somebody choose between things they cannot tell apart. The other builds
 * and the older versions are under a summary, which is Hick's law and
 * Jakob's law together: a downloads page looks like every other downloads
 * page for a reason.
 */
export default async function ProgramPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'programi');
  await keepToLanguage(site, locale, `/programi/${slug}`);

  const program = await forReader(await programBySlug(slug, locale), locale);
  if (!program) return movedOrNotFound(site, locale, `/programi/${slug}`);

  const t = await getTranslations('programs');
  const preparing = isPreparing(program);
  const answer = (await searchParams).prijava;
  const releases = preparing ? [] : await releasesOf(program.id as string | number, locale);
  const latest = newestStable(releases);
  const platform = platformOf((await headers()).get('user-agent'));
  const { first, rest } = orderedFor(latest, platform);

  const licence = String(program.licenceKind ?? 'free');
  const commercial = licence === 'commercial';
  const requirements = publicText(program.requirements as string | null, await previewing());

  return (
    <>
      <Trail
        site={site}
        locale={locale}
        path={`/programi/${slug}`}
        title={String(program.name ?? '')}
      />
      <Section spacing="tight">
        <SectionHeading
          heading={String(program.name ?? '')}
          intro={String(program.summary ?? '')}
          level={1}
        />
        <p className="mt-4 flex flex-wrap items-center gap-2">
          {preparing ? <Badge tone="accent">{t('preparing')}</Badge> : null}
          <Badge>{licenceLabel(licence, t)}</Badge>
          {typeof program.spdx === 'string' && program.spdx ? <Badge>{program.spdx}</Badge> : null}
          {latest ? (
            <Badge tone="neutral">{t('version', { version: latest.version })}</Badge>
          ) : null}
        </p>
      </Section>

      <Section spacing="tight">
        {preparing ? (
          <div className="flex max-w-[45rem] flex-col gap-6">
            {answer === 'potvrdjena' ? (
              <Alert tone="success" title={t('waitConfirmedTitle')} role="status">
                <p>{t('waitConfirmedBody')}</p>
              </Alert>
            ) : null}
            {answer === 'nije-uspela' ? (
              <Alert tone="warning" title={t('waitFailedTitle')} role="status">
                <p>{t('waitFailedBody')}</p>
              </Alert>
            ) : null}
            <p className="text-ink-body">{t('preparingLead')}</p>
            {answer === 'potvrdjena' ? null : (
              <div
                id="javite-mi"
                className="border-border bg-surface scroll-mt-24 rounded-[var(--radius-lg)] border p-6"
              >
                <h2 className="font-heading mb-4 text-xl">{t('waitTitle')}</h2>
                <ProgramWaitlistForm
                  program={slug}
                  locale={locale}
                  privacyHref={privacyUrl('www')}
                />
              </div>
            )}
          </div>
        ) : commercial ? (
          <div className="border-border bg-surface max-w-[45rem] rounded-[var(--radius-lg)] border p-6">
            <h2 className="font-heading text-xl">{t('licenceTitle')}</h2>
            <p className="text-ink-body mt-2">{t('licenceLead')}</p>
            <Button asChild size="hero" className="mt-5">
              <Link href={localePath(`/kontakt?program=${slug}`, locale)}>
                {t('askForLicence')}
              </Link>
            </Button>
          </div>
        ) : !latest ? (
          <Alert tone="info" className="max-w-[45rem]">
            <p>{t('noBuilds')}</p>
          </Alert>
        ) : (
          <div className="flex max-w-[45rem] flex-col gap-6">
            {first ? (
              <div>
                <Button asChild size="hero">
                  <a href={first.href} download>
                    {t('downloadFor', { platform: PLATFORM_LABELS[first.platform] })}
                  </a>
                </Button>
                <p className="text-ink-muted mt-2 text-sm">
                  {[
                    first.format.toUpperCase(),
                    first.architecture,
                    readableSize(first.bytes, locale),
                    t('releasedOn', { date: formatDate(`${latest.releasedOn}T00:00:00Z`, locale) }),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {first.sha256 ? (
                  <div className="mt-5">
                    <h2 className="text-sm font-medium">{t('checksum')}</h2>
                    <CopyHash hash={first.sha256} label={t('copyHash')} />
                    <details className="mt-3">
                      <summary className="text-accent-text cursor-pointer text-sm font-medium">
                        {t('checkTitle')}
                      </summary>
                      <p className="text-ink-body mt-2 text-sm">{t('checkLead')}</p>
                      <code className="bg-surface-sunken mt-2 block rounded-sm p-3 text-xs break-all">
                        {checksumCommand(first.platform, first.name)}
                      </code>
                    </details>
                  </div>
                ) : null}
                {!first.codeSigned && first.platform === 'windows' ? (
                  <p className="text-ink-body mt-4 text-sm">{t('unsignedNote')}</p>
                ) : null}
              </div>
            ) : (
              <p className="text-ink-body">{t('pickYourPlatform')}</p>
            )}

            {rest.length || releases.length > 1 ? (
              <details className="border-border rounded-[var(--radius-lg)] border p-5">
                <summary className="cursor-pointer font-medium">{t('otherVersions')}</summary>

                {rest.length ? (
                  <ul className="mt-4 flex flex-col gap-3">
                    {rest.map((file) => (
                      <li key={`${file.platform}-${file.architecture}-${file.format}`}>
                        <a
                          href={file.href}
                          download
                          className="text-accent-text font-medium underline underline-offset-4"
                        >
                          {PLATFORM_LABELS[file.platform]} · {file.architecture} ·{' '}
                          {file.format.toUpperCase()}
                        </a>
                        <span className="text-ink-muted ms-2 text-sm">
                          {readableSize(file.bytes, locale)}
                        </span>
                        {file.sha256 ? <CopyHash hash={file.sha256} label={t('copyHash')} /> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {releases.length > 1 ? (
                  <ul className="mt-6 flex flex-col gap-2">
                    {releases.slice(1).map((release) => (
                      <li key={release.version} className="text-small text-ink-body">
                        {t('version', { version: release.version })} ·{' '}
                        {formatDate(`${release.releasedOn}T00:00:00Z`, locale)}
                        {release.channel === 'beta' ? ` · ${t('beta')}` : ''}
                        {release.files.length
                          ? ` · ${release.files
                              .map((file) => PLATFORM_LABELS[file.platform])
                              .join(', ')}`
                          : ''}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </details>
            ) : null}
          </div>
        )}
      </Section>

      {program.description ? (
        <Section spacing="tight">
          <Prose content={program.description as never} />
        </Section>
      ) : null}

      {requirements ? (
        <Section spacing="tight">
          <h2 className="font-heading text-xl">{t('requirements')}</h2>
          <p className="text-ink-body measure mt-2 whitespace-pre-line">{requirements}</p>
        </Section>
      ) : null}

      {program.docsUrl || program.changelogUrl || program.sourceUrl ? (
        <Section spacing="tight">
          <ul className="flex flex-wrap gap-6">
            {[
              { href: program.docsUrl, label: t('documentation') },
              { href: program.changelogUrl, label: t('changelog') },
              { href: program.sourceUrl, label: t('source') },
            ]
              .filter((link) => typeof link.href === 'string' && link.href)
              .map((link) => (
                <li key={link.label}>
                  <a
                    href={String(link.href)}
                    rel="noopener"
                    className="text-accent-text font-medium underline underline-offset-4"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
          </ul>
        </Section>
      ) : null}
      <Related
        row={program as unknown as Record<string, unknown>}
        site={site}
        locale={locale}
        path={`/programi/${slug}`}
        text={[String(program.name ?? ''), String(program.summary ?? '')].filter(Boolean).join(' ')}
      />
    </>
  );
}

function licenceLabel(kind: string, t: Awaited<ReturnType<typeof getTranslations>>): string {
  if (kind === 'open-source') return t('licenceOpenSource');
  if (kind === 'commercial') return t('licenceCommercial');
  return t('licenceFree');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) return {};
  const program = await programBySlug(slug, locale);
  if (!program) return {};

  return pageMetadata({
    site: site as SiteKey,
    locale,
    path: `/programi/${slug}`,
    title: String(program.name ?? ''),
    description: String(program.summary ?? ''),
    seo: program.seo as Record<string, unknown> | undefined,
  });
}

export type { Platform };
