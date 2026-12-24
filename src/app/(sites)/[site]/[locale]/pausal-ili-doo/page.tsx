import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PostCta } from '@/components/blog/post-cta';
import { PageHeading } from '@/components/content/page-heading';
import {
  CHOOSER_OPTIONS,
  CHOOSER_STEPS,
  answeredCount,
  nextStep,
  readAnswers,
  recommend,
  withAnswer,
  type ChooserStep,
} from '@/lib/chooser';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const revalidate = 86400;

/**
 * Paušal or d.o.o., one question at a time.
 *
 * Every answer is a link and the answers live in the address, so this page
 * needs no scripting at all: the back button works, the result can be sent to
 * an accountant or a partner, and somebody on a slow connection is not waiting
 * on a bundle to answer five questions. The reasoning is in src/lib/chooser.
 */
export default async function ChooserPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'pausal-ili-doo');

  const query = await searchParams;
  const t = await getTranslations('chooser');
  const cta = await getTranslations('postCta');

  const answers = readAnswers(query);
  const step = nextStep(answers);
  const result = recommend(answers);
  const base = localePath('/pausal-ili-doo', locale);
  const answered = answeredCount(answers);

  return (
    <>
      <div className="section">
        <div className="container-site">
          <div className="measure">
            <PageHeading>{t('title')}</PageHeading>
            <p className="mt-4 text-lg text-ink-body">{t('lead')}</p>
          </div>

          {step ? (
            <div className="mt-10 max-w-xl">
              <p className="text-sm font-medium">
                {t('question', { step: answered + 1, total: CHOOSER_STEPS.length })}
              </p>
              <progress
                max={CHOOSER_STEPS.length}
                value={answered}
                className="mt-2 h-2 w-full"
                aria-hidden
              />

              <h2 className="mt-6 text-2xl">{t(step)}</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {CHOOSER_OPTIONS[step].map((option) => (
                  <li key={option}>
                    <Link
                      href={`${base}${withAnswer(answers, step, option)}`}
                      className="flex min-h-12 items-center rounded-[var(--radius-sm)] border border-border-control bg-surface px-4 hover:border-accent hover:bg-surface-sunken"
                    >
                      {t(optionKey(step, option))}
                    </Link>
                  </li>
                ))}
              </ul>

              {answered > 0 ? (
                <p className="mt-6 text-sm">
                  <Link
                    href={`${base}${withAnswer(answers, previousStep(step), null)}`}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {t('change')}
                  </Link>
                </p>
              ) : null}
            </div>
          ) : null}

          {result ? (
            <div className="mt-10 max-w-2xl">
              <h2 className="text-sm font-medium tracking-wide text-ink-body uppercase">
                {t('result')}
              </h2>
              <p className="mt-2 text-3xl font-semibold">{t(formKey(result.form))}</p>
              <p className="mt-3 text-lg text-ink-body">{t(`summaries.${result.form}`)}</p>

              {result.settledByRule ? (
                <Alert tone="info" title={t('settledByRule')} className="mt-6" />
              ) : null}

              <h3 className="mt-8 text-lg">{t('why')}</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {result.why.map((reason) => (
                  <li key={reason} className="border-s-2 border-success ps-3 text-sm">
                    {t(`reasons.${reason}`)}
                  </li>
                ))}
              </ul>

              {result.against.length ? (
                <>
                  <h3 className="mt-8 text-lg">{t('against')}</h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {result.against.map((reason) => (
                      <li key={reason} className="border-s-2 border-border-control ps-3 text-sm">
                        {t(`reasons.${reason}`)}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <p className="mt-6 text-sm text-ink-body">{t('opinionNote')}</p>

              <h3 className="mt-8 text-lg">{t('yourAnswers')}</h3>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                {CHOOSER_STEPS.map((each) => {
                  const value = answers[each];
                  if (!value) return null;
                  return (
                    <div key={each} className="flex flex-wrap items-baseline gap-x-3">
                      <dt className="text-ink-body">{t(each)}</dt>
                      <dd className="font-medium">{t(optionKey(each, value))}</dd>
                      <dd>
                        <Link
                          href={`${base}${withAnswer(answers, each, null)}`}
                          className="text-accent-text underline underline-offset-4"
                        >
                          {t('change')}
                        </Link>
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <div className="mt-8">
                <Button asChild variant="secondary">
                  <Link href={base}>{t('restart')}</Link>
                </Button>
              </div>

              <div className="mt-10">
                <PostCta kind="preduzetnik" site={site} locale={locale} t={cta} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <Beside site={site} locale={locale} path="/pausal-ili-doo" />
    </>
  );
}

/** `revenue` + `under` becomes `revenueUnder`, which is the message key. */
function optionKey(step: ChooserStep, option: string): string {
  return `${step}${option[0]?.toUpperCase() ?? ''}${option.slice(1)}`;
}

function formKey(form: string): string {
  return `result${form[0]?.toUpperCase() ?? ''}${form.slice(1)}`;
}

/** The question before this one, which is the one "change" goes back to. */
function previousStep(step: ChooserStep): ChooserStep {
  const at = CHOOSER_STEPS.indexOf(step);
  return CHOOSER_STEPS[Math.max(at - 1, 0)] as ChooserStep;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'pausal-ili-doo')) return {};
  const t = await getTranslations({ locale, namespace: 'chooser' });

  return pageMetadata({
    site,
    locale,
    path: '/pausal-ili-doo',
    title: t('title'),
    description: t('lead'),
  });
}
