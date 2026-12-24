import type { CollectionBeforeChangeHook } from 'payload';
import { CHANGED_FIELD, textChanged } from '@/lib/seo/changed';

/** The date moves with the text. A translation we load is not a new text. */
export const rememberTextChange: CollectionBeforeChangeHook = ({ data, originalDoc, context }) => {
  if (!originalDoc || context.englishMarks) return data;
  if (!textChanged(originalDoc as Record<string, unknown>, data)) return data;
  return { ...data, [CHANGED_FIELD]: new Date().toISOString() };
};
