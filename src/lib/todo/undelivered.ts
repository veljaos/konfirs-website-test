import type { Payload } from 'payload';
import type { DeliveryResult, MailSink, OutgoingEmail } from '@/lib/email/transport';
import { TODO_TAG } from './tag';

/**
 * Writes down every message that did not go, and closes the row when one of
 * the same kind reaches the same person. Never throws: a record of a mail
 * must not break what the mail was about.
 */
export function rememberUndelivered(payload: Payload): void {
  (globalThis as MailSink).__konfirsMail = (email, result) => record(payload, email, result);
}

export async function record(
  payload: Payload,
  email: OutgoingEmail,
  result: DeliveryResult,
): Promise<void> {
  const to = [email.to].flat().join(', ').toLowerCase();
  const tag = email.tag ?? 'poruka';
  const open = await payload.find({
    collection: 'undeliveredMail',
    where: {
      and: [{ to: { equals: to } }, { tag: { equals: tag } }, { resolvedAt: { exists: false } }],
    },
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });
  if (result.delivered) {
    for (const one of open.docs) {
      await payload.update({
        collection: 'undeliveredMail',
        id: one.id,
        data: { resolvedAt: new Date().toISOString() },
        overrideAccess: true,
      });
    }
    return;
  }
  // The subject of a message can carry a name; what it is about does not.
  const about = aboutTag(tag);
  const error = result.error === 'no-api-key' ? 'Na serveru nema ključa za poštu.' : result.error;
  const same = open.docs[0];
  if (same) {
    await payload.update({
      collection: 'undeliveredMail',
      id: same.id,
      data: { error, times: Number(same.times ?? 1) + 1 },
      overrideAccess: true,
    });
    return;
  }
  await payload.create({
    collection: 'undeliveredMail',
    data: { about, to, tag, error, times: 1 },
    overrideAccess: true,
  });
}

/** What a kind of message is, in words, by the tag it is sent with. */
const KNOWN: Record<string, string> = {
  'calculator-result': 'rezultat kalkulatora',
  dokument: 'dokument o završenoj obuci',
  newsletter: 'bilten',
  'newsletter-optin': 'potvrda prijave na bilten',
  odustanak: 'potvrda da smo primili odustanak',
  'odustanak-kancelariji': 'obaveštenje kancelariji o odustanku',
  otvoreno: 'obaveštenje da je kupljeno otvoreno',
  payload: 'potvrda adrese ili nova lozinka',
  povracaj: 'obaveštenje da je novac vraćen',
  predracun: 'predračun',
  pristup: 'pristup nalogu',
  'program-ready': 'program je spreman',
  'program-waitlist-optin': 'potvrda čekanja na program',
  ugovor: 'ugovor uz kupovinu',
  uplata: 'potvrda uplate',
  veze: 'obaveštenje o promeni ključa',
};

export function aboutTag(tag: string): string {
  if (tag === TODO_TAG) return 'podsetnik iz „Za uraditi”';
  if (tag.startsWith('confirm-')) return 'potvrda da je upit stigao';
  if (tag.startsWith('lead-')) return 'obaveštenje kancelariji o novom upitu';
  if (tag.startsWith('faktura-')) return 'faktura';
  return KNOWN[tag] ?? 'poruka sa sajta';
}
