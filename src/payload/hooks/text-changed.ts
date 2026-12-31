import type { CollectionBeforeChangeHook } from 'payload';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { CHANGED_FIELD, textChanged } from '@/lib/seo/changed';

/**
 * The date moves with the Serbian text, and only when a text that exists is
 * changed. Payload hands an empty `originalDoc` to a new row, so the question
 * is what is being done and not whether there was something before.
 */
export const rememberTextChange: CollectionBeforeChangeHook = ({
  data,
  operation,
  originalDoc,
  context,
  req,
}) => {
  if (operation !== 'update' || !originalDoc || context.englishMarks) return data;
  // A translation says the same thing to somebody else.
  if (req.locale && req.locale !== DEFAULT_LOCALE) return data;
  if (!textChanged(originalDoc as Record<string, unknown>, data)) return data;
  return { ...data, [CHANGED_FIELD]: new Date().toISOString() };
};
