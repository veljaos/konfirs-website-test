import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { adminOnly, editorOrAdmin } from '../access';

/**
 * Akademija's own settings: the sentences that are a legal obligation, the
 * retention period for a watched test, and the certificate that is allowed to
 * sign a Potvrda.
 *
 * Everything here is empty until Veljko writes it, and three of these fields
 * are load-bearing rather than decorative:
 *
 *  - a proctored test cannot be published while the consent text or the
 *    retention period is empty (see hooks/academy-proctoring-guard);
 *  - the signing queue refuses a PDF signed by anybody but the certificate
 *    named here;
 *  - the refund and withdrawal text is shown on the checkout, and while it is
 *    empty the page says the terms are given in writing on request rather
 *    than inventing them.
 */
export const Academy: GlobalConfig = {
  slug: 'academy',
  hooks: { afterChange: [logGlobalChanges('academy')] },
  label: 'Akademija',
  admin: { group: 'Akademija' },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'Texts that are a legal obligation',
      fields: [
        {
          name: 'proctoringConsent',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'What is recorded, why, and for how long, in plain words. A Level 1 or Level 2 test cannot be published while this is empty. [PLACEHOLDER] until Veljko writes it.',
          },
        },
        {
          name: 'proctoringPrivacy',
          type: 'textarea',
          localized: true,
          admin: { description: 'The paragraph for the privacy notice about watched tests.' },
        },
        {
          name: 'refundTerms',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Refunds and the right to withdraw. Shown on the checkout. Empty, the page says the terms are given in writing on request.',
          },
        },
        {
          name: 'retentionDays',
          type: 'number',
          min: 1,
          max: 3650,
          admin: {
            description:
              'How many days a camera or screen recording is kept. There is no default: a promise nobody made is not a promise we keep. A Level 1 or Level 2 test cannot be published while this is empty.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Who may sign a Potvrda',
      fields: [
        {
          name: 'signerSubject',
          type: 'text',
          admin: {
            description:
              'The subject line of Veljko’s qualified certificate, as the signing tool prints it. The upload step refuses a PDF signed by anybody else.',
          },
        },
        {
          name: 'signerSerial',
          type: 'text',
          admin: {
            description: 'The certificate’s serial number, if you have it. Checked when it is set.',
          },
        },
        {
          name: 'signatureName',
          type: 'text',
          defaultValue: 'Veljko Stanojević',
          admin: { description: 'The name printed under the signature line.' },
        },
        {
          name: 'signatureTitle',
          type: 'text',
          defaultValue: 'ovlašćeni računovođa',
          admin: { description: 'The title printed under the name.' },
        },
        {
          name: 'membershipNumber',
          type: 'text',
          defaultValue: '008461',
          admin: { description: 'Printed in the author box and on the document.' },
        },
        {
          name: 'senderEmail',
          type: 'text',
          defaultValue: 'office@konfirs.com',
          validate: (value: unknown) => {
            if (typeof value !== 'string' || !value.includes('@')) return 'An e-mail address.';
            const allowed = (process.env.MAIL_VERIFIED_DOMAINS ?? '')
              .split(',')
              .map((domain) => domain.trim().toLowerCase())
              .filter(Boolean);
            if (!allowed.length) return true;
            const domain = value.split('@').at(-1)?.toLowerCase() ?? '';
            return allowed.includes(domain)
              ? true
              : `The mail provider has not verified ${domain}. Verified: ${allowed.join(', ')}.`;
          },
          admin: {
            description:
              'Where the Akademija’s e-mail comes from. It may only be an address on a domain the mail provider has verified for sending, so that a typo cannot stop every e-mail.',
          },
        },
        {
          name: 'place',
          type: 'text',
          defaultValue: 'Beograd',
          admin: {
            description:
              'Where a training is held. It is printed on every document, in the language of the document.',
          },
        },
        {
          name: 'lecturer',
          type: 'text',
          defaultValue: 'Veljko Stanojević, ovlašćeni računovođa',
          admin: { description: 'Who taught it, as the Potvrda’s table prints it.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Numbering and links',
      fields: [
        {
          name: 'numberPrefix',
          type: 'text',
          defaultValue: 'KA',
          admin: { description: 'The letters a document number starts with: KA-2027-000123.' },
        },
        {
          name: 'linkedinOrganisationId',
          type: 'text',
          admin: {
            description:
              'Konfirs’s LinkedIn company id, so "Dodaj na LinkedIn" attaches the certificate to the right company. Empty, the link still works without it.',
          },
        },
      ],
    },
  ],
};
