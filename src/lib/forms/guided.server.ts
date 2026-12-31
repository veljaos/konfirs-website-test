import { payloadClient } from '@/lib/payload/client';
import type { Locale } from '@/lib/i18n/locales';
import type { LeadKind } from './kinds';
import { parseGuided, type GuidedForm } from './guided';

/** The guided form of a kind of inquiry, or null when it has none. */
export async function guidedForm(kind: LeadKind, locale: Locale): Promise<GuidedForm | null> {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'guidedForms',
    where: { and: [{ kind: { equals: kind } }, { active: { equals: true } }] },
    locale,
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  return docs[0] ? parseGuided(docs[0] as unknown as Record<string, unknown>) : null;
}
