import type { BasePayload, PayloadRequest } from 'payload';
import { deliver } from '@/lib/email/transport';
import { programReadyEmail, programWaitlistOptInEmail } from '@/lib/email/templates';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { newsletterToken, tokensMatch } from '@/lib/newsletter/tokens';
import { siteOrigin } from '@/lib/site';

/**
 * "Javite mi kada bude gotov", from the form to the one message.
 *
 * The same double confirmation as the newsletter: an address counts after
 * its owner opens the link we send to it. Then one message goes out when the
 * program is ready, and the row is deleted with it, because the address was
 * given for that message and for nothing else.
 */

/** An address nobody confirmed is not kept longer than this. */
export const UNCONFIRMED_DAYS = 30;

interface ProgramRow {
  id: number | string;
  name?: string | null;
  slug?: string | null;
  state?: string | null;
  _status?: string | null;
}

interface WaitRow {
  id: number | string;
  email: string;
  token?: string | null;
  confirmedAt?: string | null;
  locale?: string | null;
}

const localeOf = (value: unknown): Locale =>
  typeof value === 'string' && isLocale(value) ? value : DEFAULT_LOCALE;

export const isReady = (program: ProgramRow) =>
  program._status === 'published' && program.state === 'available';

export const programPath = (slug: string, locale: Locale) =>
  localePath(`/programi/${slug}`, locale);

async function programOf(payload: BasePayload, slug: string): Promise<ProgramRow | null> {
  const { docs } = await payload.find({
    collection: 'programs',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return (docs[0] as ProgramRow | undefined) ?? null;
}

async function rowOf(
  payload: BasePayload,
  program: ProgramRow,
  email: string,
): Promise<WaitRow | null> {
  const { docs } = await payload.find({
    collection: 'programWaitlist',
    where: { and: [{ email: { equals: email } }, { program: { equals: program.id } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });
  return (docs[0] as WaitRow | undefined) ?? null;
}

/** Takes the address and sends the link that confirms it. */
export async function askToBeTold(
  payload: BasePayload,
  options: { slug: string; email: string; locale: Locale },
): Promise<boolean> {
  const email = options.email.trim().toLowerCase();
  const program = await programOf(payload, options.slug);
  if (!program || isReady(program)) return false;

  const known = await rowOf(payload, program, email);
  // Whether an address is on the list is nobody else's business, so the
  // visitor reads the same answer either way.
  if (known?.confirmedAt) return true;

  const token = known?.token ?? newsletterToken();
  if (!known) {
    await payload.create({
      collection: 'programWaitlist',
      data: { email, program: Number(program.id), locale: options.locale, token },
      overrideAccess: true,
    });
  }

  const query = new URLSearchParams({ program: options.slug, email, token });
  const mail = programWaitlistOptInEmail({
    program: String(program.name ?? ''),
    url: `${siteOrigin('www')}/api/programi/prijava?${query.toString()}`,
    locale: options.locale,
  });
  await deliver({ to: email, ...mail, tag: 'program-waitlist-optin' });
  return true;
}

export type WaitOutcome = 'confirmed' | 'ready' | 'unknown';

/** The link in that message. */
export async function confirmWait(
  payload: BasePayload,
  options: { slug: string; email: string; token: string },
): Promise<{ outcome: WaitOutcome; locale: Locale; found: boolean }> {
  const program = options.slug ? await programOf(payload, options.slug) : null;
  if (!program) return { outcome: 'unknown', locale: DEFAULT_LOCALE, found: false };

  const row = await rowOf(payload, program, options.email.trim().toLowerCase());
  const locale = localeOf(row?.locale);
  if (!row || !tokensMatch(options.token, row.token)) {
    return { outcome: 'unknown', locale, found: true };
  }

  // The program was finished before the link was opened: the page the
  // reader lands on already has it.
  if (isReady(program)) {
    await payload.delete({ collection: 'programWaitlist', id: row.id, overrideAccess: true });
    return { outcome: 'ready', locale, found: true };
  }
  if (!row.confirmedAt) {
    await payload.update({
      collection: 'programWaitlist',
      id: row.id,
      data: { confirmedAt: new Date().toISOString() },
      overrideAccess: true,
    });
  }
  return { outcome: 'confirmed', locale, found: true };
}

/**
 * One message to everybody who confirmed, each row deleted as its message
 * leaves. A message that did not go out leaves its row, and the daily job
 * tries it again.
 */
export async function tellWaiting(
  payload: BasePayload,
  program: ProgramRow,
  req?: PayloadRequest,
): Promise<number> {
  if (!isReady(program)) return 0;
  const { docs } = await payload.find({
    collection: 'programWaitlist',
    where: { and: [{ program: { equals: program.id } }, { confirmedAt: { exists: true } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  });

  let told = 0;
  for (const row of docs as WaitRow[]) {
    const locale = localeOf(row.locale);
    const mail = programReadyEmail({
      program: String(program.name ?? ''),
      url: `${siteOrigin('www')}${programPath(String(program.slug), locale)}`,
      locale,
    });
    const sent = await deliver({ to: row.email, ...mail, tag: 'program-ready' });
    if (!sent.delivered) continue;
    await payload.delete({ collection: 'programWaitlist', id: row.id, overrideAccess: true, req });
    told += 1;
  }
  return told;
}

/** What the daily job does: the messages that did not leave, and old rows. */
export async function tidyWaitlist(
  payload: BasePayload,
): Promise<{ told: number; deleted: number }> {
  let told = 0;
  const ready = await payload.find({
    collection: 'programs',
    where: { and: [{ state: { equals: 'available' } }, { _status: { equals: 'published' } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  for (const program of ready.docs as ProgramRow[]) told += await tellWaiting(payload, program);

  const before = new Date(Date.now() - UNCONFIRMED_DAYS * 86_400_000).toISOString();
  const old = await payload.delete({
    collection: 'programWaitlist',
    where: { and: [{ confirmedAt: { exists: false } }, { createdAt: { less_than: before } }] },
    overrideAccess: true,
  });
  return { told, deleted: old.docs.length };
}
