import { Search, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HostSwitcher } from './host-switcher';
import { LocaleSwitcher } from './locale-switcher';
import { MobileNav, type NavLink } from './mobile-nav';
import { ScriptSwitcher } from './script-switcher';
import { Wordmark } from './wordmark';
import type { Locale, Script } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { SiteConfig, SiteKey } from '@/lib/site';

export interface HeaderLabels {
  switcherLabel: string;
  switcherHint: string;
  search: string;
  account: string;
  menu: string;
  closeMenu: string;
  scriptLabel: string;
  scriptLatin: string;
  scriptCyrillic: string;
  localeLabel: string;
  youAreHere: string;
}

/**
 * The header is the same on every host, parameterised by lib/site.ts and by
 * the host's row in siteSettings. Navigation is text, never a mega menu.
 */
export function Header({
  site,
  locale,
  script,
  path,
  nav,
  primary,
  labels,
  showScriptSwitcher,
  blurbOf,
}: {
  site: SiteConfig;
  locale: Locale;
  script: Script;
  path: string;
  nav: NavLink[];
  primary?: { label: string; href: string } | null;
  labels: HeaderLabels;
  showScriptSwitcher: boolean;
  /** One sentence per host, from the catalogue. */
  blurbOf: (site: SiteKey) => string;
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur-[2px]">
      <div className="container-site flex h-[var(--header-height)] items-center gap-4">
        <a
          href={localePath('/', locale)}
          className="flex shrink-0 items-center"
          aria-label={site.name}
        >
          <Wordmark site={site.key} name={site.name} />
        </a>

        <nav className="hidden flex-1 min-[1400px]:block" aria-label={site.name}>
          <ul className="flex items-center gap-1">
            {nav.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <a
                  href={link.href}
                  className="rounded-[var(--radius-sm)] px-3 py-2 text-sm whitespace-nowrap hover:bg-bg-sunken"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1">
          {showScriptSwitcher ? (
            <div className="hidden sm:block">
              <ScriptSwitcher
                current={script}
                path={path}
                labels={{
                  label: labels.scriptLabel,
                  latin: labels.scriptLatin,
                  cyrillic: labels.scriptCyrillic,
                }}
              />
            </div>
          ) : null}

          <div className="hidden sm:block">
            <LocaleSwitcher current={locale} path={path} label={labels.localeLabel} />
          </div>

          <a
            href={localePath('/pretraga', locale)}
            className="tap hidden items-center justify-center rounded-[var(--radius-sm)] text-muted hover:text-fg sm:flex"
          >
            <Search className="size-5" aria-hidden />
            <span className="sr-only">{labels.search}</span>
          </a>

          <a
            href={localePath('/nalog', locale)}
            className="tap hidden items-center justify-center rounded-[var(--radius-sm)] text-muted hover:text-fg sm:flex"
          >
            <User className="size-5" aria-hidden />
            <span className="sr-only">{labels.account}</span>
          </a>

          <div className="hidden lg:block">
            <HostSwitcher
              current={site.key}
              label={labels.switcherLabel}
              hint={labels.switcherHint}
              youAreHere={labels.youAreHere}
              blurbOf={blurbOf}
            />
          </div>

          {primary ? (
            <Button asChild size="sm" className="hidden whitespace-nowrap lg:inline-flex">
              <a href={primary.href}>{primary.label}</a>
            </Button>
          ) : null}

          <MobileNav
            links={nav}
            labels={{ menu: labels.menu, close: labels.closeMenu }}
            primary={primary}
          />
        </div>
      </div>
    </header>
  );
}
