import type { Block, Field } from 'payload';
import { EMBED_HOSTS } from '@/lib/academy/embeds';
import { dayOnlyField } from '../fields/day';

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
      admin: {
        description:
          'Naslovi, spiskovi i tabele. Telo lekcije. Iznos koji se menja svake godine ne kucajte: upišite {{iznos:ključ}}, a sajt stavlja onaj koji važi na dan čitanja. Ključevi su na strani Vrednosti kroz vreme.',
      },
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
        { label: 'Napomena', value: 'info' },
        { label: 'Upozorenje', value: 'warning' },
        { label: 'Primer', value: 'example' },
        { label: 'Situacija', value: 'situation' },
        { label: 'Suprotan primer', value: 'counterexample' },
        { label: 'Česta greška', value: 'mistake' },
        { label: 'Šta da zapamtite', value: 'takeaway' },
        { label: 'Razmislite', value: 'reflection' },
      ],
      admin: { description: 'Određuje natpis i boju. Sadržaj je u svakoj isti.' },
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
      name: 'video',
      type: 'relationship',
      relationTo: 'lessonVideos',
      required: true,
      admin: {
        description: 'Snimak iz „Snimci lekcija”. Tu se otprema i tu mu se dodaju titlovi.',
      },
    },
    { name: 'title', type: 'text', localized: true },
    {
      name: 'chapters',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      labels: { singular: 'Poglavlje', plural: 'Poglavlja' },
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
      name: 'saysAmounts',
      label: 'U snimku se pominju iznosi koji se menjaju svake godine',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Ispod snimka tada piše: „Iznosi se menjaju iz godine u godinu.”',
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
          admin: {
            description: 'Zašto jeste ili nije tako. Bez ovoga lekcija ne može da se objavi.',
          },
        },
      ],
    },
  ],
};

