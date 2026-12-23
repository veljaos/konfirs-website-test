import * as React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { Asset } from './asset';
import { MonthlyReport } from './monthly-report';

/**
 * The pictures the manifest marks `kind: 'code'`: compositions that are
 * drawn here rather than delivered as a file, because they are made of the
 * product's own interface and would go stale as a screenshot.
 *
 * Every figure in them is invented and nothing in them is a promise. The
 * ones here are decorative and hidden from assistive technology. The report
 * of BROJ-I01 is not: it is what its section is about, and it is read out.
 */

/** A small card of the kind the apps show, floating over the hero. */
function FloatCard({
  tone = 'done',
  title,
  note,
  className,
}: {
  tone?: 'done' | 'waiting';
  title: string;
  note?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'shadow-float bg-surface border-border rounded-lg border px-4 py-3',
        'flex items-start gap-3',
        className,
      )}
    >
      <span
        className={cn(
          'mt-1 inline-block size-2.5 shrink-0 rounded-full',
          tone === 'done' ? 'bg-success' : 'bg-warning',
        )}
      />
      <span className="min-w-0">
        <span className="text-small text-ink block leading-snug font-medium">{title}</span>
        {note ? (
          <span className="text-caption text-ink-muted block leading-snug">{note}</span>
        ) : null}
      </span>
    </div>
  );
}

/**
 * HERO-L01: the top of the Liro home page. The invoice window sits behind,
 * the phone that approves an invoice in front of it, and two cards float
 * over both, each one a thing the app really says.
 *
 * The phone and the cards only appear once there is room for them; on a
 * narrow screen the window stands alone, which is the same picture with
 * fewer words.
 */
export function LiroHero() {
  const t = useTranslations('liroHero');
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[42rem] py-12 sm:py-16">
      <div className="ms-auto w-full sm:w-[80%]">
        <Asset code="EKRAN-L03" priority alt="" />
      </div>

      {/*
        The phone is taller than the window it stands in front of, so it is
        given a box of its own and fitted inside it. Without that it decides
        the height of the whole composition and pushes the text off centre.
      */}
      <div className="motion-float absolute inset-y-0 left-0 hidden w-[27%] items-center sm:flex">
        <Asset code="EKRAN-L04" alt="" fit />
      </div>

      <FloatCard
        className="motion-float-2 absolute top-2 right-[6%] hidden max-w-[15rem] md:flex"
        title={t('payroll')}
        note={t('payrollNote')}
      />
      <FloatCard
        className="motion-float-3 absolute right-[-2%] bottom-6 hidden max-w-[15rem] md:flex"
        title={t('payment')}
        note={t('paymentNote')}
      />
    </div>
  );
}

/**
 * SLIKA-P01: the card beside a sign-in screen. One month of a company's
 * work, as the account shows it.
 */
export function OfficeCard({
  title,
  rows,
}: {
  title: string;
  rows: {
    label: string;
    status: string;
    tone: 'done' | 'waiting';
    /** 0 to 100, for the one row that is a thing in progress. */
    progress?: number;
  }[];
}) {
  return (
    <div aria-hidden className="shadow-float bg-surface w-full max-w-[26rem] rounded-xl p-6">
      <p className="text-h3 text-ink m-0 font-semibold [line-height:var(--leading-h3)]">{title}</p>
      <ul className="mt-5 flex list-none flex-col gap-3 p-0">
        {rows.map((row) => (
          <li key={row.label} className="text-small flex flex-col gap-1.5">
            <span className="flex items-center gap-3">
              <span
                className={cn(
                  'inline-block size-2 shrink-0 rounded-full',
                  row.tone === 'done' ? 'bg-success' : 'bg-warning',
                )}
              />
              <span className="text-ink flex-1">{row.label}</span>
              <span className="text-ink-muted tabular">{row.status}</span>
            </span>
            {typeof row.progress === 'number' ? (
              <span className="bg-surface-sunken ms-5 block h-1.5 overflow-hidden rounded-full">
                <span
                  className="bg-accent block h-full rounded-full"
                  style={{ width: `${String(Math.max(0, Math.min(100, row.progress)))}%` }}
                />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The compositions a section can ask for by code. A code that is in the
 * manifest as `kind: 'code'` but missing here falls through to a frame, the
 * same as a picture that has not arrived.
 */
export const CODE_ASSETS: Record<string, () => React.ReactElement> = {
  'HERO-L01': LiroHero,
  'BROJ-I01': MonthlyReport,
};
