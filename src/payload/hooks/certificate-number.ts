import type { CollectionBeforeChangeHook } from 'payload';
import { certificateNumber as formatNumber } from '@/lib/academy/model';
import { calendarDay } from '@/lib/time/day';

/**
 * Gives a completion document its number: KA-2027-000123.
 *
 * The counter runs per year, and the year is the year the document is issued
 * for, read as a day in Serbia rather than as the server's day: a Potvrda
 * dated 1 January 2027 is the first of 2027 even when the row is written at
 * 23:30 on 31 December in UTC terms.
 *
 * The count is taken from the highest number already given in that year
 * rather than from a row count, so a deleted row never hands its number to
 * somebody else.
 */
export const certificateNumber: CollectionBeforeChangeHook = async ({ data, req, operation }) => {
  if (operation !== 'create') return data;
  const row = data as Record<string, unknown>;
  if (typeof row.number === 'string' && row.number) return data;

  const settings = (await req.payload
    .findGlobal({ slug: 'academy', depth: 0, overrideAccess: true })
    .catch(() => null)) as { numberPrefix?: string | null } | null;
  const prefix = (settings?.numberPrefix ?? 'KA').trim() || 'KA';

  const issuedOn = calendarDay((row.issuedOn as string | undefined) ?? new Date().toISOString());
  const year = Number(issuedOn.slice(0, 4)) || new Date().getFullYear();

  const found = await req.payload.find({
    collection: 'certificates',
    where: { number: { like: `${prefix}-${String(year)}-` } },
    sort: '-number',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const last = (found.docs[0] as { number?: string } | undefined)?.number ?? '';
  const lastCounter = Number(last.split('-')[2] ?? '0') || 0;
  const next = formatNumber(year, lastCounter + 1);

  return { ...row, number: prefix === 'KA' ? next : next.replace(/^KA-/, `${prefix}-`) };
};
