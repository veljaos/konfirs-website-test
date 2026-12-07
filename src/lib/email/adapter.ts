import type { EmailAdapter, SendEmailOptions } from 'payload';
import { defaultFrom, deliver } from './transport';

/**
 * Payload's own messages, the ones it sends for e-mail verification and for a
 * forgotten password, go out through the same transport as everything else.
 */
export const resendAdapter: EmailAdapter = () => {
  const from = defaultFrom();
  const match = /^(?<name>.*?)\s*<(?<address>[^>]+)>$/.exec(from);

  return {
    name: 'konfirs-resend',
    defaultFromAddress: match?.groups?.address ?? 'office@konfirs.com',
    defaultFromName: match?.groups?.name?.replace(/^"|"$/g, '') ?? 'Konfirs',
    sendEmail: async (message: SendEmailOptions) => {
      const html = typeof message.html === 'string' ? message.html : '';
      const text =
        typeof message.text === 'string' && message.text
          ? message.text
          : html
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

      const to = Array.isArray(message.to)
        ? message.to.map((entry) => (typeof entry === 'string' ? entry : entry.address))
        : typeof message.to === 'string'
          ? message.to
          : (message.to?.address ?? '');

      return deliver({
        to,
        subject: message.subject ?? '',
        html,
        text,
        tag: 'payload',
      });
    },
  };
};
