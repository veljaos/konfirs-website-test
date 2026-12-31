import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AppShell, accountItems, currentItem, currentPage } from '@/components/shell/app-shell';
import { SiteShell } from '@/components/shell/site-shell';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { requestContext } from '@/lib/request-context';
import { isSiteKey } from '@/lib/site';

/**
 * Routes that carry their own chrome: the questionnaire, everything under
 * the sign-in, and a lesson or an exam. Each is a page with one job, each
 * lays out its own column, and the shell with its header, announcement and
 * footer would be in the way rather than around them. They render
 * `FocusShell` or `LessonShell` themselves.
 *
 * A lesson is in the list for a reason of its own: somebody working
 * through one is not browsing, and the marketing header was offering them
 * the blog and a filled green button for the catalogue while they read.
 */
const FOCUSED = [
  /^\/upitnik(?:\/|$)/,
  /^\/nalog\/prijava(?:\/|$)/,
  /^\/nalog\/registracija$/,
  /^\/nalog\/lozinka$/,
  /^\/kursevi\/[^/]+\/[^/]+$/,
  /^\/ispit\/[^/]+(?:\/[^/]+)?$/,
  /^\/ponavljanje\/[^/]+$/,
];

/**
 * Signed in, the site is not a brochure: it is a thing somebody works in.
 * These paths get the app shell instead of the marketing chrome — a sidebar
 * on a desktop, a bottom bar on a phone, no announcement bar and no footer.
 * The sign-in pages are not among them: they are in FOCUSED above, because
 * nobody is signed in yet when they are read.
 */
const APP = [/^\/nalog(?:\/|$)/];

/**
 * The path as the patterns above expect it: without the query.
 *
 * `requestContext` carries the whole address, query and all, because the
 * script and language switchers have to put a reader back where they found
 * them. Matched whole, `/nalog/registracija?pismo=cir` is not
 * `/nalog/registracija`, so the Cyrillic sign-up page was wrapped in the
 * site shell as well as its own, and answered with two main landmarks.
 */
function withoutQuery(path: string): string {
  return path.split('?')[0] ?? '/';
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  setRequestLocale(locale);

  const { path } = await requestContext();
  const bare = withoutQuery(path);
  if (FOCUSED.some((pattern) => pattern.test(bare))) return <>{children}</>;

  if (APP.some((pattern) => pattern.test(bare))) {
    const t = await getTranslations('account');
    const auth = await getTranslations('auth');
    const footer = await getTranslations('footer');
    const viewer = await currentViewer();
    const items = accountItems({
      overview: t('overview'),
      trainings: t('trainingsGroup'),
      trainingsShort: t('trainingsShort'),
      payments: t('payments'),
      paymentsShort: t('paymentsShort'),
      documents: t('documentsGroup'),
      documentsShort: t('documentsShort'),
      account: t('accountGroup'),
      accountShort: t('accountShort'),
      inquiries: t('inquiries'),
      security: t('security'),
      data: t('data'),
      subscription: t('subscription'),
    });

    return (
      <AppShell
        items={items}
        current={currentItem(items, bare)}
        page={currentPage(items, bare)}
        locale={locale}
        site={site}
        email={viewer?.email ?? null}
        name={viewer?.name ?? null}
        labels={{
          menu: t('appMenu'),
          signedInAs: t('signedInAs'),
          backToSite: t('backToSite'),
          account: t('accountSheet'),
          signOut: auth('signOut'),
          close: t('close'),
          sites: footer('sitesHeading'),
          mainSiteName: footer('mainSiteName'),
        }}
      >
        {children}
      </AppShell>
    );
  }

  return <SiteShell>{children}</SiteShell>;
}
