import type { CollectionConfig } from 'payload';
import { LEAD_KINDS, LEAD_STATUSES } from '@/lib/forms/kinds';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, anyone, editorOrAdmin, ownedByUser } from '../access';

/**
 * Everything a visitor sends arrives here. There is no telephone field, and
 * there never will be: contact is written, so a lead carries an e-mail
 * address and the documents that let us answer properly in one go.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    group: 'People',
    useAsTitle: 'email',
    defaultColumns: ['kind', 'company', 'email', 'status', 'createdAt'],
    description: 'Questionnaires, questions and signups. Answered in writing, within 24 hours.',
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
      options: LEAD_KINDS.map((kind) => ({ label: kind, value: kind })),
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
      label: 'Answers',
      admin: {
        description:
          'The questionnaire as it was answered. Shown as a readable sheet in the lead view.',
      },
    },
    { name: 'files', type: 'relationship', relationTo: 'privateUploads', hasMany: true },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: {
        description: 'Set when the sender was signed in, so they see it under their own inquiries.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: LEAD_STATUSES.map((status) => ({ label: status, value: status })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    { name: 'answeredAt', type: 'date', admin: { position: 'sidebar' } },
    {
      // Akademija's waitlist. An `academy-interest` lead is written to once,
      // when a training is published; the date is what stops a second
      // publish of the same training from sending the message again.
      name: 'academyNotifiedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Set when this address was told that a training opened.',
      },
    },
    { name: 'closedAt', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    {
      type: 'collapsible',
      label: 'Where it came from',
      admin: { initCollapsed: true },
      fields: [
        { name: 'sourceUrl', type: 'text' },
        { name: 'utm', type: 'json' },
        { name: 'consentAt', type: 'date', required: true },
        { name: 'newsletterOptIn', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
};
