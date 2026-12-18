import type { Block } from 'payload';
import { anchorField } from './shared';

/**
 * "Vi dodirnete dva puta": the two taps, as a thing a visitor can do.
 *
 * The section used to be four screenshots of the application with a sentence
 * under each. A picture of a button is not a button, and the promise this
 * page makes is that the whole month is two taps. So the visitor makes them:
 * approves an invoice and confirms the payroll, and watches the posting and
 * the trial balance change.
 *
 * Everything in it is invented and runs in the browser. Nothing is sent
 * anywhere and nothing is saved, which the section says in so many words.
 */
export const TouchDemoBlock: Block = {
  slug: 'touchDemo',
  labels: { singular: 'Demonstracija u dva dodira', plural: 'Demonstracije u dva dodira' },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'heading', type: 'textarea', localized: true, required: true },
    { name: 'intro', type: 'textarea', localized: true },
    anchorField,
  ],
};
