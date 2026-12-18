import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * The programs, as cards, on a page of blocks.
 *
 * Which programs exist and what each is called lives in the `programs`
 * collection, so the page is an introduction an editor writes and a list
 * the application draws.
 */
export const ProgramList: Block = {
  slug: 'programList',
  labels: { singular: 'Programi', plural: 'Spiskovi programa' },
  fields: [...headingFields(), anchorField, spacingField],
};
