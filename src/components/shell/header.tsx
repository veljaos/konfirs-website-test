import { Button } from '@/components/ui/button';
import { AccountButton } from './account-button';
import { SiteSwitcher } from './site-switcher';
import { LanguageMenu } from './language-menu';
import { MobileNav, type NavLink } from './mobile-nav';
import { Wordmark } from './wordmark';
import type { LanguageOption } from '@/lib/i18n/available';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { SiteConfig } from '@/lib/site';

/**
 * The one button in the header. It comes out of the admin, so it can be a
 * link to the Liro demo, which opens in a new tab and is counted: see
 * `src/lib/liro.ts`.
 */
export interface HeaderAction {
  label: string;
  href: string;
  external?: boolean;
  event?: string;
}

export interface HeaderLabels {
  menu: string;
  closeMenu: string;
  signIn: string;
  language: string;
  /** "Konfirs grupa": the name of the control that moves between hosts. */
  sites: string;
  /** What the main host is called in a list of products. */
  mainSiteName: string;
  /** "Moj nalog", for the circle with the initials. */
  account: string;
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
  account,
  languages,
  palette,
  labels,
  current,
}: {
  site: SiteConfig;
  locale: Locale;
  nav: NavLink[];
  primary?: HeaderAction | null;
  signIn?: { label: string; href: string } | null;
  /** Who is reading, when the host knows: the same circle on every host. */
  account?: { name: string | null; email: string; href: string } | null;
  languages: LanguageOption[];
  /** The command palette, rendered by the shell when it is switched on. */
  palette?: React.ReactNode;
  labels: HeaderLabels;
  /** The path being read, so the section it belongs to can be marked. */
  current?: string;
}) {
  return (
    <header className="no-print relative z-30">
      {/*
       * One row, on every host, at every width. The Intelligence header has
       * five links, a language control, a sign-in and a pill, and with the
       * language spelled out it ran onto a second line at 1440. So the
       * spacing is tighter from `lg` up and the language shows its code
       * there.
       *
       * It used to be allowed to wrap below `lg`, where only the mark, the
       * language and the menu button are left; on the Akademija at 390 px
       * even those three wrapped, because the mark carries "| Akademija"
       * beside it. Nothing wraps now: the mark shrinks instead, which is
       * the one of the three that can lose a few pixels without losing
       * anything.
       */}
      <div className="container-site flex min-h-14 flex-nowrap items-center gap-x-3 py-3 sm:gap-x-4 md:min-h-[var(--header-height)] md:py-5 xl:gap-x-6">
        <a
          href={localePath('/', locale)}
          className="flex min-w-0 shrink items-center overflow-hidden"
          aria-label={site.name}
        >
          <Wordmark site={site.key} height={site.key === 'www' ? 24 : 22} />
        </a>

        {/*
         * The navigation, and what sits beside it.
         *
         * Round 8 found the Intelligence header overlapping: its five
         * links, the longest of which is "Finansijski direktor", plus a
         * sign-in link and a two-hundred-pixel button, do not fit beside
         * the mark in a 1200 px row, and the links ran under the site
         * switcher. Nothing said so, because a flex item with `min-w-0`
         * shrinks its box and lets the content hang out of it.
         *
         * Two changes, and they are about room rather than about
         * Intelligence. The gaps between the links are a little smaller.
         * And the sign-in link and the primary button wait for 1280 px
         * instead of 1024: between those two widths they are in the menu,
         * which stays open until the same width, so nothing becomes
         * unreachable. A measured test holds it now.
         */}
        <nav className="hidden min-w-0 flex-1 lg:block" aria-label={site.name}>
          <ul className="m-0 flex list-none items-center gap-4 p-0 xl:gap-5">
            {nav.map((link) => {
              const here =
                inSection(current, link.href) ||
                (link.covers ?? []).some((path) => inSection(current, path));
              return (
                <li key={`${link.href}-${link.label}`}>
                  <a
                    href={link.href}
                    aria-current={here ? 'page' : undefined}
                    className="text-ink hover:text-accent-text text-body decoration-accent whitespace-nowrap no-underline aria-[current]:font-medium aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1 xl:gap-2">
          {/* The five hosts, in the same place on all of them. */}
          <SiteSwitcher
            current={site.key}
            label={labels.sites}
            mainSiteName={labels.mainSiteName}
          />

          {/* The palette, when Veljko has switched it on. The magnifier is
              its only trace: off, the header does not pretend the box is
              there. */}
          {palette}

          <LanguageMenu options={languages} label={labels.language} />

          {account ? (
            <AccountButton
              name={account.name}
              email={account.email}
              href={account.href}
              locale={locale}
              label={labels.account}
            />
          ) : signIn ? (
            <a
              href={signIn.href}
              className="text-ink hover:text-accent-text tap hidden items-center px-2 text-sm no-underline xl:inline-flex"
            >
              {signIn.label}
            </a>
          ) : null}

          {primary ? (
            <Button
              asChild
              size="sm"
              className="rounded-pill hidden whitespace-nowrap xl:inline-flex"
            >
              <a
                href={primary.href}
                {...(primary.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(primary.event ? { 'data-umami-event': primary.event } : {})}
              >
                {primary.label}
              </a>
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

/**
 * Is this navigation link the section the reader is in?
 *
 * By prefix, so "Znanje" is marked on a blog post as well as on the blog
 * itself, and the home link is marked only on the home page. The locale
 * prefix is cut off both sides first, because a link written in the admin
 * carries the reader's language and the path does not have to.
 */
export function inSection(path: string | undefined, href: string): boolean {
  if (!path || !href.startsWith('/')) return false;
  const strip = (value: string) => {
    // The path comes with its query: a script, a filter, a campaign.
    const without = value.replace(/[?#].*$/, '').replace(/^\/(en|sr-Cyrl|sr)(?=\/|$)/, '');
    const trimmed = without.replace(/\/+$/, '');
    return trimmed || '/';
  };
  const here = strip(path);
  const there = strip(href);
  if (there === '/') return here === '/';
  return here === there || here.startsWith(`${there}/`);
}
