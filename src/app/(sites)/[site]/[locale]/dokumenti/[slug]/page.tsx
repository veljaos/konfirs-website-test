import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Download } from 'lucide-react';
import { Paywall } from '@/components/access/paywall';
import { GenerateDocumentForm } from '@/components/documents/generate-form';
import { ValidityBanner } from '@/components/blog/validity-banner';
import { Section, SectionHeading } from '@/components/sections/section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { accessVerdict } from '@/lib/access';
import { PROBLEMS, type Problem } from '@/lib/documents/compose';
import { inScript, questionsFor, readBody, readChecks, readFields } from '@/lib/documents/envelope';
import {
  DEVICE_COOKIE,
  addressOf,
  allowanceFor,
  documentSettings,
  hashAddress,
} from '@/lib/documents/limit';
import { cn } from '@/lib/cn';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { payloadClient } from '@/lib/payload/client';
import { docBySlug, holidayList, listByCollection } from '@/lib/payload/queries';
import { currentYear } from '@/lib/time/day';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { yearOf } from '@/lib/seo/words';
import { pageMetadata } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

/**
 * One document: what it is, who it is for, when it applies, and a button.
 *
 * The page itself is public even when the file is not, because a reader has
 * to be able to find out that the thing exists and what it would cost them to
 * reach it. The file is behind /api/download/[id], which asks the same
 * function this page asks.
 */
