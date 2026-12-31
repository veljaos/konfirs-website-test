import { getTranslations } from 'next-intl/server';
import { CommandPalette } from '@/components/search/command-palette';
import { ToastHost } from '@/components/ui/toast';
import { Analytics } from './analytics';
import { AnnouncementBar } from './announcement-bar';
import { Footer, type FooterColumn } from './footer';
import { Header } from './header';
import type { NavLink } from './mobile-nav';
import { applyScript } from '@/lib/i18n/script';
import { cameFromSerbian, languageOptions } from '@/lib/i18n/available';
import { networks, siteSettings, whatsApp } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { siteConfig, siteOrigin, SITE_KEYS } from '@/lib/site';
import { liroAppUrl } from '@/lib/liro-app';
import { enquiryPath, resolveDemoCta } from '@/lib/liro';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { absoluteUrl, legalUrl, localePath } from '@/lib/i18n/paths';
import { liveHref } from '@/lib/links/exists';
import { currentViewer } from '@/lib/auth/viewer';
import { publishedTrainingCount } from '@/lib/academy/data';

type SettingsRow = {
  /** Whether the Ctrl+K palette is switched on for this host. */
  commandPalette?: boolean | null;
  nav?: { label: string; href: string; description?: string; covers?: string | null }[] | null;
  footerColumns?: { heading: string; links?: { label: string; href: string }[] | null }[] | null;
  contact?: {
    email?: string;
    companyName?: string | null;
    address?: string | null;
    pib?: string | null;
    mb?: string | null;
    note?: string | null;
  } | null;
  announcement?: {
    enabled?: boolean;
    text?: string | null;
    href?: string | null;
    until?: string | null;
  } | null;
  primaryCta?: { label?: string | null; href?: string | null } | null;
};

