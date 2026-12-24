import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/content/page-heading';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** What the links in the newsletter e-mails land on. */
const STATES = {
  potvrdjeno: { tone: 'success', title: 'confirmedTitle', body: 'confirmedBody' },
  odjava: { tone: 'info', title: 'unsubscribedTitle', body: 'unsubscribedBody' },
  'nije-uspelo': { tone: 'warning', title: 'failedTitle', body: 'failedBody' },
} as const;

type StateKey = keyof typeof STATES;

function isStateKey(value: string | undefined): value is StateKey {
  return value !== undefined && value in STATES;
}

/**
 * The page a reader sees after confirming or cancelling a subscription.
 *
 * It is a page and not a message inside the route, because what a person
 * reads should look like the rest of the site and should let them carry on
 * from somewhere, not sit on a white page with one sentence on it.
 */
export default async function NewsletterConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'bilten');

  const query = await searchParams;
  const asked = Array.isArray(query.stanje) ? query.stanje[0] : query.stanje;
  const state = isStateKey(asked) ? STATES[asked] : STATES['nije-uspelo'];

  const t = await getTranslations('newsletter');
  const common = await getTranslations('common');

  return (
    <div className="section">
      <div className="container-site">
        <div className="centred measure mx-auto">
          <PageHeading>{t(state.title)}</PageHeading>
          <Alert tone={state.tone} className="mt-6 justify-center" role="status">
            <p>{t(state.body)}</p>
          </Alert>
          <div className="mt-8">
            <Button asChild variant="secondary">
              <Link href={localePath('/', locale)}>{common('homeLink')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'bilten')) return {};
  const t = await getTranslations({ locale, namespace: 'newsletter' });

  return pageMetadata({
    site,
    locale,
    path: '/bilten/potvrda',
    title: t('title'),
    description: t('confirmedBody'),
    // Nothing to index: this page only ever says what just happened.
    seo: { noindex: true },
  });
}
