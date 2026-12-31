import type { BasePayload } from 'payload';
import { today } from '@/lib/time/day';
import { FIRM_DOCUMENTS, LEGAL_DOCUMENTS, type FirmKey, type LegalKey } from './documents';
import { confirmedVersions, inForce } from './store';

/**
 * What stays closed until the texts it rests on are confirmed.
 *
 * A sale to a private person without the terms, the complaints page and the
 * right to withdraw is a sale the law fines; a camera without a consent
 * somebody wrote is worse. So the thing itself is closed, on the server, and
 * opens the minute the last of its texts is published.
 */
export const GATES = {
  privateSale: { texts: ['reklamacije', 'pravo-na-odustanak', 'uslovi-obuka'], firm: [] },
  watchedExam: { texts: ['nadzirani-ispit'], firm: ['procena-uticaja'] },
  knowledge: { texts: ['pretplata-na-bazu-znanja'], firm: [] },
  liro: { texts: ['uslovi-liro-business-apps', 'obrada-podataka-liro'], firm: [] },
} as const satisfies Record<string, { texts: LegalKey[]; firm: FirmKey[] }>;

export type Gate = keyof typeof GATES;

/** The names of what is still missing; an empty list is an open gate. */
export async function missingFor(payload: BasePayload, gate: Gate): Promise<string[]> {
  const { texts, firm }: { texts: readonly LegalKey[]; firm: readonly FirmKey[] } = GATES[gate];
  const versions = await confirmedVersions(payload, { document: { in: [...texts] } });
  const missing: string[] = texts
    .filter(
      (key) =>
        !inForce(
          versions.filter((one) => one.document === key),
          today(),
        ),
    )
    .map((key) => LEGAL_DOCUMENTS[key]);
  for (const kind of firm) {
    const { totalDocs } = await payload.count({
      collection: 'firmDocuments',
      where: { and: [{ kind: { equals: kind } }, { state: { equals: 'confirmed' } }] },
      overrideAccess: true,
    });
    if (!totalDocs) missing.push(FIRM_DOCUMENTS[kind]);
  }
  return missing;
}

export const isOpen = async (payload: BasePayload, gate: Gate): Promise<boolean> =>
  (await missingFor(payload, gate)).length === 0;

/** The gates one plan stands behind, whoever buys it. */
export function gatesOfPlan(plan: {
  product?: string | null;
  opens?: readonly string[] | null;
}): Gate[] {
  return [
    ...(plan.opens?.includes('knowledge') ? (['knowledge'] as const) : []),
    ...(plan.product === 'liro-business-apps' ? (['liro'] as const) : []),
  ];
}

export async function planOpen(
  payload: BasePayload,
  plan: Parameters<typeof gatesOfPlan>[0],
): Promise<boolean> {
  for (const gate of gatesOfPlan(plan)) if (!(await isOpen(payload, gate))) return false;
  return true;
}
