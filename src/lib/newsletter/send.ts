import type { Payload } from 'payload';
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html';
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext';
import { deliver } from '@/lib/email/transport';
import { newsletterEmail } from '@/lib/email/templates';
import { siteOrigin, type SiteKey } from '@/lib/site';

/**
 * Sending the monthly message.
 *
 * Three things make this dull on purpose. It goes out one message at a time,
 * each addressed to one person, because a hundred addresses in one `bcc` is
 * how a mailing ends up in a spam folder and how one reader learns another
 * reader's address. It remembers the highest account id it has reached, so a
 * send that stops half way carries on rather than writing to everybody
 * twice. And every message carries a link to leave that needs no login.
 */
export interface SendOptions {
  /** Stop after this many, so a first run can be a handful. */
  limit?: number;
  /** Work out what would be sent and send nothing. */
  dryRun?: boolean;
  /** Pause between messages, in milliseconds. */
  pauseMs?: number;
  /** Where the log goes. */
  log?: (line: string) => void;
}

export interface SendReport {
  recipients: number;
  delivered: number;
  failed: number;
  cursor: number;
  finished: boolean;
}

interface Recipient {
  id: number;
  email: string;
  name?: string | null;
  newsletterToken?: string | null;
}

const BATCH = 50;

export async function sendNewsletter(
  payload: Payload,
  newsletterId: string | number,
  options: SendOptions = {},
): Promise<SendReport> {
  const { limit = Number.POSITIVE_INFINITY, dryRun = false, pauseMs = 120 } = options;
  const log = options.log ?? ((line: string) => console.log(line));

  const newsletter = (await payload.findByID({
    collection: 'newsletters',
    id: newsletterId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as {
    id: number | string;
    site?: string;
    subject?: string;
    preheader?: string | null;
    body?: unknown;
    status?: string;
    cursor?: number | null;
    sentCount?: number | null;
  };

  if (newsletter.status === 'sent') {
    log('That newsletter is already marked sent. Nothing to do.');
    return {
      recipients: 0,
      delivered: 0,
      failed: 0,
      cursor: newsletter.cursor ?? 0,
      finished: true,
    };
  }

  const site = (newsletter.site ?? 'www') as SiteKey;
  const origin = siteOrigin(site);
  const bodyHtml = await convertLexicalToHTML({ data: newsletter.body as never });
  const bodyText = convertLexicalToPlaintext({ data: newsletter.body as never });

  if (!dryRun) {
    await payload.update({
      collection: 'newsletters',
      id: newsletter.id,
      data: { status: 'sending' } as never,
      overrideAccess: true,
    });
  }

  // Read once. Adding to `newsletter.sentCount` after each message would
  // compound, because the row this counts against is the row being updated.
  const alreadySent = newsletter.sentCount ?? 0;
  let cursor = newsletter.cursor ?? 0;
  let delivered = 0;
  let failed = 0;
  let recipients = 0;

  for (;;) {
    const page = await payload.find({
      collection: 'users',
      where: {
        and: [
          { newsletter: { equals: true } },
          { newsletterConsentAt: { exists: true } },
          { id: { greater_than: cursor } },
        ],
      },
      sort: 'id',
      limit: BATCH,
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    });

    const batch = page.docs as unknown as Recipient[];
    if (batch.length === 0) break;

    for (const person of batch) {
      if (recipients >= limit) {
        return { recipients, delivered, failed, cursor, finished: false };
      }
      recipients += 1;

      const token = person.newsletterToken ?? '';
      const unsubscribe = `${origin}/api/newsletter/unsubscribe?email=${encodeURIComponent(person.email)}&token=${encodeURIComponent(token)}`;
      const message = newsletterEmail({
        subject: newsletter.subject ?? '',
        preheader: newsletter.preheader ?? null,
        bodyHtml,
        bodyText,
        unsubscribeUrl: unsubscribe,
      });

      if (dryRun) {
        log(`would send to ${person.email}`);
        delivered += 1;
      } else {
        const result = await deliver({
          to: person.email,
          subject: message.subject,
          html: message.html,
          text: message.text,
          tag: 'newsletter',
          // One click to leave, in the client's own chrome, for a reader who
          // never opens the message far enough to find the link.
          headers: {
            'List-Unsubscribe': `<${unsubscribe}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        });
        if (result.delivered) {
          delivered += 1;
        } else if (result.error === 'no-api-key') {
          // Nothing was sent and nothing will be. Stop before the cursor
          // walks the whole list and marks a mailing nobody received.
          log('No RESEND_API_KEY is configured. Nothing was sent and the cursor has not moved.');
          return { recipients: recipients - 1, delivered, failed, cursor, finished: false };
        } else {
          failed += 1;
          log(`failed for account ${person.id}: ${result.error ?? 'unknown'}`);
        }
      }

      cursor = person.id;

      if (!dryRun) {
        await payload.update({
          collection: 'newsletters',
          id: newsletter.id,
          data: { cursor, sentCount: alreadySent + delivered } as never,
          overrideAccess: true,
        });
        if (pauseMs > 0) await new Promise((resolve) => setTimeout(resolve, pauseMs));
      }
    }
  }

  if (!dryRun) {
    await payload.update({
      collection: 'newsletters',
      id: newsletter.id,
      data: {
        status: 'sent',
        sentAt: new Date().toISOString(),
        sentCount: alreadySent + delivered,
      } as never,
      overrideAccess: true,
    });
  }

  return { recipients, delivered, failed, cursor, finished: true };
}
