import { EVENT_MONTHS, SEARCH_MONTHS } from '@/lib/legal/values';
import { isWhatsAppLink } from '@/lib/whatsapp';
import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { INQUIRY_MONTHS } from '@/lib/leads/retention';
import { NETWORKS } from '@/lib/networks';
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
      admin: { description: 'Prikazuje se ispod natpisa gde ima mesta.' },
    },
    {
      name: 'covers',
      type: 'text' as const,
      admin: {
        description:
          'Još adresa koje pripadaju ovoj stavci, odvojene zarezom. Stavka se označava kao tekuća i na njima. Na primer, „Znanje” pokriva /blog, pa je i tekst na blogu pod Znanjem.',
      },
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
  label: 'Podešavanja sajtova',
  admin: { group: 'Podešavanja' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'whatsapp',
      label: 'WhatsApp veza',
      type: 'text',
      validate: (value: unknown) =>
        !value || isWhatsAppLink(value) ? true : 'Veza počinje sa https://wa.me/',
      admin: {
        description:
          'Cela veza, https://wa.me/... Dok je prazno, WhatsApp se na sajtovima nigde ne pominje. Kada je upisana, pojavljuje se kao drugo, tiše dugme uz obrazac za kontakt i upit, u podnožju, posle poslatog obrasca i u poruci sa potvrdom, a strana o privatnosti dobija pasus o tome. Broj se nigde ne ispisuje.',
      },
    },
    {
      name: 'networks',
      type: 'array',
      label: 'Mreže',
      labels: { singular: 'Mreža', plural: 'Mreže' },
      maxRows: 8,
      admin: {
        components: { RowLabel: '@/payload/components/row-label#LinkRow' },
        description:
          'Zvanične strane firme na drugim mestima. Upisuju se jednom: stoje u podnožju svih sajtova, a Google po njima zna da je to ista firma. Dok je prazno, ne prikazuje se ništa.',
      },
      fields: [
        {
          name: 'network',
          type: 'select',
          label: 'Mreža',
          required: true,
          options: Object.entries(NETWORKS).map(([value, label]) => ({ label, value })),
        },
        {
          name: 'url',
          type: 'text',
          label: 'Adresa',
          required: true,
          validate: (value: unknown) =>
            typeof value === 'string' && /^https:\/\/\S+\.\S+/.test(value)
              ? true
              : 'Cela adresa, počinje sa https://',
        },
      ],
    },
    {
      name: 'inquiryMonths',
      type: 'number',
      label: 'Koliko meseci se čuva upit koji nije postao posao',
      required: true,
      defaultValue: INQUIRY_MONTHS,
      min: 1,
      max: 60,
      admin: {
        description:
          'Računa se od poslednje poruke. Posle toga se upit briše sam, sa fajlovima, osim ako je označen kao „Dobijen”. Isti broj piše na strani o podacima i ispod obrazaca.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'searchMonths',
          label: 'Koliko meseci se čuvaju pitanja iz pretrage',
          type: 'number',
          defaultValue: SEARCH_MONTHS,
          min: 1,
          max: 60,
          admin: {
            width: '50%',
            description: 'Bez podatka ko je pitao. Posle toga se brišu sama.',
          },
        },
        {
          name: 'eventMonths',
          label: 'Koliko meseci se čuva šta je prijavljeni čitalac otvarao',
          type: 'number',
          defaultValue: EVENT_MONTHS,
          min: 1,
          max: 60,
          admin: {
            width: '50%',
            description:
              'Samo za one koji su pratnju uključili u svom nalogu. Kada je isključe, briše se odmah.',
          },
        },
      ],
    },
    {
      name: 'sites',
      type: 'array',
      labels: { singular: 'Sajt', plural: 'Sajtovi' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#SiteRow' },
        initCollapsed: true,
      },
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
          admin: {
            components: { RowLabel: '@/payload/components/row-label#LinkRow' },
          },
          label: 'Navigacija u zaglavlju',
          maxRows: 7,
          ...navItem,
        },
        {
          name: 'footerColumns',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#LinkRow' },
          },
          label: 'Kolone u futeru',
          maxRows: 4,
          fields: [
            { name: 'heading', type: 'text', localized: true, required: true },
            {
              name: 'links',
              type: 'array',
              // Ten, because round 7c put the price list of additional
              // services in that column and it already held nine. Past about
              // ten a footer column stops being a list and becomes a page.
              maxRows: 12,
              ...navItem,
            },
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
              admin: {
                description:
                  'Jedna rečenica ispod podataka o firmi: kako i kada odgovaramo. Ne pominjite šta nemamo.',
              },
            },
          ],
        },
        { name: 'defaultOgImage', type: 'upload', relationTo: 'media' },
        {
          // The blog, the calendar and the other pages that code draws have
          // no row of their own, so their words for Google live here.
          name: 'routeWords',
          type: 'array',
          labels: { singular: 'Strana', plural: 'Strane' },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/payload/components/row-label#PathRow' },
            description:
              'Blog, kalendar rokova, šifarnici i slične strane. Umesto {godina} upisuje se godina na koju se strana odnosi.',
          },
          fields: [
            { name: 'path', type: 'text', required: true },
            { name: 'title', type: 'text', localized: true, maxLength: 70 },
            { name: 'description', type: 'textarea', localized: true, maxLength: 180 },
          ],
        },
        {
          name: 'announcement',
          type: 'group',
          label: 'Traka sa obaveštenjem',
          fields: [
            { name: 'enabled', type: 'checkbox', defaultValue: false },
            { name: 'text', type: 'text', localized: true },
            { name: 'href', type: 'text' },
            {
              name: 'until',
              type: 'date',
              admin: { description: 'Traka sama nestaje posle ovog datuma.' },
            },
          ],
        },
        {
          name: 'commandPalette',
          label: 'Brza pretraga na Ctrl+K',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Dodaje lupu u zaglavlje i otvara polje preko strane na Ctrl+K. Podrazumevano je isključeno, jer obećava da kutijica zna ceo sajt. Uključite ga kad pretraga pređe 90 % na radnom skupu i 85 % na kontrolnim pitanjima.',
          },
        },
        {
          name: 'primaryCta',
          type: 'group',
          label: 'Radnja zbog koje ovaj sajt postoji',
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
