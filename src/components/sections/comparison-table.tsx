import { getTranslations } from 'next-intl/server';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';

export interface ComparisonTableProps {
  variant?: 'twoColumn' | 'multiColumn' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  columns: { label: string; highlighted?: boolean | null }[];
  rows: { label: string; cells: { value: string; tone?: 'neutral' | 'good' | 'bad' | null }[] }[];
  note?: string | null;
  anchor?: string | null;
}

/**
 * A comparison says who it is comparing and when it was checked. The tone of
 * a cell tints it, but the value itself always carries the meaning in words.
 *
 * The corner cell of the head row has nothing to say on screen, so it carries
 * the name of what the rows are instead, read aloud only.
 */
export async function ComparisonTable({
  eyebrow,
  heading,
  intro,
  columns,
  rows,
  note,
  anchor,
}: ComparisonTableProps) {
  const t = await getTranslations('comparison');
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <Table caption={heading ?? t('caption')}>
        <THead>
          <TR>
            <TH>
              <span className="sr-only">{t('rowHeader')}</span>
            </TH>
            {columns.map((column, index) => (
              <TH
                key={`${String(index)}-${column.label}`}
                className={column.highlighted ? 'text-ink' : undefined}
              >
                {column.label}
              </TH>
            ))}
          </TR>
        </THead>
        <TBody>
          {rows.map((row, rowIndex) => (
            <TR key={`${String(rowIndex)}-${row.label}`}>
              <TD className="font-medium">{row.label}</TD>
              {row.cells.map((cell, index) => (
                <TD
                  key={`${row.label}-${index}`}
                  className={cn(
                    cell.tone === 'good' && 'bg-success-soft',
                    cell.tone === 'bad' && 'bg-danger-soft',
                  )}
                >
                  {cell.value}
                </TD>
              ))}
            </TR>
          ))}
        </TBody>
      </Table>
      {note ? <p className="mt-4 text-sm text-ink-body">{note}</p> : null}
    </Section>
  );
}
