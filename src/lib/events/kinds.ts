/**
 * Every event the platform records, in one place.
 *
 * The `userEvents` collection and the `track` helper both need this list, and
 * when it lived in two files a new kind could be recorded by code and refused
 * by the database. One list, imported by both; adding a kind is one line here
 * and a migration for the select column.
 */
export const EVENT_KINDS = [
  'page_view',
  'calculator_used',
  'document_downloaded',
  'kb_opened',
  'form_submitted',
  'cta_clicked',
  'search',
  'login',
  '2fa_enrolled',
  '2fa_failed',
  'recovery_used',
  'password_changed',
  'newsletter_confirmed',
  'newsletter_unsubscribed',
  'order_placed',
  'subscription_activated',
] as const;

export type EventKind = (typeof EVENT_KINDS)[number];

/**
 * Events that may be recorded for a visitor with no account, because they say
 * something about the site rather than about a person. Everything else needs
 * a signed-in reader who has consented.
 */
export const AGGREGATE_SAFE: ReadonlySet<EventKind> = new Set([
  'page_view',
  'calculator_used',
  'form_submitted',
  'search',
  'cta_clicked',
  // A double opt-in and an unsubscribe both arrive from a link in an e-mail,
  // where there is never a session; they carry no person, only a count.
  'newsletter_confirmed',
  'newsletter_unsubscribed',
]);
