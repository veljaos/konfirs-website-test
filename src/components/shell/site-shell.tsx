import { getTranslations } from 'next-intl/server';
import { Analytics } from './analytics';
import { AnnouncementBar } from './announcement-bar';
import { Footer, type FooterColumn } from './footer';
import { Header } from './header';
import type { NavLink } from './mobile-nav';
import { applyScript } from '@/lib/i18n/script';
import { SCRIPT_AWARE_LOCALES } from '@/lib/i18n/locales';
import { siteSettings } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { siteConfig } from '@/lib/site';
import { liroAppUrl } from '@/lib/liro-app';
import { localePath } from '@/lib/i18n/paths';

type SettingsRow = {
  nav?: { label: string; href: string; description?: string }[] | null;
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

  const nav: NavLink[] = (settings?.nav ?? []).map((item) => ({
    label: item.label,
    href: item.href,
    description: item.description ?? undefined,
  }));

  const columns: FooterColumn[] = (settings?.footerColumns ?? []).map((column) => ({
    heading: column.heading,
    links: (column.links ?? []).map((link) => ({ label: link.label, href: link.href })),
  }));

  const primary =
    settings?.primaryCta?.label && settings?.primaryCta?.href
      ? { label: settings.primaryCta.label, href: settings.primaryCta.href }
      : null;

  /*
   * Konfirs has one account, for Znanje, downloads and your own enquiries.
   * Liro Business Apps has its own, inside the application: the site only
   * points at it, through LIRO_APP_URL, and never pretends to be it.
   */
  // On the Liro site the lockup in the header already says the name in
  // full, so the link beside it is just "Prijava", as the board draws it.
  const signIn =
    site === 'liro'
      ? liroAppUrl()
        ? { label: t('nav.signInLiro'), href: liroAppUrl()! }
        : null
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
        primary={primary}
        signIn={signIn}
        labels={{
          menu: t('common.menu'),
          closeMenu: t('common.closeMenu'),
          signIn: t('nav.signIn'),
        }}
      />

      <main id="content">{children}</main>

      <Footer
        site={config}
        locale={locale}
        script={script}
        path={path}
        showScriptSwitcher={SCRIPT_AWARE_LOCALES.includes(locale)}
        columns={columns}
        contact={{
          email: settings?.contact?.email ?? 'office@konfirs.com',
          companyName: settings?.contact?.companyName ?? t('footer.company'),
          address: settings?.contact?.address ?? null,
          pib: settings?.contact?.pib ?? null,
          mb: settings?.contact?.mb ?? null,
          note: settings?.contact?.note ?? null,
        }}
        labels={{
          sitesHeading: t('footer.sitesHeading'),
          legalHeading: t('footer.legalHeading'),
          privacy: t('legal.privacy'),
          terms: t('legal.terms'),
          cookies: t('legal.cookies'),
          rights: t('footer.rights'),
          scriptLabel: t('script.label'),
          scriptLatin: t('script.latin'),
          scriptCyrillic: t('script.cyrillic'),
          localeLabel: t('locale.label'),
        }}
      />

      <Analytics path={path} />
    </>
  );
}
