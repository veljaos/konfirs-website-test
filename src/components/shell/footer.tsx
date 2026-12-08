import { ALL_SITES, siteOrigin, type SiteConfig } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { NavLink } from './mobile-nav';

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface FooterLabels {
  contactHeading: string;
  contactNote: string;
  sitesHeading: string;
  legalHeading: string;
  privacy: string;
  terms: string;
  cookies: string;
  rights: string;
}

/**
 * The footer carries the company, the e-mail address and the way out. There
 * is no telephone number anywhere, by decision, and the note says why in one
 * sentence rather than leaving a reader to wonder.
 */
export function Footer({
  site,
  locale,
  columns,
  contact,
  labels,
}: {
  site: SiteConfig;
  locale: Locale;
  columns: FooterColumn[];
  contact: {
    email: string;
    companyName?: string | null;
    address?: string | null;
    pib?: string | null;
    mb?: string | null;
    note?: string | null;
  };
  labels: FooterLabels;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-border bg-surface-sunken">
      <div className="container-site grid gap-12 py-12 md:grid-cols-4">
        {columns.slice(0, 2).map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-body">
              {column.heading}
            </h2>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <a href={link.href} className="text-sm hover:text-accent">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-body">
            {labels.contactHeading}
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <a href={`mailto:${contact.email}`} className="hover:text-accent">
                {contact.email}
              </a>
            </li>
            {contact.companyName ? <li className="text-ink-body">{contact.companyName}</li> : null}
            {contact.address ? <li className="text-ink-body">{contact.address}</li> : null}
            {contact.pib ? <li className="text-ink-body">PIB {contact.pib}</li> : null}
            {contact.mb ? <li className="text-ink-body">MB {contact.mb}</li> : null}
          </ul>
          <p className="mt-3 text-sm text-ink-body">{contact.note ?? labels.contactNote}</p>
        </div>

        <nav aria-label={labels.sitesHeading}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-body">
            {labels.sitesHeading}
          </h2>
          <ul className="flex flex-col gap-2">
            {ALL_SITES.map((entry) => (
              <li key={entry.key}>
                <a
                  href={siteOrigin(entry.key)}
                  className="text-sm hover:text-accent"
                  aria-current={entry.key === site.key ? 'true' : undefined}
                >
                  {entry.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="container-site flex flex-col gap-3 py-6 text-sm text-ink-body md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {contact.companyName ?? 'Konfirs d.o.o. Beograd'}. {labels.rights}
          </p>
          <nav aria-label={labels.legalHeading}>
            <ul className="flex flex-wrap gap-4">
              {[
                { href: '/pravno/privatnost', label: labels.privacy },
                { href: '/pravno/uslovi', label: labels.terms },
                { href: '/pravno/kolacici', label: labels.cookies },
              ].map((entry) => (
                <li key={entry.href}>
                  <a href={legalHref(entry.href, locale, site.key)} className="hover:text-accent">
                    {entry.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

/**
 * The legal pages are written once and live on the main host; the other hosts
 * link to them there. One policy, one address, so a change cannot be made in
 * one place and forgotten in four.
 */
function legalHref(path: string, locale: Locale, site: string): string {
  const withLocale = localePath(path, locale);
  return site === 'www' ? withLocale : `${siteOrigin('www')}${withLocale}`;
}
