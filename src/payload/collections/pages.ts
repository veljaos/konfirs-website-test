import type { CollectionConfig } from 'payload';
import { anyone, editorForTheirSites, publishedOrStaff } from '../access';
import { seoField, siteField, slugField, placeholderField } from '../fields/common';
import { pageBlocks } from '../blocks';
import { reservedSlug } from '../hooks/reserved-slug';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate';
import { noPlaceholderWhenPublished } from '../hooks/publish-guards';
import { searchFields } from '../fields/search';

/**
 * Every marketing page is one of these: a site, a slug and a list of
 * sections. Reordering, adding or removing a section is an editor's job and
 * needs no deployment. The only pages written in code are the system ones:
 * the account area, search, the calculator runtime and the templates that
 * render posts, glossary terms and industries.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Strana', plural: 'Strane' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'site', '_status', 'placeholderNote', 'updatedAt'],
    livePreview: {
      url: ({ data }) => {
        const slug = typeof data?.slug === 'string' ? data.slug : '';
        return `/api/preview?collection=pages&slug=${encodeURIComponent(slug)}&site=${String(data?.site ?? 'www')}`;
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: ({ req }) => {
      const roles = (req.user as { roles?: string[] } | null)?.roles ?? [];
      if (roles.includes('admin') || roles.includes('editor')) return true;
      return publishedOrStaff({ req } as Parameters<typeof publishedOrStaff>[0]);
    },
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
    readVersions: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [reservedSlug, uniqueSlugPerSiteAndLocale('pages'), noPlaceholderWhenPublished],
    afterChange: [revalidateAfterChange('pages'), indexOnChange],
    afterDelete: [revalidateAfterDelete('pages'), dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    {
      // Per language, unlike `placeholderNote`: a page can be finished in
      // Serbian and still be a draft translation in English. Shown in the
      // admin only, never to a visitor.
      name: 'reviewNote',
      type: 'text',
      localized: true,
      admin: {
        position: 'sidebar',
        description:
          'Šta je još otvoreno na ovom jeziku. Prevod koji niko nije pročitao to ovde i kaže.',
      },
    },
    {
      /*
       * Some pages must not go live half written.
       *
       * The rule on this site is that an unwritten line stays in the
       * document and is dropped before a visitor sees it, which is right
       * for a service page: the sections that are written carry it. Two
       * kinds of page cannot work that way. A page of business rules with
       * no rules in it misleads whoever opens it, and a guide whose
       * sections are all empty is a promise with nothing behind it. For
       * those, the seed ticks this box and leaves the page a draft, and
       * publishing is refused until the last marker is gone.
       */
      name: 'holdUntilWritten',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Dok je štiklirano, strana ne može da se objavi sve dok u sekcijama ima [PLACEHOLDER]. Za strane na kojima prazan tekst obmanjuje posetioca: pravna pravila i vodiči.',
      },
    },
    // Which version of a legal text this page shows. Written by the text.
    { name: 'legalVersion', type: 'number', index: true, admin: { hidden: true } },
    {
      // Localized, because a translation is not the same sections with other
      // words in them: an English page may carry fewer, and it has to be able
      // to. Without this, writing the English version overwrote the Serbian
      // one, since one set of rows would be shared by both languages.
      name: 'blocks',
      type: 'blocks',
      label: 'Sekcije',
      localized: true,
      minRows: 1,
      blocks: pageBlocks,
      admin: { initCollapsed: false },
    },
    seoField(),
    searchFields(),
  ],
};

export const pagesPublicRead = anyone;
