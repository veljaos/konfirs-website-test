import type { CollectionConfig } from 'payload';
import { LOCALES } from '@/lib/i18n/locales';
import { ROLES } from '@/lib/access';
import { SITE_KEYS, SITES, siteOrigin } from '@/lib/site';
import { verifyEmailMessage } from '@/lib/email/templates';
import { adminFieldOnly, adminOnly, anyone, selfOrAdmin } from '../access';
import { signInThroughOurFlow } from '../hooks/sign-in';

/**
 * Site users. Not Liro application users: those live in Liro. One account
 * works on every host, because the session cookie is set on `.konfirs.com`.
 *
 * The second factor is mandatory for every account. The fields that hold it
 * are here; the mechanism is in lib/auth.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    verify: {
      generateEmailSubject: () => verifyEmailMessage('').subject,
      generateEmailHTML: ({ token }) =>
        verifyEmailMessage(
          `${siteOrigin('www')}/nalog/potvrda?token=${encodeURIComponent(String(token ?? ''))}`,
        ).html,
    },
    maxLoginAttempts: 8,
    lockTime: 15 * 60 * 1000,
    forgotPassword: {
      expiration: 15 * 60 * 1000,
    },
    cookies: {
      domain: process.env.COOKIE_DOMAIN || undefined,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'company', 'roles', 'createdAt'],
    group: 'People',
  },
  access: {
    create: anyone,
    read: selfOrAdmin,
    update: selfOrAdmin,
    delete: adminOnly,
    admin: ({ req }) => {
      const roles = (req.user as { roles?: string[] } | null)?.roles ?? [];
      return roles.includes('admin') || roles.includes('editor');
    },
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'company', type: 'text' },
    {
      name: 'pib',
      type: 'text',
      admin: { description: 'Nine digits. Only for a company.' },
    },
    {
      name: 'customerType',
      type: 'select',
      required: true,
      defaultValue: 'company',
      options: [
        { label: 'Company', value: 'company' },
        { label: 'Individual', value: 'individual' },
      ],
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'sr',
      options: LOCALES.map((code) => ({ label: code, value: code })),
    },
    {
      type: 'collapsible',
      label: 'What a completion document prints',
      admin: {
        description:
          'A Sertifikat says what this person did, so it has to agree with them: the verb with their gender, the name with the alphabet it is written in.',
      },
      fields: [
        {
          name: 'grammaticalGender',
          type: 'select',
          options: [
            { label: 'završila (f)', value: 'f' },
            { label: 'završio (m)', value: 'm' },
          ],
          admin: {
            description:
              'Asked at enrolment. Serbian verbs agree with the person: “uspešno je završila” or “uspešno je završio”.',
          },
        },
        {
          name: 'nameCyrl',
          type: 'text',
          admin: {
            description:
              'Only for a name that does not transliterate cleanly, such as a foreign one. Left empty, the Cyrillic version is transliterated.',
          },
        },
        {
          name: 'documentLocale',
          type: 'select',
          defaultValue: 'sr-Latn',
          options: [
            { label: 'sr-Latn', value: 'sr-Latn' },
            { label: 'sr-Cyrl', value: 'sr-Cyrl' },
            { label: 'en', value: 'en' },
          ],
          admin: {
            description:
              'Which language version is e-mailed. The other two are on the verification page.',
          },
        },
      ],
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['member'],
      options: ROLES.map((role) => ({ label: role, value: role })),
      access: { create: adminFieldOnly, update: adminFieldOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'sites',
      type: 'select',
      hasMany: true,
      options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
      access: { create: adminFieldOnly, update: adminFieldOnly },
      admin: {
        position: 'sidebar',
        description: 'Which hosts this editor may write for. Empty means all of them.',
      },
    },
    {
      type: 'collapsible',
      label: 'Newsletter',
      fields: [
        { name: 'newsletter', type: 'checkbox', defaultValue: false },
        {
          name: 'newsletterConsentAt',
          type: 'date',
          admin: { readOnly: true, description: 'Set when the double opt-in is confirmed.' },
        },
        {
          name: 'newsletterToken',
          type: 'text',
          hidden: true,
          admin: { description: 'Confirms the opt-in and signs the one-click unsubscribe link.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Tracking consent',
      fields: [
        {
          name: 'eventTrackingConsent',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Unchecked by default. Only with this on do we keep a per-person history, and withdrawing it deletes that history.',
          },
        },
        { name: 'eventTrackingConsentAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Second factor',
      admin: { initCollapsed: true },
      fields: [
        { name: 'totpSecret', type: 'text', hidden: true },
        {
          name: 'totpPendingSecret',
          type: 'text',
          hidden: true,
          admin: {
            description:
              'A new key being set up. The live one keeps working until a code proves the app has this one.',
          },
        },
        {
          name: 'totpEnrolledAt',
          type: 'date',
          admin: {
            readOnly: true,
            description: 'Empty means the account has not finished enrolment.',
          },
        },
        {
          name: 'totpLastStep',
          type: 'number',
          hidden: true,
          admin: { description: 'The last accepted time step, so a code cannot be replayed.' },
        },
        {
          name: 'recoveryCodes',
          type: 'array',
          hidden: true,
          fields: [
            { name: 'hash', type: 'text', required: true },
            { name: 'usedAt', type: 'date' },
          ],
        },
        {
          name: 'trustedDevices',
          type: 'array',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'deviceHash', type: 'text', required: true },
            { name: 'trustedAt', type: 'date', required: true },
            { name: 'expiresAt', type: 'date', required: true },
          ],
          admin: {
            description: 'A trusted device skips the code for thirty days. Staff never get one.',
          },
        },
      ],
    },
    {
      name: 'deletionRequestedAt',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
  hooks: {
    beforeLogin: [signInThroughOurFlow],
  },
};
