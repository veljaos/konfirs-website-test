import type { Payload } from 'payload';
import { issueProforma } from '@/lib/academy/invoices/issue';

/**
 * One-time: every order that still carries a `PF-` number of its own gets the
 * `KA-P` number of its predračun, in the order the orders were made.
 *
 * The old number is kept in `legacyNumber`, so a link that was e-mailed
 * before this still finds its order and takes the reader to the new address.
 *
 * It is safe to run twice: an order that already carries a `KA-P` number is
 * skipped, and `issueProforma` draws onto a number already taken rather than
 * taking a second one.
 */
export async function oneNumberPerProforma(payload: Payload): Promise<void> {
  const found = await payload.find({
    collection: 'orders',
    where: { proformaNumber: { like: 'PF-' } },
    sort: 'createdAt',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  if (found.docs.length === 0) {
    console.log('  Nijedna porudžbina ne nosi stari broj.');
    return;
  }

  for (const row of found.docs as { id: number | string; proformaNumber?: string }[]) {
    const old = String(row.proformaNumber ?? '');
    await payload.update({
      collection: 'orders',
      id: row.id,
      data: { legacyNumber: old, proformaNumber: null } as never,
      overrideAccess: true,
    });

    const issued = await issueProforma(row.id);
    if (issued.ok) {
      console.log(`  ${old} → ${issued.number}`);
    } else {
      // The number is taken either way; only the drawing failed, and the
      // page and the download route both try again.
      const back = (await payload.findByID({
        collection: 'orders',
        id: row.id,
        depth: 0,
        overrideAccess: true,
      })) as { proformaNumber?: unknown };
      console.warn(
        `  ${old} → ${String(back.proformaNumber ?? 'bez broja')} (dokument nije nacrtan: ${issued.reason})`,
      );
    }
  }
}