export default async function DocumentPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'dokumenti');
  const { script } = await requestContext();

  const found = await docBySlug('documents', slug, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/dokumenti/${slug}`);

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const viewer = await currentViewer();
  const payload = await payloadClient();
  const verdict = accessVerdict(viewer, found as { access?: 'public' | 'email' | 'subscription' });

  const t = await getTranslations('documents');
  const blog = await getTranslations('blog');
  const common = await getTranslations('common');
  const wall = await getTranslations('paywall');

  const category = typeof row.category === 'string' ? row.category : null;
  const tags = (Array.isArray(row.tags) ? row.tags : []).map((entry) =>
    String((entry as Record<string, unknown>).tag ?? ''),
  );
  const downloads = Number(row.downloadCount ?? 0);
  // A row either carries a file or is drawn by the engine when it is asked
  // for. The page is the same either way; only the button differs.
  const engineType = String(row.engineType ?? '').trim();
  const letterhead = row.engineLetterhead !== false;
  const company = row.engineCompany === true;
  // The names, the conditions and the document itself are read as they are
  // stored; only the words a reader sees follow the script of the page.
  const questions = questionsFor({ fields: readFields(found.engineFields), letterhead, company });
  const engineFields = inScript(
    questions,
    (applyScript({ questions }, locale, script) as { questions: typeof questions }).questions,
  );
  const engineChecks = readChecks(found.engineChecks).map((check, at) => ({
    ...check,
    message: readChecks(row.engineChecks)[at]?.message ?? check.message,
  }));
  const year = currentYear();
  const generated = engineType !== '' && engineFields.length > 0;

  // The form and its preview stand side by side, so that page is wider.
  const filling = generated && verdict.allowed;

  // How many free documents are left. Asked here as well as in the route, so
  // the page can say what is happening rather than let a visitor fill in a
  // form that is going to be refused.
  const jar = await cookies();
  const headerList = await headers();
  const allowance = generated
    ? await allowanceFor(payload, {
        viewer,
        deviceKey: jar.get(DEVICE_COOKIE)?.value ?? null,
        ipHash: hashAddress(addressOf(headerList)),
      })
    : { allowed: true, used: 0, allowance: null };
  const limits = generated ? await documentSettings(payload) : null;
  const siblings = category
    ? await listByCollection('documents', {
        site,
        locale,
        limit: 8,
        where: { category: { equals: found.category } },
      })
    : { docs: [] };

  // "DOCX", "PDF": read off the file's own name, so it is what the visitor
  // will actually receive rather than what the row claims.
  const fileFormat =
    typeof row.filename === 'string' && row.filename.includes('.')
      ? (row.filename.split('.').pop() ?? '').toUpperCase()
      : null;

  return (
    <>
      <Trail
        site={site}
        locale={locale}
        path={`/dokumenti/${slug}`}
        title={String(row.title ?? '')}
      />
      <Section spacing="tight">
        <div className={cn('mx-auto w-full', filling ? 'max-w-[72rem]' : 'max-w-[72ch]')}>
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-body">
            {category ? <Badge>{category}</Badge> : null}
            {downloads > 0 ? <span>{t('downloadCount', { count: downloads })}</span> : null}
            {/* The format, not the size. "Veličina: 1 kB" told a visitor
                nothing useful about a one page template, and while the
                templates are placeholders it read as something broken. The
                format answers the question people actually have: do I get a
                PDF or something I can edit. */}
            {fileFormat && !generated ? (
              <span>
                {t('fileType')}: {fileFormat}
              </span>
            ) : null}
          </p>
          <SectionHeading heading={String(row.title ?? '')} level={1} className="mt-3" />
          <p className="measure mt-3 text-lg text-ink-body">{String(row.description ?? '')}</p>

          <div className="mt-6">
            <ValidityBanner
              validFrom={typeof row.validFrom === 'string' ? row.validFrom : null}
              validUntil={typeof row.validUntil === 'string' ? row.validUntil : null}
              labels={{
                validFor: (year) => blog('validFor', { year }),
                validUntil: (date) => blog('validUntil', { date }),
              }}
              locale={locale}
            />
          </div>

          <div className="mt-8">
            {verdict.allowed && generated && !allowance.allowed ? (
              <div className="border-border bg-surface-sunken rounded-[var(--radius-lg)] border p-6">
                <h2 className="text-h4 font-heading">{t('generateHeading')}</h2>
                <p className="measure text-ink-body mt-2">{limits?.lockedMessage}</p>
                <p className="mt-4 flex flex-wrap gap-3">
                  <Button asChild>
                    <a href={localePath('/nalog/pretplata', locale)}>{t('generateSubscribe')}</a>
                  </Button>
                  {viewer ? null : (
                    <Button asChild variant="secondary">
                      <a href={localePath('/nalog/prijava', locale)}>{wall('loginAction')}</a>
                    </Button>
                  )}
                </p>
              </div>
            ) : verdict.allowed && generated ? (
              <>
                <h2 className="text-h4 font-heading">{t('generateHeading')}</h2>
                <p className="text-small text-ink-muted mt-1">{t('generateIntro')}</p>
                <GenerateDocumentForm
                  action={`/api/dokumenti/${String(found.id)}`}
                  fields={engineFields}
                  document={{
                    fields: readFields(found.engineFields),
                    body: readBody(found.engineBody),
                    letterhead,
                    company,
                  }}
                  checks={engineChecks}
                  holidays={[...(await holidayList(locale)).days.keys()]}
                  labels={{
                    submit: t('generate'),
                    working: t('generating'),
                    failed: t('generateFailed'),
                    unavailable: t('generateUnavailable'),
                    required: t('generateMissing'),
                    yourCompany: t('generateYourCompany'),
                    yourCompanyHint: t('generateYourCompanyHint'),
                    theDocument: t('generateTheDocument'),
                    spent: limits?.lockedMessage ?? '',
                    problems: Object.fromEntries(
                      PROBLEMS.map((one) => [
                        one,
                        t(`problem.${one}`, {
                          last: String(year - 1),
                          now: String(year),
                          next: String(year + 1),
                        }),
                      ]),
                    ) as Record<Problem, string>,
                    choose: t('choose'),
                    optional: t('optional'),
                    check: t('generateSaying'),
                    preview: t('previewHeading'),
                    previewNote: t('previewNote'),
                    previewPage: t('previewPage'),
                  }}
                />
              </>
            ) : verdict.allowed ? (
              <Button asChild size="hero">
                <a href={`/api/download/${found.id}`} download>
                  <Download aria-hidden />
                  {common('download')}
                </a>
              </Button>
            ) : (
              <Paywall
                verdict={verdict}
                locale={locale}
                labels={{
                  loginTitle: wall('loginTitle'),
                  loginBody: wall('loginBody'),
                  loginAction: wall('loginAction'),
                  subscriptionTitle: wall('subscriptionTitle'),
                  subscriptionBody: wall('subscriptionBody'),
                  subscriptionAction: wall('subscriptionAction'),
                }}
              />
            )}
          </div>

          {tags.length ? (
            <ul className="mt-8 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag}>
                  <Badge>{tag}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Section>

      {siblings.docs.length > 1 ? (
        <Section tone="sunken">
          <h2 className="mb-6 text-xl">{t('related')}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {(applyScript(siblings.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  <a
                    href={localePath(`/dokumenti/${String(other.slug)}`, locale)}
                    className="block h-full rounded-[var(--radius)] border border-border bg-surface p-4 transition-colors hover:border-accent"
                  >
                    <span className="block font-medium">{String(other.title ?? '')}</span>
                    <span className="mt-1 block text-sm text-ink-body">
                      {String(other.description ?? '')}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Section>
      ) : null}
      <Related
        row={row}
        site={site}
        locale={locale}
        path={`/dokumenti/${slug}`}
        text={[String(row.title ?? ''), String(row.description ?? '')].filter(Boolean).join(' ')}
      />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'dokumenti')) return {};
  const row = await docBySlug('documents', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/dokumenti/${slug}`,
    title: String(row.title ?? ''),
    description: typeof row.description === 'string' ? row.description : null,
    year: yearOf(row),
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
