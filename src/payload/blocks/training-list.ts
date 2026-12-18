import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/**
 * Trainings on a page.
 *
 * The Akademija home is a page of blocks like any other, so the one thing it
 * is about, the trainings, has to be a block too. Before this it described
 * trainings in prose and linked to the catalogue, and a visitor had to click
 * before seeing a single course.
 *
 * The list is the same card the catalogue uses, so a training looks the same
 * wherever it is shown, and it reads from the published trainings rather than
 * from anything an editor copies in by hand.
 */
export const TrainingList: Block = {
  slug: 'trainingList',
  labels: { singular: 'Obuke', plural: 'Spiskovi obuka' },
  fields: [
    ...headingFields(),
    {
      name: 'count',
      type: 'number',
      defaultValue: 6,
      min: 1,
      max: 24,
      admin: { description: 'Najviše koliko obuka se prikazuje.' },
    },
    {
      name: 'kind',
      type: 'select',
      options: [
        { label: 'Sve vrste', value: 'all' },
        { label: 'Obuka', value: 'obuka' },
        { label: 'Seminar', value: 'seminar' },
        { label: 'Kurs', value: 'kurs' },
      ],
      defaultValue: 'all',
    },
    {
      name: 'pricing',
      type: 'select',
      options: [
        { label: 'I besplatne i one koje se plaćaju', value: 'all' },
        { label: 'Samo besplatne', value: 'free' },
        { label: 'Samo one koje se plaćaju', value: 'paid' },
      ],
      defaultValue: 'all',
    },
    {
      name: 'startingSoon',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Samo one koje uskoro počinju.' },
    },
    {
      name: 'moreLabel',
      type: 'text',
      localized: true,
      admin: { description: 'Tekst na linku ka celom spisku. Prazno znači bez linka.' },
    },
    anchorField,
  ],
};
