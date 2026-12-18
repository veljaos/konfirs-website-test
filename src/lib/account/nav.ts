/**
 * The signed-in area, in five places.
 *
 * It used to be seven flat items, which on a phone became seven truncated
 * words in a bar narrow enough that none of them could be read. Seven is
 * also more than anybody holds in their head at once.
 *
 * So they are grouped by what a person came to do: look at where things
 * stand, work on a training, settle money, find a document, or change
 * something about themselves. The sidebar shows the groups with their
 * pages under them; the phone's bar shows the five group names, one word
 * each.
 *
 * Here rather than beside the component because it is arithmetic over
 * strings and nothing else: no React, no database, no request. That makes
 * it testable without standing a Payload instance up, which is the only
 * reason a module this small is a module.
 */

export type AppShellIcon = 'overview' | 'trainings' | 'documents' | 'payments' | 'account';

export interface AppShellItem {
  key: string;
  href: string;
  /** The word on the phone's bar: one word, never truncated. */
  short: string;
  /** The words in the sidebar, which has room for them. */
  label: string;
  icon: AppShellIcon;
  /** The pages inside this group, shown under it in the sidebar. */
  children?: { key: string; href: string; label: string }[];
}

export interface AppShellLabels {
  overview: string;
  trainings: string;
  trainingsShort: string;
  payments: string;
  paymentsShort: string;
  documents: string;
  documentsShort: string;
  account: string;
  accountShort: string;
  /** The pages inside the groups. */
  inquiries: string;
  security: string;
  data: string;
  subscription: string;
}

/** The five places, in the order they are used. */
export function accountItems(labels: AppShellLabels): AppShellItem[] {
  return [
    {
      key: 'overview',
      href: '/nalog',
      short: labels.overview,
      label: labels.overview,
      icon: 'overview',
    },
    {
      key: 'trainings',
      href: '/nalog/obuke',
      short: labels.trainingsShort,
      label: labels.trainings,
      icon: 'trainings',
    },
    {
      key: 'payments',
      href: '/nalog/placanja',
      short: labels.paymentsShort,
      label: labels.payments,
      icon: 'payments',
      children: [{ key: 'subscription', href: '/nalog/pretplata', label: labels.subscription }],
    },
    {
      key: 'documents',
      href: '/nalog/dokumenti',
      short: labels.documentsShort,
      label: labels.documents,
      icon: 'documents',
      children: [{ key: 'inquiries', href: '/nalog/upiti', label: labels.inquiries }],
    },
    {
      key: 'account',
      href: '/nalog/podaci',
      short: labels.accountShort,
      label: labels.account,
      icon: 'account',
      children: [{ key: 'security', href: '/nalog/bezbednost', label: labels.security }],
    },
  ];
}

/** Every href the menu knows, group roots and their children alike. */
function allEntries(items: AppShellItem[]): { key: string; href: string; group: string }[] {
  return items.flatMap((item) => [
    { key: item.key, href: item.href, group: item.key },
    ...(item.children ?? []).map((child) => ({
      key: child.key,
      href: child.href,
      group: item.key,
    })),
  ]);
}

/**
 * Which group the current path belongs to: the longest href that matches.
 *
 * A child marks its group, so standing on Bezbednost lights "Nalog" in the
 * phone's bar as well as the child in the sidebar.
 */
export function currentItem(items: AppShellItem[], path: string): string | null {
  return currentEntry(items, path)?.group ?? null;
}

/** Which exact page, for the sidebar, where a child can be marked on its own. */
export function currentPage(items: AppShellItem[], path: string): string | null {
  return currentEntry(items, path)?.key ?? null;
}

function currentEntry(items: AppShellItem[], path: string): { key: string; group: string } | null {
  const bare = (path.split('?')[0] ?? '/').replace(/^\/(sr|en)(?=\/|$)/, '') || '/';
  let best: { key: string; href: string; group: string } | null = null;
  for (const entry of allEntries(items)) {
    if (bare === entry.href || bare.startsWith(`${entry.href}/`)) {
      if (!best || entry.href.length > best.href.length) best = entry;
    }
  }
  return best ? { key: best.key, group: best.group } : null;
}
