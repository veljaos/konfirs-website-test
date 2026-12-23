import type { CollectionConfig } from 'payload';
import { APIError } from 'payload';
import { FilesVideoProvider } from '@/lib/academy/video/files';
import { editorOrAdmin } from '../../access';

/**
 * Written by the server and by nobody else. A form that was opened while a
 * recording was being worked on still holds "in progress", and saving a new
 * title from it must not put that back over "ready".
 */
const SERVER_ONLY = { create: () => false, update: () => false };

/**
 * The recordings a lesson plays.
 *
 * The row holds what a person needs to know about a recording; the file is
 * on the video volume, in a folder named by the row. It is not a Payload
 * upload, because Payload takes a file in one request and serves it through
 * Node, and a lecture is too large for either.
 */
export const LessonVideos: CollectionConfig = {
  slug: 'lessonVideos',
  labels: { singular: 'Snimak lekcije', plural: 'Snimci lekcija' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'state', 'durationSeconds', 'updatedAt'],
    description:
      'Prvo upišite naziv i sačuvajte, pa otpremite MP4. Snimak se zatim izabere u lekciji, u bloku Video.',
  },
  access: {
    read: editorOrAdmin,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: {
    beforeDelete: [
      async ({ id, req }) => {
        const used = await req.payload.find({
          collection: 'lessons',
          where: { 'body.video': { equals: id } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
          req,
        });
        const lesson = used.docs[0];
        if (lesson) {
          throw new APIError(
            `Ovaj snimak pušta lekcija „${lesson.title}”. Prvo ga sklonite iz nje.`,
            400,
            null,
            true,
          );
        }
      },
    ],
    afterDelete: [({ id }) => new FilesVideoProvider().remove(String(id))],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Za Vaš spisak. Polaznik vidi naslov iz lekcije.' },
    },
    {
      name: 'upload',
      type: 'ui',
      admin: { components: { Field: '@/payload/components/video-upload#VideoUpload' } },
    },
    {
      name: 'state',
      type: 'select',
      access: SERVER_ONLY,
      required: true,
      defaultValue: 'empty',
      index: true,
      options: [
        { label: 'Nema snimka', value: 'empty' },
        { label: 'Čeka obradu', value: 'waiting' },
        { label: 'Obrađuje se', value: 'working' },
        { label: 'Spreman', value: 'ready' },
        { label: 'Obrada nije uspela', value: 'failed' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'percent', type: 'number', access: SERVER_ONLY, admin: { hidden: true } },
    { name: 'problem', type: 'text', access: SERVER_ONLY, admin: { hidden: true } },
    {
      name: 'original',
      type: 'text',
      access: SERVER_ONLY,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'durationSeconds',
      type: 'number',
      access: SERVER_ONLY,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'dimensions',
      type: 'text',
      access: SERVER_ONLY,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'bytes',
      type: 'number',
      access: SERVER_ONLY,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'bunnyId',
      type: 'text',
      admin: {
        position: 'sidebar',
        condition: () => process.env.KONFIRS_VIDEO_PROVIDER === 'bunny',
        description: 'Oznaka istog snimka u Bunny biblioteci. Pušta se odatle.',
      },
    },
  ],
};
