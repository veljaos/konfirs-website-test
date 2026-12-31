import type { CollectionConfig, Field } from 'payload';
import { REVIEWED } from '@/lib/todo/reviewed';
import { dayOnlyField } from './day';

/** When a text about a law is to be read again, and that the law moved. */
function reviewFields(): Field[] {
  return [
    dayOnlyField({
      name: 'reviewBy',
      label: 'Pregledati ponovo do',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Tog dana tekst se pojavi u „Za uraditi”. Strana ostaje na sajtu.',
      },
    }),
    {
      name: 'lawChanged',
      label: 'Propis je promenjen',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Uključite kada saznate za izmenu, isključite kada tekst ispravite.',
      },
    },
  ];
}

/** Puts the two fields on every collection whose texts say what a law says. */
export function withReview(collection: CollectionConfig): CollectionConfig {
  if (!(collection.slug in REVIEWED)) return collection;
  return { ...collection, fields: [...collection.fields, ...reviewFields()] };
}
