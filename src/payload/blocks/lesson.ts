import type { Block, Field } from 'payload';
import { EMBED_HOSTS } from '@/lib/academy/embeds';

/**
 * The blocks a lesson is written from.
 *
 * A lesson here is mostly reading: text, a drawing, a short animation, a
 * table, a note in the margin, a question to think about. Video is one block
 * among these and not the frame around them, which is why nothing in a lesson
 * depends on the video service being configured. A lesson with no video at
 * all is the normal lesson, and it publishes with no keys set anywhere.
 *
 * Every block carries its own copy, localized, so an English version of a
 * lesson is a translation rather than a second document.
 */

/** A caption, used by every block that shows something. */
function captionField(): Field {
  return {
    name: 'caption',
    type: 'text',
    localized: true,
    admin: { description: 'Stoji ispod slike. Ostavite prazno ako slika govori sama za sebe.' },
  };
}

export const LessonText: Block = {
  slug: 'lessonText',
  labels: { singular: 'Tekst', plural: 'Tekst' },
  interfaceName: 'LessonTextBlock',
  fields: [
    {
      name: 'body',
      type: 'richText',
      required: true,
      localized: true,
      admin: { description: 'Naslovi, spiskovi i tabele. Telo lekcije.' },
    },
  ],
};

export const LessonNote: Block = {
  slug: 'lessonNote',
  labels: { singular: 'Napomena', plural: 'Napomene' },
  interfaceName: 'LessonNoteBlock',
  fields: [
    {
      name: 'tone',
      type: 'select',
      required: true,
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Primer', value: 'example' },
      ],
    },
    { name: 'title', type: 'text', localized: true },
    { name: 'body', type: 'richText', required: true, localized: true },
  ],
};

export const LessonImage: Block = {
  slug: 'lessonImage',
  labels: { singular: 'Slika ili galerija', plural: 'Slike' },
  interfaceName: 'LessonImageBlock',
  fields: [
    {
      name: 'items',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 1,
      maxRows: 8,
      required: true,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        captionField(),
        {
          name: 'alt',
          type: 'text',
          localized: true,
          admin: { description: 'Šta slika prikazuje, za onoga ko je ne vidi.' },
        },
      ],
    },
    {
      name: 'layout',
      type: 'select',
      required: true,
      defaultValue: 'single',
      options: [
        { label: 'Jedna, preko cele širine', value: 'single' },
        { label: 'Jedna pored druge', value: 'grid' },
      ],
    },
  ],
};

export const LessonAnimation: Block = {
  slug: 'lessonAnimation',
  labels: { singular: 'Animacija', plural: 'Animacije' },
  interfaceName: 'LessonAnimationBlock',
  admin: {
    // The hint is here because the three formats behave differently and an
    // editor should not have to remember which is which.
    components: {},
  },
  fields: [
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'lottie',
      options: [
        { label: 'Lottie (.json)', value: 'lottie' },
        { label: 'Rive (.riv)', value: 'rive' },
        { label: 'Snimak u petlji (.mp4 ili .webm)', value: 'video' },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'academyFiles',
      required: true,
      admin: {
        description:
          'Sama animacija. Lottie i Rive se puštaju u strani; snimak ide u petlji, bez zvuka i bez dugmadi.',
      },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Nepokretna slika. Stoji dok se animacija učitava, i umesto nje kada je čitalac tražio od svog uređaja manje pokreta.',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description:
          'Šta animacija prikazuje. Obavezno: to je jedini tekst koji čitač ekrana dobije.',
      },
    },
    captionField(),
    {
      name: 'loop',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Isključeno je pušta jednom, uz dugme da se pusti ponovo.' },
    },
  ],
};

export const LessonVideo: Block = {
  slug: 'lessonVideo',
  labels: { singular: 'Video', plural: 'Video' },
  interfaceName: 'LessonVideoBlock',
  fields: [
    {
      name: 'videoId',
      type: 'text',
      required: true,
      admin: {
        description:
          'Oznaka u video biblioteci. Otpremanje odavde je upisuje samo, a može i da se nalepi.',
      },
    },
    { name: 'title', type: 'text', localized: true },
    {
      name: 'durationSeconds',
      type: 'number',
      min: 0,
      admin: { description: 'Koristi se za procenat napretka. Upisuje ga otpremanje.' },
    },
    {
      name: 'chapters',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      labels: { singular: 'Chapter', plural: 'Chapters' },
      fields: [
        {
          name: 'at',
          type: 'number',
          required: true,
          min: 0,
          admin: { description: 'Sekundi od početka.' },
        },
        { name: 'title', type: 'text', required: true, localized: true },
      ],
    },
    {
      name: 'transcript',
      type: 'textarea',
      localized: true,
      admin: {
        description:
          'Izgovoreni tekst, ispisan. Stoji ispod plejera i po njemu pretraga pronalazi lekciju.',
      },
    },
    {
      name: 'countsForCompletion',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Uključeno, lekcija je završena kada se snimak odgleda do devedeset odsto. Isključeno, polaznik je sam označava kao završenu.',
      },
    },
  ],
};

