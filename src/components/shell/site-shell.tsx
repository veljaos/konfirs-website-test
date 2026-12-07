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
        script={script}
        path={path}
        nav={nav}
        primary={primary}
        showScriptSwitcher={SCRIPT_AWARE_LOCALES.includes(locale)}
        blurbOf={(key) => t(`siteBlurb.${key}`)}
        labels={{
          switcherLabel: t('nav.switcherLabel'),
          switcherHint: t('nav.switcherHint'),
          youAreHere: t('nav.youAreHere'),
          search: t('nav.openSearch'),
          account: t('nav.account'),
          menu: t('common.menu'),
          closeMenu: t('common.closeMenu'),
          scriptLabel: t('script.label'),
          scriptLatin: t('script.latin'),
          scriptCyrillic: t('script.cyrillic'),
          localeLabel: t('locale.label'),
        }}
      />

      <main id="content">{children}</main>

      <Footer
        site={config}
        locale={locale}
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
          contactHeading: t('footer.contactHeading'),
          contactNote: t('footer.contactNote'),
          sitesHeading: t('footer.sitesHeading'),
          legalHeading: t('footer.legalHeading'),
          privacy: t('legal.privacy'),
          terms: t('legal.terms'),
          cookies: t('legal.cookies'),
          rights: t('footer.rights'),
        }}
      />

      <Analytics path={path} />
    </>
  );
}
