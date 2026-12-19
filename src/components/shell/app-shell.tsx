import Link from 'next/link';
import { BookOpen, CreditCard, FileText, LayoutDashboard, UserRound } from 'lucide-react';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { Wordmark } from '@/components/shell/wordmark';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { type AppShellItem } from '@/lib/account/nav';
import { signOut } from '@/lib/auth/actions';
import { ToastHost } from '@/components/ui/toast';
import { AccountSheet } from './account-sheet';
import { SiteSwitcher } from './site-switcher';
import type { SiteKey } from '@/lib/site';

export {
  accountItems,
  currentItem,
  currentPage,
  type AppShellItem,
  type AppShellLabels,
} from '@/lib/account/nav';

/**
 * The signed-in part of the site, as an application rather than a page.
 *
 * Once somebody is signed in they are not reading a brochure: they are
 * working, and the marketing header, the announcement bar and the five
 * columns of footer links are in the way. So the account and the Akademija's
 * signed-in screens get a shell of their own: a sidebar on a desktop, a top
 * bar and a bottom bar on a phone.
 *
 * On a phone there used to be no top bar at all. That meant no way to sign
 * out, no sight of which account you were in, and no way back to the site:
 * three things a person looks for in the top corner of every application
 * they use. And the bottom bar carried seven items in a width that fits
 * five, so every word was cut.
 *
 * The brand is "KONFIRS" whichever host serves the page, because the
 * account is one account. The Akademija's own name belongs on the
 * Akademija's own pages, not above somebody's list of invoices.
 */

const ICONS = {
  overview: LayoutDashboard,
  trainings: BookOpen,
  payments: CreditCard,
  documents: FileText,
  account: UserRound,
} as const;

/** The phone's bar, and the room the content leaves for it. */
const BAR = 'calc(3.5rem + env(safe-area-inset-bottom))';

export function AppShell({
  children,
  items,
  current,
  page,
  locale,
  site,
  email,
  name,
  labels,
}: {
  children: React.ReactNode;
  items: AppShellItem[];
  /** Which group the current path is in, for the bar. */
  current: string | null;
  /** Which exact page, for the sidebar. */
  page?: string | null;
  locale: Locale;
  /** The host serving this page, for the switcher. */
  site: SiteKey;
  email: string | null;
  name?: string | null;
  labels: {
    menu: string;
    signedInAs: string;
    backToSite: string;
    account: string;
    signOut: string;
    close: string;
    sites: string;
    mainSiteName: string;
  };
}) {
  return (
    <div className="bg-surface-sunken min-h-dvh md:flex">
      <aside
        className="border-border bg-surface hidden w-60 shrink-0 flex-col border-e md:sticky md:top-0 md:flex md:h-dvh"
        aria-label={labels.menu}
      >
        <div className="border-border flex items-center justify-between gap-2 border-b px-5 py-5">
          <Link href={localePath('/', locale)} className="inline-block">
            {/* Always Konfirs: one account, whichever host is serving. */}
            <Wordmark site="www" className="h-6 w-auto" />
            <span className="sr-only">{labels.backToSite}</span>
          </Link>
          {/* The five hosts, here as well as in the marketing header: the
              account is one account across all of them, and somebody
              working in it must not have to leave it to cross over. */}
          <SiteSwitcher current={site} label={labels.sites} mainSiteName={labels.mainSiteName} />
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => (
              <li key={item.key}>
                <SidebarLink item={item} page={page ?? current} locale={locale} />
                {item.children?.length ? (
                  <ul className="mt-0.5 flex flex-col gap-0.5 ps-9">
                    {item.children.map((child) => (
                      <li key={child.key}>
                        <Link
                          href={localePath(child.href, locale)}
                          aria-current={page === child.key ? 'page' : undefined}
                          className={cn(
                            'flex min-h-9 items-center rounded-[var(--radius-sm)] px-3 text-sm transition-colors',
                            page === child.key
                              ? 'bg-accent-soft text-accent-text font-medium'
                              : 'text-ink-body hover:bg-surface-sunken hover:text-ink',
                          )}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        {/* Pinned to the bottom of a full-height sidebar, where the account
            block of every application lives. It used to end mid-page. */}
        <div className="border-border mt-auto border-t p-5">
          {email ? (
            <p className="text-ink-muted truncate text-xs">
              <span className="block">{labels.signedInAs}</span>
              <span className="text-ink-body">{email}</span>
            </p>
          ) : null}
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* The phone's top bar: where to go back, and who you are signed in
            as. Sticky rather than fixed, so it gives the first screen its
            whole height back as soon as somebody scrolls. */}
        <header className="border-border bg-surface sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 md:hidden">
          <Link href={localePath('/', locale)} className="inline-flex items-center">
            <Wordmark site="www" className="h-5 w-auto" />
            <span className="sr-only">{labels.backToSite}</span>
          </Link>
          <div className="flex items-center gap-1">
            <SiteSwitcher current={site} label={labels.sites} mainSiteName={labels.mainSiteName} />
            <AccountSheet
              email={email}
              name={name ?? null}
              accountHref={localePath('/nalog/podaci', locale)}
              signOut={signOut}
              labels={{
                account: labels.account,
                signedInAs: labels.signedInAs,
                signOut: labels.signOut,
                close: labels.close,
              }}
            />
          </div>
        </header>

        <main
          id="content"
          className="flex-1 md:pb-0"
          style={{ paddingBottom: `calc(${BAR} + 0.5rem)` }}
        >
          {children}
        </main>
      </div>

      {/* The phone's bar. Fixed, because the one thing it must never do is
          scroll away while somebody is halfway down a long page. Five items,
          one word each: at 390 px that is 78 px a tab, which fits. */}
      <nav
        aria-label={labels.menu}
        className="border-border bg-surface fixed inset-x-0 bottom-0 z-40 border-t md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="flex">
          {items.map((item) => (
            <li key={item.key} className="min-w-0 flex-1">
              <BarLink item={item} current={current} locale={locale} />
            </li>
          ))}
        </ul>
      </nav>

      {/* The signed-in area has its own shell, so it needs its own toast
          host: removing a passkey happens here, and the line that says it
          happened, with the ten seconds to take it back, had nowhere to
          appear. */}
      <ToastHost dismissLabel={labels.close} />
    </div>
  );
}

function SidebarLink({
  item,
  page,
  locale,
}: {
  item: AppShellItem;
  page: string | null;
  locale: Locale;
}) {
  const Icon = ICONS[item.icon];
  const here = item.key === page;
  return (
    <Link
      href={localePath(item.href, locale)}
      aria-current={here ? 'page' : undefined}
      className={cn(
        'flex min-h-10 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm transition-colors',
        here
          ? 'bg-accent-soft text-accent-text font-medium'
          : 'text-ink-body hover:bg-surface-sunken hover:text-ink',
      )}
    >
      <Icon aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function BarLink({
  item,
  current,
  locale,
}: {
  item: AppShellItem;
  current: string | null;
  locale: Locale;
}) {
  const Icon = ICONS[item.icon];
  const here = item.key === current;
  return (
    <Link
      href={localePath(item.href, locale)}
      aria-current={here ? 'page' : undefined}
      className={cn(
        'flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px]',
        here ? 'text-accent-text font-medium' : 'text-ink-muted',
      )}
    >
      <Icon aria-hidden strokeWidth={1.5} className="size-5" />
      <span className="w-full text-center">{item.short}</span>
    </Link>
  );
}
