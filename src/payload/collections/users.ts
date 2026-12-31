import { acceptedTextsField } from '../fields/accepted-texts';
import type { CollectionConfig } from 'payload';
import { LOCALES } from '@/lib/i18n/locales';
import { ROLES } from '@/lib/access';
import { SITE_KEYS, SITES, siteOrigin } from '@/lib/site';
import { verifyEmailMessage } from '@/lib/email/templates';
import { adminFieldOnly, adminOnly, anyone, selfOrAdmin } from '../access';
import { clientMarkMoved, clientMarkSaid } from '../hooks/client-mark';
import { signInThroughOurFlow } from '../hooks/sign-in';
import { dayOnlyField } from '../fields/day';

/**
 * Site users. Not Liro application users: those live in Liro. One account
 * works on every host, because the session cookie is set on `.konfirs.com`.
 *
 * The second factor is mandatory for every account. The fields that hold it
 * are here; the mechanism is in lib/auth.
 */
/** What each role is called where a person reads it. */
const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  member: 'Član',
  editor: 'Urednik',
  admin: 'Administrator',
};

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Nalog', plural: 'Nalozi' },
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
    group: 'Ljudi',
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
      admin: { description: 'Devet cifara. Samo za firmu.' },
    },
    {
      name: 'konfirsClient',
      type: 'checkbox',
      label: 'Klijent Konfirsa',
      defaultValue: false,
      index: true,
      access: { create: adminFieldOnly, update: adminFieldOnly },
      admin: {
        description:
          'Firma kojoj Konfirs vodi poslovne knjige. Otvara posebne cene, Bazu znanja za jednu osobu i dokumente bez ograničenja. Kada se skine, pristup traje još 30 dana i osoba dobija poruku.',
      },
    },
    {
      name: 'clientByPib',
      type: 'ui',
      admin: {
        condition: (data) => Boolean(data?.pib),
        components: { Field: '@/payload/components/client-by-pib#ClientByPib' },
      },
    },
    dayOnlyField({
      name: 'clientUntil',
      label: 'Pristup klijenta traje do',
      access: { create: adminFieldOnly, update: adminFieldOnly },
      admin: {
        readOnly: true,
        condition: (data) => Boolean(data?.clientUntil),
      },
    }),
    {
      name: 'customerType',
      type: 'select',
      required: true,
      defaultValue: 'company',
      options: [
        { label: 'Firma', value: 'company' },
        { label: 'Fizičko lice', value: 'individual' },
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
      label: 'Šta se štampa na dokumentu o završetku',
      admin: {
        description:
          'Sertifikat govori šta je ova osoba uradila, pa mora da se slaže sa njom: glagol po rodu, ime po pismu kojim se piše.',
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
              'Pita se pri prijavi. Glagol se slaže sa osobom: „uspešno je završila” ili „uspešno je završio”.',
          },
        },
        {
          name: 'nameCyrl',
          type: 'text',
          admin: {
            description:
              'Samo za ime koje se ne preslovljava čisto, na primer strano. Prazno, ćirilična verzija se preslovljava.',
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
              'Koja jezička verzija se šalje na imejl adresu. Druge dve stoje na strani za proveru.',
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
      options: ROLES.map((role) => ({ label: ROLE_LABELS[role], value: role })),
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
        description: 'Za koje sajtove ovaj urednik sme da piše. Prazno znači za sve.',
      },
    },
    {
      type: 'collapsible',
      label: 'Vesti',
      fields: [
        { name: 'newsletter', type: 'checkbox', defaultValue: false },
        {
          name: 'newsletterConsentAt',
          type: 'date',
          admin: { readOnly: true, description: 'Upisuje se kada se prijava potvrdi iz poruke.' },
        },
        {
          name: 'newsletterToken',
          type: 'text',
          hidden: true,
          admin: { description: 'Potvrđuje prijavu i potpisuje link za odjavu jednim klikom.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Pregled naloga',
      fields: [
        {
          name: 'showDeadlines',
          label: 'Prikaži sledeći rok na Pregledu',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description:
              'Sledeća dva poreska roka iz Kalendara rokova stoje na Pregledu. Isključuje se iz „Moji podaci”.',
          },
        },
        {
          name: 'deadlineProfile',
          label: 'Profil za rokove',
          type: 'select',
          options: [
            { label: 'Paušalac', value: 'pausalac' },
            { label: 'Preduzetnik sa knjigama', value: 'preduzetnik-knjige' },
            { label: 'Društvo s ograničenom odgovornošću', value: 'doo' },
            { label: 'Poslodavac', value: 'employer' },
            { label: 'U sistemu PDV-a', value: 'vat' },
          ],
          admin: {
            description:
              'Koji rokovi stoje na Pregledu. Prazno, prikazuju se rokovi koji važe za sve.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Pristanak na praćenje',
      fields: [
        {
          name: 'eventTrackingConsent',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Podrazumevano nije štiklirano. Samo dok je uključeno čuvamo istoriju po osobi, a povlačenje pristanka tu istoriju briše.',
          },
        },
        { name: 'eventTrackingConsentAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Drugi faktor',
      admin: { initCollapsed: true },
      fields: [
        { name: 'totpSecret', type: 'text', hidden: true },
        {
          name: 'totpPendingSecret',
          type: 'text',
          hidden: true,
          admin: {
            description:
              'Nov ključ koji se podešava. Postojeći radi sve dok jedan kod ne dokaže da aplikacija ima ovaj.',
          },
        },
        {
          name: 'totpEnrolledAt',
          type: 'date',
          admin: {
            readOnly: true,
            description: 'Prazno znači da nalog nije do kraja podesio drugi faktor.',
          },
        },
        {
          name: 'totpLastStep',
          type: 'number',
          hidden: true,
          admin: {
            description:
              'Poslednji prihvaćen vremenski korak, da se kod ne bi mogao upotrebiti dvaput.',
          },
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
            description:
              'Zapamćen uređaj trideset dana ne traži kod. Zaposleni ga nikada ne dobijaju.',
          },
        },
      ],
    },
    acceptedTextsField(),
    {
      name: 'deletionRequestedAt',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
  hooks: {
    beforeLogin: [signInThroughOurFlow],
    beforeChange: [clientMarkMoved],
    afterChange: [clientMarkSaid],
  },
};
