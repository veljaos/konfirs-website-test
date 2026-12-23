/**
 * The one exception to "contact is written, never by phone".
 *
 * WhatsApp is a written channel, so Veljko allowed a link to it on
 * 22.12.2026. The link is typed in the admin, in one field, and lives
 * nowhere else: not in the repository, not in a fixture, not in a log. It
 * holds a number, and the number is never printed: what a visitor sees is a
 * sentence with a link under it.
 */
const SHAPE = /^https:\/\/wa\.me\/[A-Za-z0-9/_-]+(\?[^\s"<>]*)?$/;

export const isWhatsAppLink = (value: unknown): value is string =>
  typeof value === 'string' && SHAPE.test(value.trim());

/** The link, or null while there is none. Anything else in the field is none. */
export const whatsAppLink = (value: unknown): string | null =>
  isWhatsAppLink(value) ? value.trim() : null;
