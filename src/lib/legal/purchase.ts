import type { LegalKey } from './documents';
import { gatesOfPlan } from './gates';

export interface BoughtThing {
  /** A plan's product and what it opens; empty for a training. */
  plan?: { product?: string | null; opens?: readonly string[] | null };
  privatePerson: boolean;
}

/**
 * The texts one purchase rests on: what the page links to before the button
 * and what is written on the order after it.
 */
export function textsOfPurchase({ plan, privatePerson }: BoughtThing): LegalKey[] {
  const gates = plan ? gatesOfPlan(plan) : [];
  const own: LegalKey[] = plan
    ? [
        ...(gates.includes('knowledge') ? (['pretplata-na-bazu-znanja'] as const) : []),
        ...(gates.includes('liro')
          ? (['uslovi-liro-business-apps', 'obrada-podataka-liro'] as const)
          : []),
      ]
    : [privatePerson ? 'uslovi-obuka' : 'uslovi-obuka-za-firme'];
  return [
    ...own,
    ...(privatePerson ? (['pravo-na-odustanak', 'reklamacije'] as const) : []),
    'uslovi',
  ];
}