/**
 * One shell for every host. What differs between hosts is the row it reads
 * from siteSettings and the tokens the data-site attribute selects; the
 * markup is the same, which is why a new host costs one entry in lib/site.ts.
 */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const { site, locale, script, path } = await requestContext();
  const config = siteConfig(site);
  const t = await getTranslations();
  const settings = applyScript(
    (await siteSettings(site, locale)) as SettingsRow | null,
    locale,
    script,
  );

  // Which languages this very page exists in. Asked per request, because it
  // is a fact about the page and not about the platform.
  const languages = await languageOptions(site, locale, script, path);

  /*
   * A link written in the admin is written once and read in every language.
   * It has to carry the reader's language with it, or an English reader
   * clicking the navigation lands on the Serbian page. A link to another
   * host is left exactly as it was typed: its language is that host's
   * business, not ours.
   */
  const inThisLanguage = (href: string): string =>
    href.startsWith('/') ? localePath(href, locale) : href;

  /*
   * Round 8: a link is drawn only when there is a page at the other end.
   *
   * The footer pointed at Opšta pravila poslovanja and at the guide for
   * strangers on every page of every host, and both are deliberately
   * unpublished until Veljko writes them. A reader who clicked either one
   * got a 404, which says the site is broken rather than that the page is
   * coming. The entry comes back by itself when the page is published.
   */
  const live = async (href: string): Promise<string | null> =>
    await liveHref(inThisLanguage(href), site, locale);

  const navItems = (
    await Promise.all(
      (settings?.nav ?? []).map(async (item) => ({
        label: item.label,
        href: await live(item.href),
        description: item.description ?? undefined,
        // Which other paths belong to this item, so "Znanje" is marked on a
        // blog post too. Written in the admin, comma separated.
        covers: (item.covers ?? '')
          .split(',')
          .map((path) => path.trim())
          .filter(Boolean),
      })),
    )
  )
    // A navigation item with nowhere to go is not a word in a sentence: it
    // is a tab that does nothing. That one comes out altogether.
    .filter((item) => item.href !== null);

  const nav: NavLink[] = navItems.map((item) => ({
    label: item.label,
    href: item.href as string,
    description: item.description,
    covers: item.covers,
  }));

  // The footer is a menu as well, so the same goes for it: a page that waits
  // is not announced by a grey word, and a column with none left is not there.
  const columns: FooterColumn[] = (
    await Promise.all(
      (settings?.footerColumns ?? []).map(async (column) => ({
        heading: column.heading,
        links: (
          await Promise.all(
            (column.links ?? []).map(async (link) => ({
              label: link.label,
              href: await live(link.href),
            })),
          )
        ).filter((link) => link.href !== null),
      })),
    )
  ).filter((column) => column.links.length > 0);

  const about = await liveHref(
    site === 'www' ? '/o-nama' : absoluteUrl('/o-nama', 'www'),
    site,
    locale,
  );
  // The legal texts are in Serbian, and an English reader is told so.
  const legal = await Promise.all(
    [
      { href: '/pravno/opsta-pravila-poslovanja', label: t('legal.terms') },
      { href: '/pravno/uslovi', label: t('legal.use') },
      { href: '/pravno/reklamacije', label: t('legal.complaints') },
      { href: '/pravno/kolacici', label: t('legal.cookies') },
      { href: '/pravno/obrada-podataka-o-licnosti', label: t('legal.privacy') },
      { href: '/pravno/podaci-o-firmi', label: t('legal.firm') },
    ].map(async (entry) => ({
      label: locale === DEFAULT_LOCALE ? entry.label : `${entry.label} ${t('common.inSerbian')}`,
      href: await liveHref(legalUrl(entry.href, site), site, DEFAULT_LOCALE),
    })),
  );

  /*
   * The header's own button is written in the admin like any other call to
   * action, so it goes through the one resolver too. Without this the Liro
   * header offered "Isprobajte demo" while there was no demo to open.
   */
  // The Akademija's navigation already carries "Obuke". While nothing is
  // published the header's button is the waiting list, which is the only
  // thing to do on that site; the moment there is a training to open, the
  // button goes away, because a filled green "Obuke" beside the "Obuke" in
  // the navigation competed with each page's own primary action.
  const published = site === 'akademija' ? await publishedTrainingCount(site) : 0;

  const primary = resolveDemoCta(
    settings?.primaryCta?.label && settings?.primaryCta?.href
      ? { label: settings.primaryCta.label, href: inThisLanguage(settings.primaryCta.href) }
      : null,
    {
      demo: t('liro.demoCta'),
      enquiry: t('liro.enquiryCta'),
      enquiryHref: enquiryPath(locale),
    },
  );

  /*
   * Konfirs has one account, for Znanje, downloads and your own enquiries.
   * Liro Business Apps has its own, inside the application: the site only
   * points at it, through LIRO_APP_URL, and never pretends to be it.
   */
  // On the Liro site the lockup in the header already says the name in
  // full, so the link beside it is just "Prijava", as the board draws it.
  // Liro Business Apps signs in inside the application, so the header only
  // ever points at it. Everywhere else the header knows who is reading: a
  // person who is already signed in is offered their account, not a second
  // sign-in they do not need.
  const viewer = site === 'liro' ? null : await currentViewer();
  const signIn =
    site === 'liro'
      ? liroAppUrl()
        ? { label: t('nav.signInLiro'), href: liroAppUrl()! }
        : null
      : viewer
        ? {
            label: site === 'akademija' ? t('nav.myTrainings') : t('nav.myAccount'),
            href: localePath(site === 'akademija' ? '/nalog/obuke' : '/nalog', locale),
          }
        : { label: t('nav.signIn'), href: localePath('/nalog/prijava', locale) };

  return (
    <>
      <a href="#content" className="skip-link no-print">
        {t('common.skipToContent')}
      </a>

      {settings?.announcement?.enabled ? (
        <AnnouncementBar
          text={settings.announcement.text}
          href={settings.announcement.href}
          label={t('common.announcement')}
        />
      ) : null}

      <Header
        site={config}
        locale={locale}
        nav={nav}
        primary={site === 'akademija' && published > 0 ? null : primary}
        signIn={signIn}
        account={
          viewer
            ? {
                name: viewer.name || null,
                email: viewer.email,
                href: site === 'akademija' ? '/nalog/obuke' : '/nalog',
              }
            : null
        }
        languages={languages}
        palette={
          settings?.commandPalette === true ? (
            <CommandPalette
              locale={locale}
              kindLabels={Object.fromEntries(
                SEARCH_KINDS.map((kind) => [kind, t(`search.kinds.${kind}`)]),
              )}
              originOf={Object.fromEntries(SITE_KEYS.map((key) => [key, siteOrigin(key)]))}
              labels={{
                open: t('search.paletteOpen'),
                title: t('search.paletteTitle'),
                placeholder: t('search.palettePlaceholder'),
                hint: t('search.paletteHint'),
                empty: t('search.paletteEmpty'),
                commandSalary: t('search.commandSalary'),
                commandGlossary: t('search.commandGlossary'),
                commandCertificate: t('search.commandCertificate'),
                commandTrainings: t('search.commandTrainings'),
                close: t('common.close'),
              }}
            />
          ) : null
        }
        current={path}
        labels={{
          menu: t('common.menu'),
          closeMenu: t('common.closeMenu'),
          signIn: t('nav.signIn'),
          language: t('locale.label'),
          sites: t('footer.sitesHeading'),
          mainSiteName: t('footer.mainSiteName'),
          account: t('nav.myAccount'),
        }}
      />

      <main id="content">
        {cameFromSerbian(path, locale) ? (
          <p
            role="status"
            className="border-border bg-surface-sunken text-ink-body border-b px-4 py-3 text-center text-sm"
          >
            {t('common.nearestEnglish')}
          </p>
        ) : null}
        {children}
      </main>

      <Footer
        site={config}
        columns={columns}
        about={about}
        legal={legal}
        contact={{
          email: settings?.contact?.email ?? 'office@konfirs.com',
          companyName: settings?.contact?.companyName ?? t('footer.company'),
          address: settings?.contact?.address ?? null,
          pib: settings?.contact?.pib ?? null,
          mb: settings?.contact?.mb ?? null,
          note: settings?.contact?.note ?? null,
          whatsapp: await whatsApp(),
          networks: await networks(),
        }}
        labels={{
          sitesHeading: t('footer.sitesHeading'),
          about: t('footer.about'),
          mainSiteName: t('footer.mainSiteName'),
          legalHeading: t('footer.legalHeading'),
          legalInSerbian: locale === 'en' ? t('legal.inSerbian') : null,
          privacy: t('legal.privacy'),
          terms: t('legal.terms'),
          cookies: t('legal.cookies'),
          rights: t('footer.rights'),
          whatsapp: t('common.whatsapp'),
          pib: t('common.pib'),
          mb: t('common.mb'),
        }}
      />

      <ToastHost dismissLabel={t('common.dismiss')} />

      <Analytics path={path} />
    </>
  );
}

/**
 * The kinds the palette has a word for. The search's own list is longer;
 * these are the ones a reader actually sees in a suggestion.
 */
const SEARCH_KINDS = [
  'tekst',
  'pojam',
  'kalkulator',
  'dokument',
  'sifarnik',
  'obuka',
  'delatnost',
  'strana',
  'odgovor',
] as const;
