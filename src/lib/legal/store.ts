import type { BasePayload, PayloadRequest, Where } from 'payload';
import { cache } from 'react';
import { payloadClient } from '@/lib/payload/client';
import { calendarDay, today, type Day } from '@/lib/time/day';
import { isLegalKey, type LegalKey } from './documents';
import { fillLegal, type LegalValues } from './text';

/**
 * The versions of a legal text. A version is confirmed by publishing it and
 * applies from its day until the next one does; none is ever changed or
 * taken away once it has applied, because somebody accepted it.
 */
export interface LegalVersion {
  id: number;
  document: LegalKey;
  title: string;
  lead: string;
  validFrom: Day;
  changes: string;
  articles: { heading: string; text: string }[];
}

type Row = Record<string, unknown>;
const said = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** A row as a reader gets it: names filled in, the internal notes left out. */
export function versionOf(row: Row, values?: LegalValues): LegalVersion | null {
  if (!isLegalKey(row.document)) return null;
  const known = values ?? (row.values as LegalValues | null) ?? {};
  const fill = (value: unknown) => fillLegal(said(value), known);
  return {
    id: Number(row.id),
    document: row.document,
    title: fill(row.title),
    lead: fill(row.lead),
    validFrom: row.validFrom ? calendarDay(row.validFrom as string) : today(),
    changes: fill(row.changes),
    articles: (Array.isArray(row.articles) ? (row.articles as Row[]) : []).map((one) => ({
      heading: fill(one.heading),
      text: fill(one.text),
    })),
  };
}

/** The newest that applies on a day; of two for one day, the later written. */
export function inForce<T extends { id: number; validFrom: Day }>(
  versions: readonly T[],
  day: Day,
): T | null {
  return sorted(versions).find((one) => one.validFrom <= day) ?? null;
}

export const sorted = <T extends { id: number; validFrom: Day }>(versions: readonly T[]): T[] =>
  [...versions].sort((a, b) => b.validFrom.localeCompare(a.validFrom) || b.id - a.id);

export async function confirmedVersions(
  payload: BasePayload,
  where: Where,
  req?: PayloadRequest,
): Promise<LegalVersion[]> {
  const { docs } = await payload.find({
    collection: 'legalTexts',
    where: { and: [{ _status: { equals: 'published' } }, where] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  });
  return sorted(
    (docs as unknown as Row[])
      .map((row) => versionOf(row))
      .filter((one): one is LegalVersion => one !== null),
  );
}

/** The version of one document that applies today. */
export const currentText = async (
  payload: BasePayload,
  key: LegalKey,
): Promise<LegalVersion | null> =>
  inForce(await confirmedVersions(payload, { document: { equals: key } }), today());

/** Every confirmed version of one document, the newest first. */
export const versionsOf = cache(async (key: LegalKey): Promise<LegalVersion[]> =>
  confirmedVersions(await payloadClient(), { document: { equals: key } }),
);

export interface AcceptedText {
  document: string;
  version: number;
  validFrom: string;
  at: string;
}

/**
 * Which versions apply this minute, to be written on whatever was accepted.
 * A text that is not confirmed yet was not accepted by anybody.
 */
export async function acceptedNow(
  payload: BasePayload,
  keys: readonly LegalKey[],
  now = new Date(),
): Promise<AcceptedText[]> {
  const all = await confirmedVersions(payload, { document: { in: [...keys] } });
  return keys.flatMap((key) => {
    const one = inForce(
      all.filter((version) => version.document === key),
      calendarDay(now),
    );
    return one
      ? [
          {
            document: one.title,
            version: one.id,
            validFrom: `${one.validFrom}T00:00:00.000Z`,
            at: now.toISOString(),
          },
        ]
      : [];
  });
}
