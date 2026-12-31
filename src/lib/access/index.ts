/**
 * The single source of truth for who may read what. Server rendering, the
 * download route and the shaping of search results all ask this module; none
 * of them decides for itself.
 */

import type { AccessLevel, Opens, ResourceLike, Role, SubscriptionLike, ViewerLike } from './types';

export * from './types';

export function hasRole(viewer: ViewerLike | null | undefined, role: Role): boolean {
  return !!viewer?.roles?.includes(role);
}

export function isAdmin(viewer: ViewerLike | null | undefined): boolean {
  return hasRole(viewer, 'admin');
}

export function isEditor(viewer: ViewerLike | null | undefined): boolean {
  return hasRole(viewer, 'editor') || isAdmin(viewer);
}

/** A subscription counts today if it is active and has not run out. */
export function subscriptionIsCurrent(
  subscription: SubscriptionLike | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!subscription || subscription.status !== 'active') return false;
  const from = subscription.validFrom ? new Date(subscription.validFrom) : null;
  const until = subscription.validUntil ? new Date(subscription.validUntil) : null;
  if (from && from.getTime() > now.getTime()) return false;
  if (!until) return true;
  // Validity is inclusive of the last day: compare dates, not instants.
  const endOfDay = new Date(until);
  endOfDay.setHours(23, 59, 59, 999);
  return endOfDay.getTime() >= now.getTime();
}

export function hasActiveSubscription(
  viewer: ViewerLike | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!viewer) return false;
  if (isAdmin(viewer) || isEditor(viewer)) return true;
  return opensFor(viewer, 'knowledge', now);
}

/** Whether something this person has today opens a part of the site. */
export function opensFor(
  viewer: ViewerLike | null | undefined,
  what: Opens,
  now: Date = new Date(),
): boolean {
  return (viewer?.subscriptions ?? []).some(
    (one) =>
      subscriptionIsCurrent(one, now) &&
      (one.opens ? one.opens.includes(what) : what === 'knowledge'),
  );
}

export function accessLevelOf(resource: ResourceLike | null | undefined): AccessLevel {
  return resource?.access ?? 'public';
}

/**
 * The one function every caller uses. `email` means any confirmed account,
 * `subscription` means an account whose subscription is current today.
 */
export function canAccess(
  viewer: ViewerLike | null | undefined,
  resource: ResourceLike | null | undefined,
  now: Date = new Date(),
): boolean {
  switch (accessLevelOf(resource)) {
    case 'public':
      return true;
    case 'email':
      return !!viewer;
    case 'subscription':
      return hasActiveSubscription(viewer, now);
    default:
      return false;
  }
}

/**
 * Whether this row is there for this reader at all. A draft is a page only
 * staff can open, and its file and its form are not to be had by its number
 * either. A row of a collection without drafts carries no status.
 */
export function mayRead(
  viewer: ViewerLike | null | undefined,
  row: { _status?: unknown } | null | undefined,
): boolean {
  if (!row) return false;
  return row._status !== 'draft' || isEditor(viewer);
}

/** Why a reader was turned away, so a page can say the right thing. */
export type AccessVerdict =
  | { allowed: true }
  | { allowed: false; reason: 'login-required' }
  | { allowed: false; reason: 'subscription-required' };

export function accessVerdict(
  viewer: ViewerLike | null | undefined,
  resource: ResourceLike | null | undefined,
  now: Date = new Date(),
): AccessVerdict {
  const level = accessLevelOf(resource);
  if (level === 'public') return { allowed: true };
  if (!viewer) return { allowed: false, reason: 'login-required' };
  if (level === 'email') return { allowed: true };
  if (hasActiveSubscription(viewer, now)) return { allowed: true };
  return { allowed: false, reason: 'subscription-required' };
}

/** An editor may touch content for the sites they are assigned to. */
export function canEditSite(viewer: ViewerLike | null | undefined, site: string): boolean {
  if (isAdmin(viewer)) return true;
  if (!hasRole(viewer, 'editor')) return false;
  const sites = viewer?.sites ?? [];
  return sites.length === 0 || sites.includes(site);
}
