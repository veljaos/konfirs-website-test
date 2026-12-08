/* eslint-disable @next/next/no-img-element -- a static SVG mark; next/image neither
   optimises SVG nor serves a smaller source, so it would add a trip through the
   image pipeline and nothing else. */
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Wordmark } from '@/components/shell/wordmark';
import { localePath } from '@/lib/i18n/paths';
import { liroAppUrl } from '@/lib/liro-app';
import { siteOrigin } from '@/lib/site';
import { requestContext } from '@/lib/request-context';
import { Analytics } from '@/components/shell/analytics';

/**
 * The frame around every sign-in screen: the form in a column on the left,
 * a column of the Konfirs light on the right.
 *
 * There is no navigation here and no footer. The wordmark leads home and
 * the card at the foot leads to Liro Business Apps, which has a sign-in of
 * its own inside the application; the site never pretends to be it.
 */
export async function AuthPanel({ children }: { children: React.ReactNode }) {
  const { site, locale, path } = await requestContext();
  const t = await getTranslations();
  /*
   * The card is always here, because the two sign-ins are the easiest
   * thing on the platform to confuse. Where LIRO_APP_URL is set it leads
   * straight into the application; until then it leads to the Liro site,
   * which is where somebody looking for Liro should arrive.
   */
  const liro = liroAppUrl() ?? siteOrigin('liro');

  return (
    <>
      <a href="#content" className="skip-link no-print">
        {t('common.skipToContent')}
      </a>

      <div className="grid min-h-dvh lg:grid-cols-2">
        <div className="bg-surface-sunken flex flex-col px-5 py-6 sm:px-10">
          <Link
            href={localePath('/', locale)}
            className="inline-flex self-start"
            aria-label="Konfirs"
          >
            <Wordmark site={site} height={22} />
          </Link>

          <main id="content" className="flex flex-1 items-center py-12">
            <div className="w-full max-w-[26rem]">{children}</div>
          </main>

          <a
            href={liro}
            className="border-border bg-surface hover:border-outline-hover inline-flex max-w-[26rem] items-center gap-3 rounded-lg border p-3 no-underline"
          >
            <LiroMark />
            <span>
              <strong className="text-small text-ink block leading-snug font-medium">
                {t('auth.liroCardTitle')}
              </strong>
              <span className="text-small text-ink-body block leading-snug">
                {t('auth.liroCardBody')} →
              </span>
            </span>
          </a>
        </div>

        <div className="gradient-mesh relative hidden items-center justify-center p-10 lg:flex">
          <OfficeCard
            title={t('auth.illustrationTitle')}
            rows={[
              {
                label: t('auth.illustrationRow1'),
                status: t('auth.illustrationState1'),
                tone: 'done',
              },
              {
                label: t('auth.illustrationRow2'),
                status: t('auth.illustrationState2'),
                tone: 'waiting',
              },
              {
                label: t('auth.illustrationRow3'),
                status: t('auth.illustrationState3'),
                tone: 'done',
              },
            ]}
          />
        </div>
      </div>

      <Analytics path={path} />
    </>
  );
}

function LiroMark() {
  return (
    <img src="/brand/liro-icon.svg" alt="" width={32} height={32} className="size-8 shrink-0" />
  );
}

/**
 * SLIKA-P01, drawn in code until the illustration arrives: one card of the
 * kind the account actually shows, floating on the light. The figures in it
 * are invented and it says nothing that could be mistaken for a promise.
 */
function OfficeCard({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; status: string; tone: 'done' | 'waiting' }[];
}) {
  return (
    <div aria-hidden className="shadow-float bg-surface w-full max-w-[26rem] rounded-xl p-6">
      <p className="text-h3 text-ink m-0 font-semibold [line-height:var(--leading-h3)]">{title}</p>
      <ul className="mt-5 flex list-none flex-col gap-3 p-0">
        {rows.map((row) => (
          <li key={row.label} className="text-small flex items-center gap-3">
            <span
              className={
                row.tone === 'done'
                  ? 'bg-success inline-block size-2 shrink-0 rounded-full'
                  : 'bg-warning inline-block size-2 shrink-0 rounded-full'
              }
            />
            <span className="text-ink flex-1">{row.label}</span>
            <span className="text-ink-muted">{row.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The heading of a sign-in screen. Smaller than a page heading, because it
 * sits in a column of four hundred pixels and not across a page.
 */
export function AuthTitle({
  eyebrow,
  children,
  lead,
}: {
  eyebrow?: string;
  children: React.ReactNode;
  lead?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {eyebrow ? <p className="label text-accent-text m-0 mb-2">{eyebrow}</p> : null}
      <h1 className="text-h2 text-ink [line-height:var(--leading-h2)]">{children}</h1>
      {lead ? <p className="text-body text-ink-body mt-3">{lead}</p> : null}
    </div>
  );
}
