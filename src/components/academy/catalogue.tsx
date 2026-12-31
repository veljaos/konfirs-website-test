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
import { TabsNav } from '@/components/ui/tabs-nav';
import { TrainingCards } from './training-cards';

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

  const filtered = Boolean(kind || pricing || startingSoon);

  return (
    <div className="section">
      <div className="container-site">
        {heading ? (
          <div className="centred">
            {/* The catalogue's own heading, not the site's name. A page
                whose H1 is "Konfirs Akademija" tells a reader where they
                are, which the header already does, and not what is on it. */}
            <PageHeading>{t('catalogueTitle')}</PageHeading>
            <p className="text-ink-body mt-4 text-lg">{t('lead')}</p>
          </div>
        ) : null}

        {/*
         * The kind is the filter people use, so it is the one that reads as
         * a control: a segmented row, like the tabs everywhere else on the
         * site. The other two are narrower questions and sit beside it as
         * plain links, rather than as three rows of chips of equal weight.
         */}
        {/*
         * One filter pattern, the same as the blog, the libraries and
         * search: neutral pills, one marked. There used to be three on this
         * screen, two of them inverted.
         */}
        <div className="centred mt-8 flex flex-col gap-3">
          <TabsNav
            className=""
            label={t('filterKind')}
            items={[
              { key: 'all', label: t('filterAll'), href: link({ vrsta: null }), current: !kind },
              ...TRAINING_KINDS.map((value) => ({
                key: value,
                label: kindLabel(value),
                href: link({ vrsta: value }),
                current: kind === value,
              })),
            ]}
          />
          <TabsNav
            label={t('filterPrice')}
            items={[
              { key: 'all', label: t('filterAll'), href: link({ cena: null }), current: !pricing },
              {
                key: 'free',
                label: t('free'),
                href: link({ cena: 'free' }),
                current: pricing === 'free',
              },
              {
                key: 'paid',
                label: t('paid'),
                href: link({ cena: 'paid' }),
                current: pricing === 'paid',
              },
              {
                key: 'soon',
                label: t('startingSoon'),
                href: link({ pocetak: startingSoon ? null : 'soon' }),
                current: startingSoon,
              },
            ]}
          />
        </div>

        {/*
         * The cards carry their own titles, which are headings, so the list
         * needs one above them: without it a reader jumping by heading goes
         * from the page's title straight into a training's. It is not drawn,
         * because the filters above it already say what the list is.
         */}
        <h2 className="sr-only">{t('catalogueList')}</h2>

        {trainings.length ? (
          <TrainingCards
            trainings={trainings as Record<string, unknown>[]}
            locale={locale}
            className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          />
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

/** A narrower question: a label and two or three plain links. */
