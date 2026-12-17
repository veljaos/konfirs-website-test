/**
 * The seven places of the signed-in area, and which one a path belongs to.
 *
 * Here rather than beside the component because it is arithmetic over
 * strings and nothing else: no React, no database, no request. That makes
 * it testable without standing a Payload instance up, which is the only
 * reason a module this small is a module.
 */

export interface AppShellItem {
  key: string;
  href: string;
  label: string;
  icon: 'overview' | 'trainings' | 'documents' | 'subscription' | 'inquiries' | 'security' | 'data';
}

/** The seven places, in the order they are used. */
export function accountItems(labels: {
  overview: string;
  trainings: string;
  downloads: string;
  subscription: string;
  inquiries: string;
  security: string;
  data: string;
}): AppShellItem[] {
  return [
    { key: 'overview', href: '/nalog', label: labels.overview, icon: 'overview' },
    { key: 'trainings', href: '/nalog/obuke', label: labels.trainings, icon: 'trainings' },
    { key: 'documents', href: '/nalog/preuzimanja', label: labels.downloads, icon: 'documents' },
    {
      key: 'subscription',
      href: '/nalog/pretplata',
      label: labels.subscription,
      icon: 'subscription',
    },
    { key: 'inquiries', href: '/nalog/upiti', label: labels.inquiries, icon: 'inquiries' },
    { key: 'security', href: '/nalog/bezbednost', label: labels.security, icon: 'security' },
    { key: 'data', href: '/nalog/podaci', label: labels.data, icon: 'data' },
  ];
}

/** Which item the current path belongs to: the longest href that matches. */
export function currentItem(items: AppShellItem[], path: string): string | null {
  const bare = (path.split('?')[0] ?? '/').replace(/^\/(sr|en)(?=\/|$)/, '') || '/';
  let best: AppShellItem | null = null;
  for (const item of items) {
    if (bare === item.href || bare.startsWith(`${item.href}/`)) {
      if (!best || item.href.length > best.href.length) best = item;
    }
  }
  return best?.key ?? null;
}
