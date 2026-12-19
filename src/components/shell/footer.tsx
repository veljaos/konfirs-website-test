import { ALL_SITES, siteOrigin, type SiteConfig } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import { legalUrl } from '@/lib/i18n/paths';
import { Wordmark } from './wordmark';
import type { NavLink } from './mobile-nav';

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface FooterLabels {
  sitesHeading: string;
  mainSiteName: string;
  /** "O nama", on konfirs.com, linked from every host. */
  about: string;
  legalHeading: string;
  privacy: string;
  terms: string;
  cookies: string;
  rights: string;
}

/**
 * The footer is the one dark band on a light page and the end of a dark one:
 * the mark, the company, the e-mail address, the way to the rest of the
 * group, and the small print.
 *
 * There is no telephone number anywhere, by decision. The language and the
 * script used to be chosen here, in two controls; they are now one menu in
 * the header, where a reader who cannot read the page will look for it.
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
    <footer className="band-dark no-print relative">
      <div className="container-site grid gap-10 py-16 md:grid-cols-[1.2fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-4">
          <Wordmark site={site.key} height={22} onDark />
          <address className="text-small text-ink-body not-italic">
            {contact.companyName ? <div>{contact.companyName}</div> : null}
            {contact.address ? <div>{contact.address}</div> : null}
            <div className="mt-2">
              <a href={`mailto:${contact.email}`} className="text-ink-body hover:text-accent-text">
                {contact.email}
              </a>
            </div>
          </address>
          {contact.pib || contact.mb ? (
            <p className="text-caption text-ink-muted m-0">
              {contact.pib ? `PIB ${contact.pib}` : null}
              {contact.pib && contact.mb ? ' · ' : null}
              {contact.mb ? `MB ${contact.mb}` : null}
            </p>
          ) : null}
          {contact.note ? <p className="text-caption text-ink-muted m-0">{contact.note}</p> : null}
        </div>

        {columns.slice(0, 2).map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-small text-ink mb-3 font-semibold">{column.heading}</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {column.links.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <a
                    href={link.href}
                    className="text-small text-ink-body hover:text-accent-text no-underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav aria-label={labels.sitesHeading}>
          <h2 className="text-small text-ink mb-3 font-semibold">{labels.sitesHeading}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {ALL_SITES.map((entry) => (
              <li key={entry.key}>
                <a
                  href={siteOrigin(entry.key)}
                  className="text-small text-ink-body hover:text-accent-text no-underline"
                  aria-current={entry.key === site.key ? 'true' : undefined}
                >
                  {/* Full names, even under a heading that says Konfirs:
                      a product name is never shortened. The main host is the
                      exception, because there it names the service. */}
                  {entry.key === 'www' ? labels.mainSiteName : entry.name}
                </a>
              </li>
            ))}
            {/* Who the group is, under the list of what it runs. It lives
                on konfirs.com and is linked from every host, because the
                people behind the five sites are the same three people. */}
            <li>
              <a
                href={legalUrl('/o-nama', site.key, locale)}
                className="text-small text-ink-body hover:text-accent-text no-underline"
              >
                {labels.about}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-border border-t">
        <div className="container-site text-caption text-ink-muted flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <p className="m-0">
            © {year} {contact.companyName ?? 'Konfirs d.o.o. Beograd'}. {labels.rights}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <nav aria-label={labels.legalHeading}>
              <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
                {[
                  { href: '/pravno/opsta-pravila-poslovanja', label: labels.terms },
                  { href: '/pravno/kolacici', label: labels.cookies },
                  { href: '/pravno/obrada-podataka-o-licnosti', label: labels.privacy },
                ].map((entry) => (
                  <li key={entry.href}>
                    <a
                      href={legalUrl(entry.href, site.key, locale)}
                      className="text-ink-muted hover:text-accent-text no-underline"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
