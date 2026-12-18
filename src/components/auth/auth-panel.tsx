/* eslint-disable @next/next/no-img-element -- a static SVG mark; next/image neither
   optimises SVG nor serves a smaller source, so it would add a trip through the
   image pipeline and nothing else. */
import Link from 'next/link';
import { OfficeCard } from '@/components/media/code-assets';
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
          {/*
            The wordmark and the Liro card are a header and a footer, not
            two stray links: every piece of a page has to sit inside a
            landmark, or a screen reader has no way to skip past it.
          */}
          <header>
            <Link
              href={localePath('/', locale)}
              className="inline-flex self-start"
              aria-label="Konfirs"
            >
              <Wordmark site={site} height={22} />
            </Link>
          </header>

          <main id="content" className="flex flex-1 items-center py-12">
            <div className="w-full max-w-[26rem]">{children}</div>
          </main>

          <footer>
            <a
              href={liro}
              className="border-border bg-surface hover:border-outline-hover flex w-full max-w-[26rem] items-center gap-3 rounded-lg border p-3 no-underline"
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
          </footer>
        </div>

        {/*
          Decoration, and invented decoration at that: the rows are a picture
          of an account, not a reader's own work. It is kept out of the
          accessibility tree rather than read out as if it meant something.

          What it draws matters all the same. It used to show PDV and plate,
          which is Liro Business Apps, on the page that says Liro Business
          Apps signs in somewhere else. These three are what a Konfirs
          account really holds: a training in progress, a certificate, and
          an enquiry being answered.
        */}
        <div
          className="gradient-mesh relative hidden items-center justify-center p-10 lg:flex"
          aria-hidden="true"
        >
          <OfficeCard
            title={t('auth.illustrationTitle')}
            rows={[
              {
                label: t('auth.illustrationRow1'),
                status: t('auth.illustrationState1'),
                tone: 'waiting',
                progress: 65,
              },
              {
                label: t('auth.illustrationRow2'),
                status: t('auth.illustrationState2'),
                tone: 'done',
              },
              {
                label: t('auth.illustrationRow3'),
                status: t('auth.illustrationState3'),
                tone: 'waiting',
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
    /*
     * An SVG from our own `public`, so there is nothing for next/image to
     * optimise: it would rewrite a 2 kB vector into a raster of the same
     * size. Everything else on the site goes through Asset or next/image,
     * and a test keeps it that way: allow-bare-img.
     */
    <img src="/brand/liro-icon.svg" alt="" width={32} height={32} className="size-8 shrink-0" />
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