export const LessonFlashcards: Block = {
  slug: 'lessonFlashcards',
  labels: { singular: 'Kartice za ponavljanje', plural: 'Kartice za ponavljanje' },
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
  labels: { singular: 'Ugrađen sadržaj', plural: 'Ugrađeni sadržaji' },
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
        if (typeof value !== 'string' || !value.trim()) return 'Upišite adresu.';
        let host = '';
        try {
          host = new URL(value).hostname.toLowerCase().replace(/^www\./, '');
        } catch {
          return 'To nije cela adresa.';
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
        { label: 'Kvadrat', value: '1-1' },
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

/** Questions from the bank, answered one by one and never recorded. */
export const LessonQuestions: Block = {
  slug: 'lessonQuestions',
  labels: { singular: 'Pitanja iz banke', plural: 'Pitanja iz banke' },
  interfaceName: 'LessonQuestionsBlock',
  fields: [
    { name: 'title', label: 'Naslov', type: 'text', localized: true },
    {
      name: 'questions',
      label: 'Baš ova pitanja',
      type: 'relationship',
      relationTo: 'questions',
      hasMany: true,
      filterOptions: { use: { equals: 'practice' } },
      admin: { description: 'Prazno: sama se biraju pitanja za vežbu za cilj ove lekcije.' },
    },
    {
      name: 'count',
      label: 'Najviše pitanja',
      type: 'number',
      min: 1,
      max: 10,
      defaultValue: 3,
      admin: { condition: (_, sibling) => !(sibling?.questions as unknown[] | undefined)?.length },
    },
  ],
};

/** An answer the learner gives before anything is explained. */
export const LessonCommit: Block = {
  slug: 'lessonCommit',
  labels: { singular: 'Odgovor pre objašnjenja', plural: 'Odgovori pre objašnjenja' },
  interfaceName: 'LessonCommitBlock',
  fields: [
    {
      name: 'prompt',
      label: 'Pitanje',
      type: 'textarea',
      required: true,
      localized: true,
      admin: { description: 'Ostatak lekcije se otvara tek kada polaznik odgovori.' },
    },
    {
      name: 'options',
      label: 'Ponuđeni odgovori',
      type: 'array',
      labels: { singular: 'Odgovor', plural: 'Odgovori' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description: 'Prazno: polaznik odgovara svojim rečima.',
      },
      fields: [
        { name: 'text', label: 'Odgovor', type: 'text', required: true, localized: true },
        {
          name: 'consequence',
          label: 'Šta bi se tada desilo',
          type: 'textarea',
          localized: true,
          admin: { description: 'Polaznik to vidi čim se opredeli.' },
        },
      ],
    },
  ],
};

export const LessonSteps: Block = {
  slug: 'lessonSteps',
  labels: { singular: 'Koraci', plural: 'Koraci' },
  interfaceName: 'LessonStepsBlock',
  fields: [
    { name: 'title', label: 'Naslov', type: 'text', localized: true },
    {
      name: 'video',
      label: 'Snimak uz korake',
      type: 'relationship',
      relationTo: 'lessonVideos',
      admin: { description: 'Nije obavezno. Pored svakog koraka stoji vreme na snimku.' },
    },
    {
      name: 'steps',
      label: 'Koraci',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Korak', plural: 'Koraci' },
      admin: { components: { RowLabel: '@/payload/components/row-label#CardRow' } },
      fields: [
        { name: 'title', label: 'Šta se radi', type: 'text', required: true, localized: true },
        { name: 'body', label: 'Kako', type: 'textarea', localized: true },
        { name: 'image', label: 'Slika ekrana', type: 'upload', relationTo: 'media' },
        { name: 'at', label: 'Sekunda na snimku', type: 'number', min: 0 },
        {
          name: 'onFail',
          label: 'Ako ne uspe',
          type: 'textarea',
          localized: true,
        },
      ],
    },
  ],
};

export const LessonBranch: Block = {
  slug: 'lessonBranch',
  labels: { singular: 'Izbor puta', plural: 'Izbori puta' },
  interfaceName: 'LessonBranchBlock',
  fields: [
    {
      name: 'prompt',
      label: 'Pitanje koje bira put',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Na primer: gde Vam je sertifikat?' },
    },
    {
      name: 'branches',
      label: 'Putevi',
      type: 'array',
      minRows: 2,
      maxRows: 5,
      required: true,
      labels: { singular: 'Put', plural: 'Putevi' },
      admin: { components: { RowLabel: '@/payload/components/row-label#CardRow' } },
      fields: [
        { name: 'label', label: 'Izbor', type: 'text', required: true, localized: true },
        { name: 'body', label: 'Šta tada važi', type: 'richText', required: true, localized: true },
        {
          name: 'lesson',
          label: 'Lekcija koja to objašnjava',
          type: 'relationship',
          relationTo: 'lessons',
        },
      ],
    },
  ],
};

export const LessonCase: Block = {
  slug: 'lessonCase',
  labels: { singular: 'Slučaj', plural: 'Slučajevi' },
  interfaceName: 'LessonCaseBlock',
  fields: [
    {
      name: 'case',
      label: 'Slučaj iz zbirke',
      type: 'relationship',
      relationTo: 'cases',
      required: true,
      admin: {
        description:
          'Rešen se čita. Delimičan i samostalan polaznik prvo reši svojim rečima, pa vidi rešenje.',
      },
    },
  ],
};

export const LessonCompare: Block = {
  slug: 'lessonCompare',
  labels: { singular: 'Staro i novo pravilo', plural: 'Stara i nova pravila' },
  interfaceName: 'LessonCompareBlock',
  fields: [
    { name: 'title', label: 'Naslov', type: 'text', localized: true },
    dayOnlyField({
      name: 'from',
      label: 'Novo pravilo važi od',
      required: true,
    }),
    {
      name: 'rows',
      label: 'Redovi',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Red', plural: 'Redovi' },
      admin: { components: { RowLabel: '@/payload/components/row-label#CardRow' } },
      fields: [
        { name: 'title', label: 'Na šta se odnosi', type: 'text', required: true, localized: true },
        { name: 'before', label: 'Do tada', type: 'textarea', required: true, localized: true },
        { name: 'now', label: 'Od tada', type: 'textarea', required: true, localized: true },
      ],
    },
  ],
};

export const LessonDocument: Block = {
  slug: 'lessonDocument',
  labels: { singular: 'Dokument koji se čita', plural: 'Dokumenti koji se čitaju' },
  interfaceName: 'LessonDocumentBlock',
  fields: [
    {
      name: 'file',
      label: 'Dokument',
      type: 'upload',
      relationTo: 'academyFiles',
      required: true,
      admin: { description: 'PDF ili slika, uvek sa podacima izmišljene firme.' },
    },
    { name: 'title', label: 'Naziv', type: 'text', required: true, localized: true },
    {
      name: 'alt',
      label: 'Šta na njemu piše',
      type: 'textarea',
      required: true,
      localized: true,
      admin: { description: 'Za onoga ko dokument ne vidi. Navedite sve što je važno za zadatak.' },
    },
  ],
};

export const LessonChecklist: Block = {
  slug: 'lessonChecklist',
  labels: { singular: 'Kontrolna lista', plural: 'Kontrolne liste' },
  interfaceName: 'LessonChecklistBlock',
  fields: [
    { name: 'title', label: 'Naslov', type: 'text', required: true, localized: true },
    {
      name: 'items',
      label: 'Stavke',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Stavka', plural: 'Stavke' },
      admin: { components: { RowLabel: '@/payload/components/row-label#TextRow' } },
      fields: [
        { name: 'text', label: 'Stavka', type: 'text', required: true, localized: true },
        {
          name: 'lesson',
          label: 'Lekcija koja to objašnjava',
          type: 'relationship',
          relationTo: 'lessons',
        },
      ],
    },
    {
      name: 'download',
      label: 'Fajl za štampu',
      type: 'upload',
      relationTo: 'academyFiles',
      admin: { description: 'Nije obavezno. Bez njega lista može da se odštampa iz lekcije.' },
    },
  ],
};

export const LessonLaw: Block = {
  slug: 'lessonLaw',
  labels: { singular: 'Izvor propisa', plural: 'Izvori propisa' },
  interfaceName: 'LessonLawBlock',
  fields: [
    {
      name: 'sources',
      label: 'Samo ovi izvori',
      type: 'relationship',
      relationTo: 'legalSources',
      hasMany: true,
      admin: { description: 'Prazno: svi izvori koji su upisani na lekciji.' },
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
  LessonQuestions,
  LessonCommit,
  LessonCase,
  LessonSteps,
  LessonBranch,
  LessonCompare,
  LessonDocument,
  LessonChecklist,
  LessonLaw,
];
