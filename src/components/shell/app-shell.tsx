import Link from 'next/link';
import {
  BookOpen,
  CreditCard,
  FileDown,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { Wordmark } from '@/components/shell/wordmark';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { SiteKey } from '@/lib/site';
import { type AppShellItem } from '@/lib/account/nav';

export { accountItems, currentItem, type AppShellItem } from '@/lib/account/nav';

/**
 * The signed-in part of the site, as an application rather than a page.
 *
 * Once somebody is signed in they are not reading a brochure: they are
 * working, and the marketing header, the announcement bar and the five
 * columns of footer links are in the way. So the account and the Akademija's
 * signed-in screens get a shell of their own: a narrow sidebar on a desktop
 * and a bottom bar on a phone, both holding the same seven places.
 *
 * It keeps the Konfirs look rather than inventing one: the same type, the
 * same green, the same surfaces. What changes is the density.
 *
 * The sidebar is plain links and the current one is marked server-side from
 * the path, so there is no client component here at all.
 */

const ICONS = {
  overview: LayoutDashboard,
  trainings: BookOpen,
  documents: FileDown,
  subscription: CreditCard,
  inquiries: Mail,
  security: ShieldCheck,
  data: UserRound,
} as const;

export function AppShell({
  children,
  items,
  current,
  locale,
  site,
  email,
  labels,
}: {
  children: React.ReactNode;
  items: AppShellItem[];
  current: string | null;
  locale: Locale;
  site: SiteKey;
  email: string | null;
  labels: { menu: string; signedInAs: string; backToSite: string };
}) {
  return (
    <div className="bg-surface-sunken min-h-dvh md:flex">
      <aside
        className="border-border bg-surface hidden w-60 shrink-0 flex-col border-e md:sticky md:top-0 md:flex md:h-dvh"
        aria-label={labels.menu}
      >
        <div className="border-border border-b px-5 py-5">
          <Link href={localePath('/', locale)} className="inline-block">
            <Wordmark site={site} className="h-6 w-auto" />
            <span className="sr-only">{labels.backToSite}</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => (
              <li key={item.key}>
                <SidebarLink item={item} current={current} locale={locale} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-border border-t p-5">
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
        <main id="content" className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
      </div>

      {/* The phone's bar. Fixed, because the one thing it must never do is
          scroll away while somebody is halfway down a long page. */}
      <nav
        aria-label={labels.menu}
        className="border-border bg-surface fixed inset-x-0 bottom-0 z-40 border-t md:hidden"
      >
        <ul className="flex">
          {items.map((item) => (
            <li key={item.key} className="min-w-0 flex-1">
              <BarLink item={item} current={current} locale={locale} />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function SidebarLink({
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
        'flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px]',
        here ? 'text-accent-text' : 'text-ink-muted',
      )}
    >
      <Icon aria-hidden strokeWidth={1.5} className="size-5" />
      <span className="w-full truncate text-center">{item.label}</span>
    </Link>
  );
}
