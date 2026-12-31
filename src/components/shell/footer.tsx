import { currentYear } from '@/lib/time/day';
import { ALL_SITES, siteOrigin, type SiteConfig } from '@/lib/site';
import { Wordmark } from './wordmark';

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

/**
 * One line of a footer column.
 *
 * `href` is null when the page it named is not there: unpublished, a draft,
 * or on another host. The word stays and the link goes, because a reader
 * who clicks into a 404 learns that the site is broken, while a word with
 * no link under it says nothing at all.
 */
export interface FooterLink {
  label: string;
  href: string | null;
}

export interface FooterLabels {
  sitesHeading: string;
  mainSiteName: string;
  /** "O nama", on konfirs.com, linked from every host. */
  about: string;
  legalHeading: string;
  /** One line on English pages: these texts are in Serbian. */
  legalInSerbian: string | null;
  privacy: string;
  terms: string;
  cookies: string;
  rights: string;
  whatsapp: string;
  pib: string;
  mb: string;
}

/**
 * The footer is the one dark band on a light page and the end of a dark one:
 * the mark, the company, the e-mail address, the way to the rest of the
 * group, and the small print.
 *
 * There is no telephone number anywhere, by decision. A WhatsApp link shows
 * when one is typed in the admin, as a sentence and never as a number. The language and the
 * script used to be chosen here, in two controls; they are now one menu in
 * the header, where a reader who cannot read the page will look for it.
 */
export function Footer({
  site,
  columns,
  about,
  legal,
  contact,
  labels,
}: {
  site: SiteConfig;
  columns: FooterColumn[];
  /** Where "O nama" goes, or null while that page is not published. */
  about: string | null;
  /** The three legal pages, each with its address or null. */
  legal: { label: string; href: string | null }[];
  contact: {
    email: string;
    companyName?: string | null;
    address?: string | null;
    pib?: string | null;
    mb?: string | null;
    note?: string | null;
    whatsapp?: string | null;
    networks?: { name: string; url: string }[];
  };
  labels: FooterLabels;
}) {
  const year = currentYear();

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
              {contact.pib ? `${labels.pib} ${contact.pib}` : null}
              {contact.pib && contact.mb ? ' · ' : null}
              {contact.mb ? `${labels.mb} ${contact.mb}` : null}
            </p>
          ) : null}
          {contact.note ? <p className="text-caption text-ink-muted m-0">{contact.note}</p> : null}
          {contact.whatsapp ? (
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-caption text-ink-body hover:text-accent-text"
            >
              {labels.whatsapp}
            </a>
          ) : null}
          {contact.networks?.length ? (
            <ul className="text-caption m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
              {contact.networks.map((one) => (
                <li key={one.url}>
                  <a
                    href={one.url}
                    target="_blank"
                    rel="noopener me"
                    className="text-ink-body hover:text-accent-text"
                  >
                    {one.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {columns.slice(0, 2).map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-small text-ink mb-3 font-semibold">{column.heading}</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {column.links.map((link) => (
                <li key={`${link.href ?? ''}-${link.label}`}>
                  {link.href ? (
                    <a
                      href={link.href}
                      className="text-small text-ink-body hover:text-accent-text no-underline"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <span className="text-small text-ink-muted">{link.label}</span>
                  )}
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
              {about ? (
                <a
                  href={about}
                  className="text-small text-ink-body hover:text-accent-text no-underline"
                >
                  {labels.about}
                </a>
              ) : (
                <span className="text-small text-ink-muted">{labels.about}</span>
              )}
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
                {legal.map((entry) => (
                  <li key={entry.label}>
                    {entry.href ? (
                      <a
                        href={entry.href}
                        className="text-ink-muted hover:text-accent-text no-underline"
                      >
                        {entry.label}
                      </a>
                    ) : (
                      <span className="text-ink-muted">{entry.label}</span>
                    )}
                  </li>
                ))}
              </ul>
              {labels.legalInSerbian ? <p className="m-0 mt-2">{labels.legalInSerbian}</p> : null}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
