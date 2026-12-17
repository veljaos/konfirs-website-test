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
 * Send one message. Without a key configured the message is written to the
 * log instead of being sent, so a development machine never posts to a real
 * inbox and a missing key never breaks a form.
 */
export async function deliver(email: OutgoingEmail): Promise<DeliveryResult> {
  const key = process.env.RESEND_API_KEY;
  const from = email.from ?? defaultFrom();

  if (!key) {
    const files = email.attachments?.map((file) => file.filename).join(', ');
    console.info(
      `[email] no RESEND_API_KEY, not sent: "${email.subject}" to ${
        Array.isArray(email.to) ? email.to.join(', ') : email.to
      }${files ? ` (prilog: ${files})` : ''}`,
    );
    return { delivered: false, error: 'no-api-key' };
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
    return { delivered: true, id: json.id };
  } catch (error) {
    return { delivered: false, error: error instanceof Error ? error.message : String(error) };
  }
}
