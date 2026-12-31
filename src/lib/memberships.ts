import { cache } from 'react';
import { publicText } from '@/lib/blocks/placeholders';
import type { Locale } from '@/lib/i18n/locales';
import { byName } from '@/lib/people';
import { payloadClient } from '@/lib/payload/client';

export interface PersonFacts {
  slug: string;
  number: string | null;
  bio: string | null;
}

/**
 * The people named on the site, by name: their membership number, their
 * text and their page.
 *
 * One place keeps them, the person's own row under Ljudi → Autori. A card
 * that had its own copy could disagree with the signature under an article,
 * and a number somebody may look up in a register must not.
 */
export const people = cache(async (locale: Locale): Promise<ReadonlyMap<string, PersonFacts>> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'authors',
    depth: 0,
    limit: 0,
    pagination: false,
    locale,
    select: { name: true, slug: true, licenses: true, bio: true },
    overrideAccess: true,
  });
  return new Map(
    docs.map((one) => [
      byName(one.name),
      {
        slug: one.slug,
        number: one.licenses?.find((licence) => licence.number?.trim())?.number?.trim() ?? null,
        bio: publicText(one.bio, false),
      },
    ]),
  );
});
