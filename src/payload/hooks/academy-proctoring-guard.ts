import { isUnread } from '@/lib/blocks/placeholders';
import { APIError, type CollectionBeforeValidateHook } from 'payload';

/**
 * A watched test cannot be published while the sentences it needs are missing.
 *
 * Levels 1 and 2 record a person's face and their screen. Under the Serbian
 * data-protection law that needs a consent text the person actually read and
 * a retention period we actually keep to, and neither can be invented here.
 * So the test refuses to go public until both are written in
 * Admin, Akademija: refusing is the honest failure, and it fails in the admin
 * rather than in front of a learner.
 */
export const requireProctoringTexts: CollectionBeforeValidateHook = async ({ data, req }) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row) return data;
  if (row._status !== 'published') return data;

  const level = Number(row.proctoring ?? 0);
  if (!Number.isFinite(level) || level < 1) return data;

  const settings = (await req.payload
    .findGlobal({ slug: 'academy', depth: 0, overrideAccess: true })
    .catch(() => null)) as {
    proctoringConsent?: string | null;
    retentionDays?: number | null;
  } | null;

  const consent = (settings?.proctoringConsent ?? '').trim();
  const days = settings?.retentionDays ?? null;
  const missing: string[] = [];
  if (!consent || isUnread(consent)) missing.push('tekst pristanka na nadzor');
  if (!days || days < 1) missing.push('rok čuvanja snimka');

  if (missing.length) {
    throw new APIError(
      `Nadziran ispit ne može da se objavi dok nedostaje: ${missing.join(' i ')}. Upišite to u Podešavanja → Akademija, pa objavite.`,
      400,
      null,
      true,
    );
  }

  return data;
};
