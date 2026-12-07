import type { CollectionBeforeChangeHook } from 'payload';

/**
 * `PF-2027-0001`: the year the order was issued in, and a number that starts
 * again at one every January.
 *
 * It is generated here rather than typed, because the number is what a
 * payment is matched against and two orders sharing one would be two payments
 * nobody can tell apart. The column is unique, so a race ends as a failed
 * insert rather than a duplicate; the hook reads the highest number of the
 * year and takes the next one, and Payload's own retry is not relied upon.
 */
export const proformaNumber: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data;
  const given = (data as Record<string, unknown>).proformaNumber;
  if (typeof given === 'string' && given.trim() !== '') return data;

  const year = new Date().getUTCFullYear();
  const prefix = `PF-${year}-`;

  const found = await req.payload.find({
    collection: 'orders',
    where: { proformaNumber: { like: prefix } },
    sort: '-proformaNumber',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const last = found.docs[0] as { proformaNumber?: string } | undefined;
  const lastNumber = Number(last?.proformaNumber?.slice(prefix.length) ?? 0);
  const next = Number.isFinite(lastNumber) ? lastNumber + 1 : 1;

  return {
    ...(data as Record<string, unknown>),
    proformaNumber: `${prefix}${String(next).padStart(4, '0')}`,
  };
};
