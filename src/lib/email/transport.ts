/**
 * The one place that talks to an e-mail provider. Resend today, over its HTTP
 * API, with no SDK: the request is three fields and a bearer token, and a
 * dependency that wraps that would be a dependency to keep up to date for
 * nothing. Swapping provider means rewriting `deliver` and nothing else.
 */

export interface OutgoingEmail {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  /** Tag used in the provider's dashboard and in our own logs. */
  tag?: string;
  /**
   * Extra headers. The newsletter needs `List-Unsubscribe`, which is what
   * puts an unsubscribe button in the mail client's own chrome, where a
   * reader finds it without opening the message.
   */
  headers?: Record<string, string>;
  /**
   * Files sent with the message. A predračun travels as a PDF, because a
   * buyer forwards it to whoever pays, and a link that asks them to sign in
   * is no use to that person.
   */
  attachments?: { filename: string; content: Buffer | Uint8Array }[];
}

export interface DeliveryResult {
  delivered: boolean;
  id?: string;
  error?: string;
}

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

export function defaultFrom(): string {
  return process.env.EMAIL_FROM ?? 'Konfirs <office@konfirs.com>';
}

export function officeAddress(): string {
  return process.env.EMAIL_OFFICE ?? 'office@konfirs.com';
}

export function replyToAddress(): string {
  return process.env.EMAIL_REPLY_TO ?? 'office@konfirs.com';
}

/**
 * A record of what was sent, for a machine that is not sending.
 *
 * `EMAIL_LOG_FILE` names a file that gets one line per message: who it went
 * to, what it was about, which tag it carried and the names of its
 * attachments. Not the body, which is the message itself and belongs in the
 * inbox it was meant for.
 *
 * It is a development aid, and the end-to-end suite reads it to prove that
 * the predračun really travels with its PDF and that one payment never sends
 * two messages. Never set it in production: an address is personal data, and
 * this would be a file full of them that nobody asked for.
 */
async function writeToLog(email: OutgoingEmail, sent: boolean): Promise<void> {
  const file = process.env.EMAIL_LOG_FILE;
  if (!file) return;
  const line = JSON.stringify({
    at: new Date().toISOString(),
    to: Array.isArray(email.to) ? email.to : [email.to],
    subject: email.subject,
    tag: email.tag ?? null,
    attachments: (email.attachments ?? []).map((one) => one.filename),
    // A link from a message is part of a journey, and there is no inbox here.
    links: [...email.text.matchAll(/https?:\/\/\S+/g)].map((one) => one[0]),
    sent,
  });
  const { appendFile } = await import('node:fs/promises');
  await appendFile(file, `${line}\n`, 'utf8').catch(() => undefined);
}

/**
 * Send one message. Without a key configured the message is written to the
 * log instead of being sent, so a development machine never posts to a real
 * inbox and a missing key never breaks a form.
 */
export async function deliver(email: OutgoingEmail): Promise<DeliveryResult> {
  const result = await send(email);
  // Told to whoever keeps the list of undelivered mail. A global, because
  // the pages and the jobs are separate bundles with one process under them.
  await (globalThis as MailSink).__konfirsMail?.(email, result).catch(() => undefined);
  return result;
}

export type MailSink = typeof globalThis & {
  __konfirsMail?: (email: OutgoingEmail, result: DeliveryResult) => Promise<void>;
};

async function send(email: OutgoingEmail): Promise<DeliveryResult> {
  const key = process.env.RESEND_API_KEY;
  const from = email.from ?? defaultFrom();

  if (!key) {
    const files = email.attachments?.map((file) => file.filename).join(', ');
    // With a log file configured, the log IS the transport: this is a
    // development machine, and writing the message where the end-to-end
    // suite can read it is as far as a message can travel here. Without one
    // nothing was delivered and the caller is told so, which is what keeps
    // an invoice in the queue until it really goes out.
    //
    // EMAIL_LOG_FILE is never set in production: the comment on writeToLog
    // says why, and a server that sets it has a file full of addresses
    // nobody asked for.
    const logged = Boolean(process.env.EMAIL_LOG_FILE);
    console.info(
      `[email] no RESEND_API_KEY, ${logged ? 'written to the log' : 'not sent'}: "${
        email.subject
      }" to ${Array.isArray(email.to) ? email.to.join(', ') : email.to}${
        files ? ` (prilog: ${files})` : ''
      }`,
    );
    await writeToLog(email, logged);
    return logged
      ? { delivered: true, id: 'email-log' }
      : { delivered: false, error: 'no-api-key' };
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: email.to,
        cc: email.cc,
        bcc: email.bcc,
        reply_to: email.replyTo ?? replyToAddress(),
        subject: email.subject,
        html: email.html,
        text: email.text,
        tags: email.tag ? [{ name: 'kind', value: email.tag }] : undefined,
        headers: email.headers,
        attachments: email.attachments?.map((file) => ({
          filename: file.filename,
          content: Buffer.from(file.content).toString('base64'),
        })),
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { delivered: false, error: `${response.status} ${body.slice(0, 300)}` };
    }

    const json = (await response.json()) as { id?: string };
    await writeToLog(email, true);
    return { delivered: true, id: json.id };
  } catch (error) {
    return { delivered: false, error: error instanceof Error ? error.message : String(error) };
  }
}
