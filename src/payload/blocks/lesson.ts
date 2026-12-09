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
    admin: { description: 'Shown under it. Leave empty if the picture says it itself.' },
  };
}

export const LessonText: Block = {
  slug: 'lessonText',
  labels: { singular: 'Text', plural: 'Text' },
  interfaceName: 'LessonTextBlock',
  fields: [
    {
      name: 'body',
      type: 'richText',
      required: true,
      localized: true,
      admin: { description: 'Headings, lists and tables. The body of the lesson.' },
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
        { label: 'Example', value: 'example' },
      ],
    },
    { name: 'title', type: 'text', localized: true },
    { name: 'body', type: 'richText', required: true, localized: true },
  ],
};

export const LessonImage: Block = {
  slug: 'lessonImage',
  labels: { singular: 'Image or gallery', plural: 'Images' },
  interfaceName: 'LessonImageBlock',
  fields: [
    {
      name: 'items',
      type: 'array',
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
          admin: { description: 'What the picture shows, for a reader who cannot see it.' },
        },
      ],
    },
    {
      name: 'layout',
      type: 'select',
      required: true,
      defaultValue: 'single',
      options: [
        { label: 'One, full width', value: 'single' },
        { label: 'Side by side', value: 'grid' },
      ],
    },
  ],
};

export const LessonAnimation: Block = {
  slug: 'lessonAnimation',
  labels: { singular: 'Animation', plural: 'Animations' },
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
        { label: 'Looping video (.mp4 or .webm)', value: 'video' },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'academyFiles',
      required: true,
      admin: {
        description:
          'The animation itself. Lottie and Rive play inline; a video loops with no sound and no controls.',
      },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'A still frame. Shown while the animation loads and instead of it when the reader has asked their system for less motion.',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description:
          'What the animation shows. Required: it is the only text a screen reader gets.',
      },
    },
    captionField(),
    {
      name: 'loop',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Off plays it once, with a button to play it again.' },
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
          'The id in the video library. Uploading from here fills it in; it can also be pasted.',
      },
    },
    { name: 'title', type: 'text', localized: true },
    {
      name: 'durationSeconds',
      type: 'number',
      min: 0,
      admin: { description: 'Used for the progress figure. Filled in by the upload.' },
    },
    {
      name: 'chapters',
      type: 'array',
      labels: { singular: 'Chapter', plural: 'Chapters' },
      fields: [
        {
          name: 'at',
          type: 'number',
          required: true,
          min: 0,
          admin: { description: 'Seconds from the start.' },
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
          'The spoken text, written out. It is shown under the player and it is what search finds.',
      },
    },
    {
      name: 'countsForCompletion',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'On, the lesson counts as done when this video is watched to ninety per cent. Off, the reader marks the lesson done themselves.',
      },
    },
  ],
};

export const LessonFile: Block = {
  slug: 'lessonFile',
  labels: { singular: 'File to download', plural: 'Files' },
  interfaceName: 'LessonFileBlock',
  fields: [
    { name: 'file', type: 'upload', relationTo: 'academyFiles', required: true },
    { name: 'label', type: 'text', required: true, localized: true },
    { name: 'note', type: 'text', localized: true },
  ],
};

export const LessonCheck: Block = {
  slug: 'lessonCheck',
  labels: { singular: 'Check', plural: 'Checks' },
  interfaceName: 'LessonCheckBlock',
  admin: { group: 'Interactive' },
  fields: [
    {
      name: 'prompt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'A question to think about. It is not graded and nothing is recorded.',
      },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'single',
      options: [
        { label: 'One right answer', value: 'single' },
        { label: 'Several right answers', value: 'multiple' },
      ],
    },
    {
      name: 'options',
      type: 'array',
      minRows: 2,
      required: true,
      fields: [
        { name: 'text', type: 'text', required: true, localized: true },
        { name: 'correct', type: 'checkbox', defaultValue: false },
        {
          name: 'feedback',
          type: 'text',
          localized: true,
          admin: { description: 'Shown the moment this answer is chosen.' },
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
  labels: { singular: 'Live session', plural: 'Live sessions' },
  interfaceName: 'LessonLiveSessionBlock',
  fields: [
    {
      name: 'session',
      type: 'relationship',
      relationTo: 'liveSessions',
      required: true,
      admin: {
        description:
          'The session this lesson is about. The join link lives on it, and so does the attendance list.',
      },
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'What to prepare, what to bring.' },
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