export const LessonFile: Block = {
  slug: 'lessonFile',
  labels: { singular: 'Fajl za preuzimanje', plural: 'Fajlovi' },
  interfaceName: 'LessonFileBlock',
  fields: [
    { name: 'file', type: 'upload', relationTo: 'academyFiles', required: true },
    { name: 'label', type: 'text', required: true, localized: true },
    { name: 'note', type: 'text', localized: true },
  ],
};

export const LessonCheck: Block = {
  slug: 'lessonCheck',
  labels: { singular: 'Provera razumevanja', plural: 'Provere razumevanja' },
  interfaceName: 'LessonCheckBlock',
  admin: { group: 'Interactive' },
  fields: [
    {
      name: 'prompt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'Pitanje za razmišljanje. Ne ocenjuje se i ništa se ne beleži.',
      },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'single',
      options: [
        { label: 'Jedan tačan odgovor', value: 'single' },
        { label: 'Više tačnih odgovora', value: 'multiple' },
      ],
    },
    {
      name: 'options',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      minRows: 2,
      required: true,
      fields: [
        { name: 'text', type: 'text', required: true, localized: true },
        { name: 'correct', type: 'checkbox', defaultValue: false },
        {
          name: 'feedback',
          type: 'text',
          localized: true,
          admin: { description: 'Prikazuje se čim se izabere ovaj odgovor.' },
        },
      ],
    },
  ],
};

export const LessonFlashcards: Block = {
  slug: 'lessonFlashcards',
  labels: { singular: 'Flashcards', plural: 'Flashcards' },
  interfaceName: 'LessonFlashcardsBlock',
  admin: { group: 'Interactive' },
  fields: [
    { name: 'title', type: 'text', localized: true },
    {
      name: 'cards',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 1,
      required: true,
      fields: [
        { name: 'front', type: 'text', required: true, localized: true },
        { name: 'back', type: 'textarea', required: true, localized: true },
      ],
    },
  ],
};

export const LessonEmbed: Block = {
  slug: 'lessonEmbed',
  labels: { singular: 'Embed', plural: 'Embeds' },
  interfaceName: 'LessonEmbedBlock',
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      admin: {
        description: `Only these hosts are allowed: ${EMBED_HOSTS.join(', ')}. Anything else is refused on save.`,
      },
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !value.trim()) return 'An address is needed.';
        let host = '';
        try {
          host = new URL(value).hostname.toLowerCase().replace(/^www\./, '');
        } catch {
          return 'That is not a full address.';
        }
        return EMBED_HOSTS.includes(host as never)
          ? true
          : `${host} is not on the allow-list: ${EMBED_HOSTS.join(', ')}.`;
      },
    },
    { name: 'title', type: 'text', required: true, localized: true },
    captionField(),
    {
      name: 'ratio',
      type: 'select',
      required: true,
      defaultValue: '16-9',
      options: [
        { label: '16:9', value: '16-9' },
        { label: '4:3', value: '4-3' },
        { label: 'Square', value: '1-1' },
      ],
    },
  ],
};

export const LessonLiveSession: Block = {
  slug: 'lessonLiveSession',
  labels: { singular: 'Živa sesija', plural: 'Žive sesije' },
  interfaceName: 'LessonLiveSessionBlock',
  fields: [
    {
      name: 'session',
      type: 'relationship',
      relationTo: 'liveSessions',
      required: true,
      admin: {
        description:
          'Sesija o kojoj je lekcija. Na njoj stoji veza za priključenje i spisak prisutnih.',
      },
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'Šta pripremiti i šta poneti.' },
    },
  ],
};

/** Every lesson block, in the order an editor meets them. */
export const LESSON_BLOCKS: Block[] = [
  LessonText,
  LessonImage,
  LessonAnimation,
  LessonNote,
  LessonCheck,
  LessonFlashcards,
  LessonFile,
  LessonEmbed,
  LessonVideo,
  LessonLiveSession,
];
