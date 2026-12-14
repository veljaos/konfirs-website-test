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
  // Liro Business Apps has no trial account; the public demo is what a
  // visitor opens before they buy, and this is the click that says so.
  'liro_demo_opened',
  // The questionnaire is the only conversion on konfirs.com, so it is
  // counted under its own name rather than among every other form.
  'upitnik_submitted',
  // Konfirs Akademija. Every one of these is an action a learner takes, so
  // none of them is recorded without their consent; the two that are safe in
  // aggregate are below.
  'course_enrolled',
  'lesson_started',
  'lesson_completed',
  'video_progress',
  'test_started',
  'test_submitted',
  'certificate_issued',
  // A passkey added or taken away, and a sign-in that used one. None of
  // them carries which device it was, only that it happened.
  'passkey_added',
  'passkey_removed',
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
  // Both say what the site did, not who did it: one is a click on a public
  // demo, the other a count of questionnaires by company type.
  'liro_demo_opened',
  'upitnik_submitted',
]);
