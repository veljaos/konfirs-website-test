import { Button } from '@/components/ui/button';
import { LanguageMenu } from './language-menu';
import { MobileNav, type NavLink } from './mobile-nav';
import { Wordmark } from './wordmark';
import type { LanguageOption } from '@/lib/i18n/available';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { SiteConfig } from '@/lib/site';

export interface HeaderLabels {
  menu: string;
  closeMenu: string;
  signIn: string;
  language: string;
}

/**
 * Logo, a short row of links, a quiet sign-in, the language and one pill.
 * Nothing else: the other hosts are reached from the footer.
 *
 * The language is one control here rather than two links in the footer. A
 * reader who cannot read the page has to find it without reading the page,
 * and the bottom of a long article is not where they look. It lists the
 * languages this page exists in and nothing else.
 *
 * The header does not stick. It sits on the gradient band with no border,
 * which is what the layouts show, and a page whose navigation also stands at
 * the bottom does not need a bar following the reader down.
 */
export function Header({
  site,
  locale,
  nav,
  primary,
  signIn,
  languages,
  labels,
}: {
  site: SiteConfig;
  locale: Locale;
  nav: NavLink[];
  primary?: { label: string; href: string } | null;
  signIn?: { label: string; href: string } | null;
  languages: LanguageOption[];
  labels: HeaderLabels;
}) {
  return (
    <header className="no-print relative z-30">
      <div className="container-site flex min-h-[var(--header-height)] flex-wrap items-center gap-x-6 gap-y-3 py-5">
        <a
          href={localePath('/', locale)}
          className="flex shrink-0 items-center"
          aria-label={site.name}
        >
          <Wordmark site={site.key} height={site.key === 'www' ? 24 : 22} />
        </a>

        <nav className="hidden flex-1 lg:block" aria-label={site.name}>
          <ul className="m-0 flex list-none items-center gap-8 p-0 ps-4">
            {nav.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <a
                  href={link.href}
                  className="text-ink hover:text-accent-text text-body whitespace-nowrap no-underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <LanguageMenu options={languages} label={labels.language} />

          {signIn ? (
            <a
              href={signIn.href}
              className="text-ink hover:text-accent-text tap hidden items-center px-2 text-sm no-underline lg:inline-flex"
            >
              {signIn.label}
            </a>
          ) : null}

          {primary ? (
            <Button
              asChild
              size="sm"
              className="rounded-pill hidden whitespace-nowrap lg:inline-flex"
            >
              <a href={primary.href}>{primary.label}</a>
            </Button>
          ) : null}

          <MobileNav
            links={nav}
            labels={{ menu: labels.menu, close: labels.closeMenu }}
            primary={primary}
            signIn={signIn}
          />
        </div>
      </div>
    </header>
  );
}
