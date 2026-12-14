import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, anyone, editorOrAdmin } from '../access';

const navItem = {
  fields: [
    { name: 'label', type: 'text' as const, localized: true, required: true },
    { name: 'href', type: 'text' as const, required: true },
    {
      name: 'description',
      type: 'text' as const,
      localized: true,
      admin: { description: 'Shown under the label where there is room for it.' },
    },
  ],
};

/**
 * The editable chrome of each host: its navigation, its footer, its contact
 * line, its announcement bar. One global holds a row per host, so an editor
 * sees all five in one place and the shell reads whichever it is rendering.
 *
 * Structural facts about a host, the ones code needs before it can reach the
 * database, are in lib/site.ts instead.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  hooks: { afterChange: [logGlobalChanges('siteSettings')] },
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'sites',
      type: 'array',
      labels: { singular: 'Host', plural: 'Hosts' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'site',
          type: 'select',
          required: true,
          options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
        },
        { name: 'tagline', type: 'text', localized: true },
        {
          name: 'nav',
          type: 'array',
          label: 'Header navigation',
          maxRows: 7,
          ...navItem,
        },
        {
          name: 'footerColumns',
          type: 'array',
          label: 'Footer columns',
          maxRows: 4,
          fields: [
            { name: 'heading', type: 'text', localized: true, required: true },
            { name: 'links', type: 'array', maxRows: 8, ...navItem },
          ],
        },
        {
          name: 'contact',
          type: 'group',
          fields: [
            { name: 'email', type: 'email', required: true, defaultValue: 'office@konfirs.com' },
            { name: 'companyName', type: 'text', defaultValue: 'Konfirs d.o.o. Beograd' },
            { name: 'address', type: 'text' },
            { name: 'pib', type: 'text' },
            { name: 'mb', type: 'text', label: 'Matični broj' },
            {
              name: 'note',
              type: 'text',
              localized: true,
              admin: { description: 'Why there is no telephone number. One honest sentence.' },
            },
          ],
        },
        {
          name: 'social',
          type: 'array',
          maxRows: 5,
          fields: [
            {
              name: 'network',
              type: 'select',
              required: true,
              options: [
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'GitHub', value: 'github' },
                { label: 'YouTube', value: 'youtube' },
              ],
            },
            { name: 'url', type: 'text', required: true },
          ],
        },
        { name: 'defaultOgImage', type: 'upload', relationTo: 'media' },
        {
          name: 'announcement',
          type: 'group',
          label: 'Announcement bar',
          fields: [
            { name: 'enabled', type: 'checkbox', defaultValue: false },
            { name: 'text', type: 'text', localized: true },
            { name: 'href', type: 'text' },
            {
              name: 'until',
              type: 'date',
              admin: { description: 'The bar disappears by itself after this date.' },
            },
          ],
        },
        {
          name: 'primaryCta',
          type: 'group',
          label: 'The action this host exists to cause',
          fields: [
            { name: 'label', type: 'text', localized: true },
            { name: 'href', type: 'text' },
          ],
        },
      ],
    },
  ],
};

export const siteSettingsAdminOnly = adminOnly;
