import type { CollectionConfig } from 'payload';
import { createHash } from 'node:crypto';
import { adminOnly, anyone, editorOrAdmin } from '../access';
import { PROGRAM_DIR } from '../upload-dirs';
import { searchFields } from '../fields/search';

/**
 * The programs Konfirs and Liro publish, and the builds of each one.
 *
 * Three collections, because the three things change at different rates. A
 * program is written once and edited rarely. A release happens whenever
 * there is a new version. A file is uploaded per platform, and the server
 * works out its size and its SHA-256 itself, because a checksum somebody
 * types by hand is a checksum nobody can trust.
 *
 * Nothing here is committed to the programs' own repositories, and nothing
 * here assumes a program is ours: a build can also be pointed at a GitHub
 * release by its address.
 */

export const PROGRAM_BRANDS = ['konfirs', 'liro'] as const;
export const PROGRAM_LICENCES = ['open-source', 'free', 'commercial'] as const;
export const RELEASE_CHANNELS = ['stable', 'beta'] as const;
export const PLATFORMS = ['windows', 'macos', 'linux'] as const;
export const ARCHITECTURES = ['x64', 'arm64', 'universal'] as const;
export const FORMATS = ['exe', 'msi', 'dmg', 'appimage', 'deb', 'rpm', 'zip'] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: { singular: 'Program', plural: 'Programi' },
  admin: {
    group: 'Programi',
    useAsTitle: 'name',
    defaultColumns: ['name', 'brand', 'licenceKind', '_status'],
    description:
      'Programi koje objavljujemo: Liro Bridge, Liro Folio i ono što dođe posle njih. Strana /programi se pravi od ovoga.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  versions: { drafts: true },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'brand',
      type: 'select',
      required: true,
      defaultValue: 'liro',
      options: [
        { label: 'Konfirs', value: 'konfirs' },
        { label: 'Liro', value: 'liro' },
      ],
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Neobavezno. Liro Folio nema znak i piše se kao tekst, i to je u redu: izmišljen znak je gori od nikakvog.',
      },
    },
    { name: 'summary', type: 'textarea', required: true, localized: true },
    { name: 'description', type: 'richText', localized: true },
    {
      name: 'screenshots',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text', localized: true },
      ],
    },
    {
      type: 'collapsible',
      label: 'Licenca',
      fields: [
        {
          name: 'licenceKind',
          type: 'select',
          required: true,
          defaultValue: 'free',
          options: [
            { label: 'Otvoren kod', value: 'open-source' },
            { label: 'Besplatan', value: 'free' },
            { label: 'Komercijalan', value: 'commercial' },
          ],
        },
        {
          name: 'spdx',
          type: 'text',
          admin: {
            condition: (_d, siblings) => siblings?.licenceKind === 'open-source',
            description: 'Oznaka licence po SPDX-u, onako kako je zapisana u samom projektu.',
          },
        },
        {
          name: 'sourceUrl',
          type: 'text',
          admin: { condition: (_d, siblings) => siblings?.licenceKind === 'open-source' },
        },
      ],
    },
    { name: 'requirements', type: 'textarea', localized: true },
    { name: 'docsUrl', type: 'text' },
    { name: 'changelogUrl', type: 'text' },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Manji broj ide napred.' },
    },
    searchFields(),
  ],
};

export const Releases: CollectionConfig = {
  slug: 'releases',
  labels: { singular: 'Izdanje', plural: 'Izdanja' },
  admin: {
    group: 'Programi',
    useAsTitle: 'version',
    defaultColumns: ['version', 'program', 'channel', 'releasedOn'],
    description: 'Jedna verzija jednog programa, sa fajlovima po platformi.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  fields: [
    { name: 'program', type: 'relationship', relationTo: 'programs', required: true, index: true },
    {
      name: 'version',
      type: 'text',
      required: true,
      admin: { description: 'Po semveru: 1.4.0, 2.0.0-beta.1.' },
    },
    { name: 'releasedOn', type: 'date', required: true },
    {
      name: 'channel',
      type: 'select',
      required: true,
      defaultValue: 'stable',
      options: [
        { label: 'Stabilno', value: 'stable' },
        { label: 'Beta', value: 'beta' },
      ],
    },
    { name: 'notes', type: 'richText', localized: true },
    {
      name: 'files',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: PLATFORMS.map((value) => ({ label: PLATFORM_LABELS[value], value })),
        },
        {
          name: 'architecture',
          type: 'select',
          required: true,
          defaultValue: 'x64',
          options: [
            { label: 'x64', value: 'x64' },
            { label: 'arm64', value: 'arm64' },
            { label: 'Univerzalno', value: 'universal' },
          ],
        },
        {
          name: 'format',
          type: 'select',
          required: true,
          options: FORMATS.map((value) => ({ label: value.toUpperCase(), value })),
        },
        {
          name: 'file',
          type: 'relationship',
          relationTo: 'programFiles',
          admin: { description: 'Otpremljen fajl. Ostavite prazno ako stoji na drugoj adresi.' },
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            description:
              'Adresa izdanja na GitHubu, kada fajl ne otpremamo kod sebe. Tada otisak upišite ručno, onakav kakav GitHub prikazuje.',
          },
        },
        {
          name: 'sha256',
          type: 'text',
          admin: {
            description:
              'Za otpremljen fajl ga računa server. Za adresu ga prepišite iz izdanja, da bi posetilac imao šta da uporedi.',
          },
        },
        {
          name: 'bytes',
          type: 'number',
          admin: { description: 'Za otpremljen fajl ga upisuje server.' },
        },
        {
          name: 'codeSigned',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Isključeno, na strani piše da će Windows ili macOS upozoriti i kako se proverava otisak. To je istina koju je bolje reći unapred.',
          },
        },
        {
          name: 'downloads',
          type: 'number',
          defaultValue: 0,
          admin: { readOnly: true, description: 'Broj preuzimanja. Ne čuvamo ni adresu ni nalog.' },
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // The size and the checksum of an uploaded build are read off the
        // file itself. A checksum typed by hand is a checksum nobody can
        // check, and this is the one number a careful person does check.
        const files = Array.isArray(data.files) ? (data.files as Record<string, unknown>[]) : [];
        for (const entry of files) {
          const id = entry.file;
          if (id === null || id === undefined || typeof id === 'object') continue;
          const stored = (await req.payload
            .findByID({ collection: 'programFiles', id: id as number, depth: 0 })
            .catch(() => null)) as { filename?: string; filesize?: number } | null;
          if (!stored?.filename) continue;
          entry.bytes = stored.filesize ?? entry.bytes;
          const { readFile } = await import('node:fs/promises');
          const path = await import('node:path');
          const bytes = await readFile(path.join(PROGRAM_DIR, stored.filename)).catch(() => null);
          if (bytes) entry.sha256 = createHash('sha256').update(bytes).digest('hex');
        }
        return data;
      },
    ],
  },
};

/** The build files themselves, which can be hundreds of megabytes. */
export const ProgramFiles: CollectionConfig = {
  slug: 'programFiles',
  labels: { singular: 'Fajl programa', plural: 'Fajlovi programa' },
  admin: {
    group: 'Programi',
    useAsTitle: 'filename',
    description: 'Instalacije. Služe se preko /api/programi, sa podrškom za nastavak preuzimanja.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  upload: { staticDir: PROGRAM_DIR, disableLocalStorage: false },
  fields: [{ name: 'note', type: 'text' }],
};
