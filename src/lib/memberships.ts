import { cache } from 'react';
import { byName } from '@/lib/people';
import { payloadClient } from '@/lib/payload/client';

/**
 * The membership numbers of the people named on the site, by name.
 *
 * One place keeps them, the person's own row under Ljudi → Autori. A card
 * that had its own copy could disagree with the signature under an article,
 * and a number somebody may look up in a register must not.
 */
export const memberships = cache(async (): Promise<ReadonlyMap<string, string>> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'authors',
    depth: 0,
    limit: 0,
    pagination: false,
    select: { name: true, licenses: true },
    overrideAccess: true,
  });
  return new Map(
    docs.flatMap((one) => {
      const number = one.licenses?.find((licence) => licence.number?.trim())?.number?.trim();
      return number ? [[byName(one.name), number] as const] : [];
    }),
  );
});
