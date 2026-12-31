import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import type { GroupAmount, GroupFigure } from '@/lib/calculators/group';
import { formatDay } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { Section, SectionHeading } from './section';

/**
 * What applies today, and under it everything that applied before or is
 * already published for later. An amount nobody has checked says so beside
 * itself, not in a footnote.
 */
export async function YearlyValues({
  heading,
  intro,
  note,
  figures,
  locale,
  anchor,
  spacing,
}: {
  heading?: string | null;
  intro?: string | null;
  note?: string | null;
  figures: GroupFigure[];
  locale: Locale;
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!figures.length) return null;
  const t = await getTranslations('yearlyValues');
  const written = (value: number, unit: GroupFigure['kind']) => {
    const number = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'sr-Latn-RS', {
      maximumFractionDigits: 2,
    }).format(value);
    return unit === 'number' ? number : t(`unit.${unit}`, { number });
  };
  const amount = (one: GroupAmount, figure: GroupFigure) => (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="font-medium tabular-nums">{written(one.value, figure.kind)}</span>
      {one.unread ? <Badge>{t('unread')}</Badge> : null}
    </span>
  );
  const sourceOf = (figure: GroupFigure) => (figure.now ?? figure.all[0])?.note ?? '';
  const others = figures
    .map((figure) => ({ figure, rest: figure.all.filter((one) => one !== figure.now) }))
    .filter((one) => one.rest.length > 0);

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading heading={heading} intro={intro} />
      <Table caption={heading ?? t('what')}>
        <THead>
          <TR>
            <TH>{t('what')}</TH>
            <TH>{t('amount')}</TH>
            <TH>{t('from')}</TH>
            <TH className="hidden md:table-cell">{t('law')}</TH>
          </TR>
        </THead>
        <TBody>
          {figures.map((figure) => (
            <TR key={figure.key}>
              <TD>
                <span className="font-medium">{figure.label}</span>
                {figure.per ? (
                  <span className="block text-sm text-ink-body">{figure.per}</span>
                ) : null}
                {/* Four columns do not fit on a narrow screen: the source goes under the name. */}
                <span className="block text-sm text-ink-body md:hidden">{sourceOf(figure)}</span>
              </TD>
              <TD>{figure.now ? amount(figure.now, figure) : t('notYet')}</TD>
              <TD>{figure.now ? formatDay(figure.now.from) : ''}</TD>
              <TD className="hidden text-sm text-ink-body md:table-cell">{sourceOf(figure)}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
      {others.length ? (
        <details className="mt-6">
          <summary className="cursor-pointer font-medium">{t('history')}</summary>
          <div className="mt-4">
            <Table caption={t('history')}>
              <THead>
                <TR>
                  <TH>{t('what')}</TH>
                  <TH>{t('from')}</TH>
                  <TH>{t('amount')}</TH>
                </TR>
              </THead>
              <TBody>
                {others.flatMap(({ figure, rest }) =>
                  rest.map((one) => (
                    <TR key={`${figure.key}-${one.from}`}>
                      <TD>{figure.label}</TD>
                      <TD>{formatDay(one.from)}</TD>
                      <TD>{amount(one, figure)}</TD>
                    </TR>
                  )),
                )}
              </TBody>
            </Table>
          </div>
        </details>
      ) : null}
      {note ? <p className="measure mt-6 text-sm text-ink-body">{note}</p> : null}
    </Section>
  );
}
