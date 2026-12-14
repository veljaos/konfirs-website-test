import type { CollectionConfig } from 'payload';
import { adminOnly, noOne, ownedByUser } from '../access';

/**
 * A passkey: one device, one key, one account.
 *
 * What is kept here is the public half and nothing else. The private key
 * never leaves the phone or the computer it was made on, and neither does
 * the fingerprint or the face that unlocks it: the device says "this person
 * is here" and signs a challenge, and that signature is all the server ever
 * sees.
 *
 * Nobody writes this collection through the API. The two routes under
 * /api/auth/passkey do, after they have checked a signature.
 */
export const Passkeys: CollectionConfig = {
  slug: 'passkeys',
  labels: { singular: 'Pristupni ključ', plural: 'Pristupni ključevi' },
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'user', 'lastUsedAt', 'createdAt'],
    description:
      'Otisak prsta, lice ili zaključan ekran, po uređaju. Tajni ključ nikada ne napušta uređaj.',
  },
  access: { read: ownedByUser('user'), create: noOne, update: noOne, delete: adminOnly },
  indexes: [{ fields: ['user'] }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'credentialId', type: 'text', required: true, unique: true, index: true },
    { name: 'publicKey', type: 'text', required: true },
    {
      name: 'counter',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: {
        description:
          'Brojač samog uređaja. Prijava koja prijavi manji broj od prethodnog se odbija: tako izgleda umnožen ključ.',
      },
    },
    { name: 'transports', type: 'text' },
    {
      name: 'backedUp',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Ključ se sinhronizuje u vlasnikov oblak, pa izgubljen telefon ne znači izgubljen pristup.',
      },
    },
    { name: 'deviceType', type: 'text' },
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'Kako osoba zove ovaj uređaj. Može to da promeni.' },
    },
    { name: 'lastUsedAt', type: 'date', admin: { readOnly: true } },
  ],
};

/**
 * A challenge, waiting for an answer.
 *
 * It lives on the server, is used once and expires after five minutes. A
 * challenge kept in a cookie would be a challenge the caller can choose,
 * and a challenge that can be replayed is not a challenge.
 */
export const WebauthnChallenges: CollectionConfig = {
  slug: 'webauthnChallenges',
  labels: { singular: 'Izazov', plural: 'Izazovi' },
  admin: { group: 'People', useAsTitle: 'challenge', hidden: true },
  access: { read: adminOnly, create: noOne, update: noOne, delete: adminOnly },
  fields: [
    { name: 'challenge', type: 'text', required: true, unique: true, index: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: [
        { label: 'Upis uređaja', value: 'registration' },
        { label: 'Prijava', value: 'authentication' },
      ],
    },
    { name: 'user', type: 'relationship', relationTo: 'users' },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
};
