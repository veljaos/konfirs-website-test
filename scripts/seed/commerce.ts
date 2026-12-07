import type { Payload } from 'payload';
import { PLACEHOLDER, placeholder, upsert } from './helpers';

/**
 * The plans a visitor can buy. Prices are Veljko's to set; the seeded figures
 * are marked as placeholders so a page never presents them as final.
 *
 * The third plan is announced rather than sold: brief 11 says the firm
 * subscription comes later, and an announced plan has no button.
 */
export async function seedCommerce(payload: Payload): Promise<void> {
  const plans: {
    slug: string;
    name: string;
    price: number;
    period: 'month' | 'year';
    description: string;
    features: string[];
    mostChosen: boolean;
    comingLater: boolean;
    order: number;
  }[] = [
    {
      slug: 'baza-znanja-mesecno',
      name: 'Baza znanja, mesečno',
      price: 2_900,
      period: 'month',
      description:
        'Pristup arhivi mišljenja, rešenja i prakse, sa objašnjenjem šta svaki od njih menja u praksi. Otkazuje se u svakom trenutku.',
      features: [
        { item: 'Cela arhiva mišljenja i rešenja' },
        { item: 'Objašnjenje uz svaki unos, šta menja u praksi' },
        { item: 'Pretraga po pojmu i po delatnosti' },
        { item: 'Dokumenti za pretplatnike' },
      ].map((entry) => entry.item),
      mostChosen: false,
      comingLater: false,
      order: 1,
    },
    {
      slug: 'baza-znanja-godisnje',
      name: 'Baza znanja, godišnje',
      price: 29_000,
      period: 'year',
      description:
        'Isti pristup, plaćen za godinu. Jedna pro forma, jedno plaćanje, bez mesečnog administriranja.',
      features: [
        'Sve iz mesečne pretplate',
        'Dva meseca manje u odnosu na mesečno plaćanje',
        'Jedna pro forma za celu godinu',
      ],
      mostChosen: true,
      comingLater: false,
      order: 2,
    },
    {
      slug: 'firma',
      name: 'Firma',
      price: 0,
      period: 'month',
      description:
        'Pristup za celu kancelariju, sa više korisnika pod jednim računom. Najavljeno, još nije u prodaji.',
      features: [
        'Više korisnika pod jednim računom',
        'Jedan račun i jedna pro forma za kancelariju',
      ],
      mostChosen: false,
      comingLater: true,
      order: 3,
    },
  ];

  for (const plan of plans) {
    await upsert(
      payload,
      'plans',
      { slug: { equals: plan.slug } },
      {
        name: plan.name,
        slug: plan.slug,
        price: plan.price,
        period: plan.period,
        description: plan.comingLater
          ? plan.description
          : `${plan.description} ${placeholder('cena nije potvrđena')}`,
        features: plan.features.map((item) => ({ item })),
        active: !plan.comingLater,
        mostChosen: plan.mostChosen,
        comingLater: plan.comingLater,
        order: plan.order,
      },
    );
  }

  // A note for whoever reads the seed next: nothing here is a promise to a
  // visitor until the prices are confirmed.
  void PLACEHOLDER;
}
