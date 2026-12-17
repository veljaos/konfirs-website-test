import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { applyScript } from '@/lib/i18n/script';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { listTrainings } from '@/lib/academy/data';
import { TRAINING_KINDS } from '@/lib/academy/model';
import type { SiteKey } from '@/lib/site';
import { requestContext } from '@/lib/request-context';
import { TrainingCard, type TrainingCardData } from './training-card';
import { documentKindOf } from '@/lib/academy/model';

/**
 * The catalogue: every published training, with three filters.
 *
 * It is a component rather than a page because it is the Akademija home as
 * well as the address `/kursevi`. The filters are links rather than a form,
 * so a filtered catalogue is a page somebody can send to somebody else, and
 * so the whole thing works with no JavaScript.
 */
export async function Catalogue({
  site,
  locale,
  query,
  heading = true,
}: {
  site: SiteKey;
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
  heading?: boolean;
}) {
  const t = await getTranslations('academy');
  const { script } = await requestContext();

  const askedKind = pick(query.vrsta);
  const kind = TRAINING_KINDS.includes(askedKind as never) ? askedKind : null;
  const askedPrice = pick(query.cena);
  const pricing = askedPrice === 'free' || askedPrice === 'paid' ? askedPrice : null;
  const startingSoon = pick(query.pocetak) === 'soon';

  const rows = await listTrainings({
    site,
    locale,
    filter: { kind, pricing, startingSoon },
  });
  const trainings = applyScript(rows, locale, script) as Record<string, unknown>[];

  const base = localePath('/kursevi', locale);
  const link = (next: Record<string, string | null>) => {
    const params = new URLSearchParams();
    const current = { vrsta: kind, cena: pricing, pocetak: startingSoon ? 'soon' : null, ...next };
    for (const [key, value] of Object.entries(current)) if (value) params.set(key, value);
    const search = params.toString();
    return search ? `${base}?${search}` : base;
  };

  const kindLabel = (value: string) =>
    value === 'obuka' ? t('kindObuka') : value === 'seminar' ? t('kindSeminar') : t('kindKurs');
  const audienceLabel = (value: string) =>
    value === 'accountants'
      ? t('audienceAccountants')
      : value === 'everyone'
        ? t('audienceEveryone')
        : t('audienceOwners');
  const documentLabel = (value: string) =>
    documentKindOf(value) === 'sertifikat' ? t('documentSertifikat') : null;

  const filtered = Boolean(kind || pricing || startingSoon);

  return (
    <div className="section">
      <div className="container-site">
        {heading ? (
          <div className="measure">
            <PageHeading>{t('title')}</PageHeading>
            <p className="text-ink-body mt-4 text-lg">{t('lead')}</p>
          </div>
        ) : null}

        {/*
         * The kind is the filter people use, so it is the one that reads as
         * a control: a segmented row, like the tabs everywhere else on the
         * site. The other two are narrower questions and sit beside it as
         * plain links, rather than as three rows of chips of equal weight.
         */}
        <nav className="mt-8 flex flex-col gap-4" aria-label={t('catalogue')}>
          <Segmented
            label={t('filterKind')}
            items={[
              { key: 'all', label: t('filterAll'), href: link({ vrsta: null }), active: !kind },
              ...TRAINING_KINDS.map((value) => ({
                key: value,
                label: kindLabel(value),
                href: link({ vrsta: value }),
                active: kind === value,
              })),
            ]}
          />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Narrow label={t('filterPrice')}>
              <Toggle href={link({ cena: null })} active={!pricing}>
                {t('filterAll')}
              </Toggle>
              <Toggle href={link({ cena: 'free' })} active={pricing === 'free'}>
                {t('free')}
              </Toggle>
              <Toggle href={link({ cena: 'paid' })} active={pricing === 'paid'}>
                {t('paid')}
              </Toggle>
            </Narrow>
            <Narrow label={t('filterStart')}>
              <Toggle href={link({ pocetak: null })} active={!startingSoon}>
                {t('filterAll')}
              </Toggle>
              <Toggle href={link({ pocetak: 'soon' })} active={startingSoon}>
                {t('startingSoon')}
              </Toggle>
            </Narrow>
          </div>
        </nav>

        {/*
         * The cards carry their own titles, which are headings, so the list
         * needs one above them: without it a reader jumping by heading goes
         * from the page's title straight into a training's. It is not drawn,
         * because the filters above it already say what the list is.
         */}
        <h2 className="sr-only">{t('catalogueList')}</h2>

        {trainings.length ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {trainings.map((row) => {
              const training: TrainingCardData = {
                slug: String(row.slug ?? ''),
                title: String(row.title ?? ''),
                summary: String(row.summary ?? ''),
                kind: String(row.kind ?? 'kurs'),
                audience: String(row.audience ?? 'owners'),
                format: String(row.format ?? 'self-paced'),
                pricing: String(row.pricing ?? 'free'),
                priceNet: typeof row.priceNet === 'number' ? row.priceNet : null,
                startsOn: typeof row.startsOn === 'string' ? row.startsOn : null,
                hours: typeof row.hours === 'number' ? row.hours : null,
                documentKind: String(row.documentKind ?? 'none'),
                sample: row.sample === true,
              };
              return (
                <TrainingCard
                  key={training.slug}
                  training={training}
                  locale={locale}
                  labels={{
                    kind: kindLabel(training.kind),
                    audience: audienceLabel(training.audience),
                    free: t('priceFree'),
                    startsOn: (date) => t('startsOn', { date }),
                    selfPaced: t('selfPaced'),
                    hours: (count) => t('hours', { count }),
                    document: documentLabel(training.documentKind),
                    sample: t('sample'),
                    priceNet: (amount) => t('priceNet', { amount }),
                    priceOpen: t('priceOpen'),
                  }}
                />
              );
            })}
          </ul>
        ) : (
          <Alert tone="info" title={filtered ? t('emptyFiltered') : t('empty')} className="mt-10" />
        )}
      </div>
    </div>
  );
}

function pick(value: string | string[] | undefined): string | null {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' && first ? first : null;
}

/**
 * The kind, as a segmented control: one surface, one choice lit.
 *
 * It is the filter that is actually used, so it is the one that looks like
 * a control rather than one row of chips among three.
 */
function Segmented({
  label,
  items,
}: {
  label: string;
  items: { key: string; label: string; href: string; active: boolean }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-small text-ink-muted">{label}</span>
      <div className="border-border bg-surface-sunken inline-flex rounded-full border p-1">
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            className={
              item.active
                ? 'bg-surface text-ink text-small inline-flex min-h-9 items-center rounded-full px-4 font-medium shadow-[var(--shadow-card)]'
                : 'text-ink-body hover:text-ink text-small inline-flex min-h-9 items-center rounded-full px-4'
            }
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** A narrower question: a label and two or three plain links. */
function Narrow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-ink-muted">{label}</span>
      {children}
    </div>
  );
}

function Toggle({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? 'text-ink font-medium underline underline-offset-4'
          : 'text-accent-text hover:underline hover:underline-offset-4'
      }
    >
      {children}
    </Link>
  );
}
