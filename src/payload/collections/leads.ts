import { acceptedTextsField } from '../fields/accepted-texts';
import type { CollectionConfig } from 'payload';
import { LEAD_KIND_META, LEAD_KINDS, LEAD_STATUS_LABELS, LEAD_STATUSES } from '@/lib/forms/kinds';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, anyone, editorOrAdmin, ownedByUser } from '../access';

/**
 * Everything a visitor sends arrives here. There is no telephone field, and
 * there never will be: contact is written, so a lead carries an e-mail
 * address and the documents that let us answer properly in one go.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Upit', plural: 'Upiti' },
  admin: {
    group: 'Ljudi',
    useAsTitle: 'email',
    defaultColumns: ['kind', 'company', 'email', 'status', 'createdAt'],
    description: 'Upitnici, pitanja i prijave. Odgovaramo pisano, u roku od 24 sata.',
  },
  access: {
    create: anyone,
    read: ({ req }) => {
      const roles = (req.user as { roles?: string[] } | null)?.roles ?? [];
      if (roles.includes('admin') || roles.includes('editor')) return true;
      return ownedByUser('user')({ req } as Parameters<typeof anyone>[0]);
    },
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      index: true,
      options: LEAD_KINDS.map((kind) => ({ label: LEAD_KIND_META[kind].label, value: kind })),
    },
    {
      name: 'site',
      type: 'select',
      required: true,
      defaultValue: 'www',
      index: true,
      options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', required: true, index: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'company', type: 'text', admin: { width: '60%' } },
        { name: 'pib', type: 'text', admin: { width: '40%' } },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'payload',
      type: 'json',
      label: 'Odgovori',
      admin: {
        components: { Field: '@/payload/components/lead-answers#LeadAnswers' },
      },
    },
    { name: 'files', type: 'relationship', relationTo: 'privateUploads', hasMany: true },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: {
        description: 'Upisuje se kada je pošiljalac bio prijavljen, da bi upit video među svojima.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: LEAD_STATUSES.map((status) => ({
        label: LEAD_STATUS_LABELS[status],
        value: status,
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'answeredAt',
      type: 'date',
      label: 'Poslednja poruka',
      admin: {
        position: 'sidebar',
        description:
          'Dan kada je poslednji put neko pisao. Od njega teče rok čuvanja upita koji nije postao posao, pa ga pomerite ako se prepiska nastavi.',
      },
    },
    {
      // Akademija's waitlist. An `academy-interest` lead is written to once,
      // when a training is published; the date is what stops a second
      // publish of the same training from sending the message again.
      name: 'academyNotifiedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Upisuje se kada je ova adresa obaveštena da je obuka otvorena.',
      },
    },
    { name: 'closedAt', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    {
      type: 'collapsible',
      label: 'Odakle je stiglo',
      admin: { initCollapsed: true },
      fields: [
        { name: 'sourceUrl', type: 'text' },
        { name: 'utm', type: 'json' },
        { name: 'consentAt', type: 'date', required: true },
        acceptedTextsField({
          description: 'Koja verzija politike privatnosti je važila kada je poslato.',
        }),
        { name: 'newsletterOptIn', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
};
