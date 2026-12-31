import type { Payload } from 'payload';
import { slugify } from '../../src/lib/slug';
import { upsert } from './helpers';
import services from './service-prices.json';

/**
 * The catalogue as it starts: what is sold, and the prices Veljko gave.
 *
 * Three kinds of price are here and they are not to be mixed up. The ones
 * he gave are plain numbers. The ones he asked for as a trial carry
 * `trial`, and read "Na upit" from the day the site opens. The rest have a
 * name and no number, which is what the page then says.
 *
 * Once. From then on the admin is the only place a price is changed.
 */
type Row = Record<string, unknown>;
type Slug = 'plans' | 'modules' | 'bundles' | 'limits' | 'addOns' | 'servicePrices' | 'courses';

export const TRIAL = { trial: true } as const;

/**
 * The prices of something that was just made. A new row has one empty price
 * from its first moment; the first of these goes into it.
 */
export async function setPrices(
  payload: Payload,
  slug: Slug,
  id: number | string,
  rows: Row[],
): Promise<void> {
  if (!rows.length) return;
  const how = { depth: 0, overrideAccess: true, context: { seed: true } } as const;
  const { docs } = await payload.find({
    collection: 'prices',
    where: { and: [{ 'item.relationTo': { equals: slug } }, { 'item.value': { equals: id } }] },
    pagination: false,
    ...how,
  });
  // Somebody has already been here.
  if (docs.some((one) => one.amount !== null && one.amount !== undefined) || docs.length > 1)
    return;
  const [first, ...rest] = rows;
  const data = (row: Row) => ({ item: { relationTo: slug, value: id }, ...row }) as never;
  if (docs[0])
    await payload.update({ collection: 'prices', id: docs[0].id, data: data(first ?? {}), ...how });
  else await payload.create({ collection: 'prices', data: data(first ?? {}), ...how });
  for (const row of rest) await payload.create({ collection: 'prices', data: data(row), ...how });
}

export async function seedCatalogue(payload: Payload): Promise<void> {
  await liro(payload);
  await knowledge(payload);
  await kpdv(payload);
  await academy(payload);
  await seedServicePrices(payload);
}

async function product(payload: Payload, slug: string, name: string, description: string) {
  const row = await upsert(
    payload,
    'products',
    { slug: { equals: slug } },
    {
      slug,
      name,
      description,
      state: 'shown',
    },
  );
  return row.id;
}

async function sold(
  payload: Payload,
  slug: Exclude<Slug, 'servicePrices' | 'courses'>,
  key: { slug?: string; name: string; product: number | string },
  data: Row,
  prices: Row[] = [],
): Promise<number | string> {
  const row = await upsert(
    payload,
    slug,
    key.slug
      ? { slug: { equals: key.slug } }
      : { and: [{ product: { equals: key.product } }, { name: { equals: key.name } }] },
    { ...key, state: 'shown', ...data },
  );
  if (row.created) await setPrices(payload, slug, row.id, prices);
  return row.id;
}

const list = (items: string[]) => items.map((item) => ({ item }));

/* ----------------------------------------------------- Liro Business Apps */

/** Names and what is in what. No price: the application is not finished. */
async function liro(payload: Payload): Promise<void> {
  const at = await product(
    payload,
    'liro-business-apps',
    'Liro Business Apps',
    'Aplikacija za fakture, dokumente, zarade i kasu.',
  );
  const demo = { ctaLabel: 'Isprobajte demo', ctaHref: '/demo' };
  const month: Row[] = [{ kind: 'amount', period: 'month' }];
  const regular = await sold(
    payload,
    'plans',
    { slug: 'regular', name: 'Regular', product: at },
    {
      description: 'Za firmu koja hoće fakture, plaćanja i dokumente na jednom mestu.',
      features: list(['Fakture i plaćanja', 'Dokumenti i e-potpis', 'Knjigovođa besplatno']),
      ...demo,
    },
    month,
  );
  const pro = await sold(
    payload,
    'plans',
    { slug: 'pro', name: 'Pro', product: at },
    {
      description: 'Kad se zapošljava, prodaje na kasi i prati mesec po brojevima.',
      features: list(['Sve iz paketa Regular', 'Zarade i kasa', 'Izveštaji iz Konfirs Insights']),
      mostChosen: true,
      badge: 'Najčešći izbor',
      ...demo,
    },
    month,
  );
  const enterprise = await sold(
    payload,
    'plans',
    { slug: 'enterprise', name: 'Enterprise', product: at },
    {
      description: 'Više firmi, više lokacija, i veze sa programima koje već koristite.',
      features: list(['Sve iz paketa Pro', 'Više firmi u jednom nalogu', 'Integracije i podrška']),
    },
    month,
  );
  const plans = [regular, pro, enterprise];

  const modules: [string, string, string[]][] = [
    [
      'Zarade',
      'Obračun zarada, poreske prijave i uplatnice, sa odobrenjem u aplikaciji.',
      ['available', 'included', 'included'],
    ],
    [
      'Prodaja i kasa',
      'Izdavanje računa na mestu prodaje i dnevni promet, povezani sa knjigama.',
      ['available', 'included', 'included'],
    ],
    [
      'Izveštaji iz Konfirs Insights',
      'Mesečni izveštaj o poslovanju, sa objašnjenjem šta se promenilo i zašto.',
      ['no', 'included', 'included'],
    ],
    [
      'Integracije sa programima koje već koristite',
      'Veza sa Vašim programom za magacin, prodaju ili proizvodnju, bez prepisivanja.',
      ['no', 'no', 'included'],
    ],
  ];
  for (const [name, description, states] of modules) {
    await sold(
      payload,
      'modules',
      { name, product: at },
      { description, inPlans: plans.map((plan, index) => ({ plan, state: states[index] })) },
      month,
    );
  }

  // The kinds, without a number. A limit with no number is not on the page.
  for (const [name, unit] of [
    ['Korisnici', 'korisnika'],
    ['Dokumenta mesečno', 'dokumenata'],
    ['Prostor', 'GB'],
    ['Zaposleni u obračunu zarada', 'zaposlenih'],
  ] as const) {
    await sold(payload, 'limits', { name, product: at }, { unit }, month);
  }

  for (const [name, unit, description] of [
    ['Dodatni korisnik', 'po korisniku', 'Još jedan nalog u firmi, sa svojim pravima.'],
    [
      'Zaposleni preko 20',
      'po zaposlenom',
      'Za obračun zarada u firmama sa više od 20 zaposlenih.',
    ],
    ['Dodatni prostor', 'GB', 'Više mesta za dokumenta firme.'],
    ['Dodatna dokumenta', 'po dokumentu', 'Kada u nekom mesecu obradite više nego što paket nosi.'],
    [
      'Povezivanje sa svojim AI agentima',
      '',
      'Vaši agenti čitaju podatke i pripremaju poslove, a Vi ih odobravate.',
    ],
  ] as const) {
    await sold(payload, 'addOns', { name, product: at }, { unit, description }, month);
  }
}

/* ------------------------------------- the knowledge base and the generator */

async function knowledge(payload: Payload): Promise<void> {
  const base = await product(
    payload,
    'baza-znanja',
    'Baza znanja',
    'Mišljenja, rešenja i praksa, sa objašnjenjem šta svaki od njih menja.',
  );
  const opens = ['knowledge', 'documents'];
  const year = (amount: number, more: Row = {}): Row[] => [
    { kind: 'amount', amount, period: 'year', ...more },
  ];
  const inside = [
    'Cela arhiva mišljenja i rešenja',
    'Objašnjenje uz svaki unos, šta menja u praksi',
    'Dokumenta iz generatora bez ograničenja',
  ];
  await sold(
    payload,
    'plans',
    { slug: 'baza-znanja-3', name: 'Do 3 osobe', product: base },
    {
      description: 'Za firmu ili manju kancelariju.',
      features: list(inside),
      places: 3,
      opens,
    },
    // A client of Konfirs has it for one person without an order.
    year(12_000, { clientKind: 'free', clientFree: 1 }),
  );
  await sold(
    payload,
    'plans',
    { slug: 'baza-znanja-10', name: 'Do 10 osoba', product: base },
    {
      description: 'Za knjigovodstvenu kancelariju ili službu u firmi.',
      features: list(inside),
      places: 10,
      opens,
    },
    year(24_000),
  );
  await sold(
    payload,
    'plans',
    { slug: 'baza-znanja-vise', name: 'Više od 10 osoba', product: base },
    {
      description: 'Napišite nam koliko ljudi treba da ima pristup, a cenu šaljemo pisano.',
      features: list(inside),
      places: 11,
      opens,
    },
    [{ kind: 'onRequest', period: 'year' }],
  );

  const generator = await product(
    payload,
    'generator-dokumenata',
    'Generator dokumenata',
    'Ugovori, odluke i rešenja koje popunite na sajtu.',
  );
  await sold(
    payload,
    'plans',
    { slug: 'generator-dokumenata', name: 'Bez ograničenja', product: generator },
    {
      description: 'Za svakoga kome tri dokumenta u 30 dana nisu dovoljna.',
      features: list([
        'Neograničen broj dokumenata',
        'Word i PDF, sa podacima Vaše firme',
        'Sačuvana dokumenta na Vašem nalogu',
      ]),
      places: 1,
      opens: ['documents'],
    },
    [{ kind: 'amount', amount: 990, period: 'month' }],
  );
}

/* ------------------------------------------------------------------- kPDV */

async function kpdv(payload: Payload): Promise<void> {
  const at = await product(payload, 'kpdv', 'kPDV', 'Program za PDV evidencije.');
  await sold(
    payload,
    'plans',
    { slug: 'kpdv-jedna-firma', name: 'Jedna firma', product: at },
    {
      description: 'Pretplata za jednu firmu, na godinu dana.',
      ctaLabel: 'Pošaljite upit',
      ctaHref: 'https://konfirs.com/kontakt?program=kpdv',
    },
    [
      {
        kind: 'amount',
        amount: 19_900,
        period: 'year',
        clientKind: 'amount',
        clientAmount: 9900,
        ...TRIAL,
      },
    ],
  );
}

/* -------------------------------------------------------------- Akademija */

/** What one place costs, and what it costs from three and from six. */
export function perPlace(amount: number, client: number): Row[] {
  const step = (from: number, less: number): Row => ({
    basis: 'each',
    from,
    kind: 'amount',
    amount: Math.round(amount * less),
    clientKind: 'amount',
    clientAmount: Math.round(client * less),
    ...TRIAL,
  });
  return [step(1, 1), step(3, 0.9), step(6, 0.8)];
}

const AT_THE_COMPANY: Row = {
  basis: 'onsite',
  upTo: 10,
  kind: 'amount',
  amount: 120_000,
  clientKind: 'amount',
  clientAmount: 80_000,
  ...TRIAL,
};

/** Two trainings that are named and not yet written, and the two together. */
async function academy(payload: Payload): Promise<void> {
  const trainings: { slug: string; title: string; summary: string; prices: Row[] }[] = [
    {
      slug: 'poreski-postupak',
      title: 'Poreski postupak',
      summary: 'Od poreske prijave do odgovora na zapisnik: šta se radi, kojim redom i u kom roku.',
      prices: [...perPlace(18_000, 12_000), AT_THE_COMPANY],
    },
    {
      slug: 'bilans',
      title: 'Bilans',
      summary:
        'Kako se čita i sastavlja bilans, i šta iz njega vide banka, kupac i Poreska uprava.',
      prices: [...perPlace(24_000, 16_000), AT_THE_COMPANY],
    },
  ];
  const ids: (number | string)[] = [];
  for (const training of trainings) {
    const row = await upsert(
      payload,
      'courses',
      { slug: { equals: training.slug } },
      {
        site: 'akademija',
        slug: training.slug,
        title: training.title,
        summary: training.summary,
        kind: 'obuka',
        audience: 'accountants',
        format: 'cohort',
        pricing: 'paid',
        comingSoon: true,
        documentKind: 'sertifikat',
        lessonOrder: 'free',
        completion: { rule: 'lessons' },
        _status: 'published',
      },
    );
    if (row.created) await setPrices(payload, 'courses', row.id, training.prices);
    ids.push(row.id);
  }

  const at = await product(
    payload,
    'akademija',
    'Konfirs Akademija',
    'Obuke zajedno i godišnji paketi za firme.',
  );
  await sold(
    payload,
    'bundles',
    { slug: 'poreski-postupak-i-bilans', name: 'Poreski postupak i Bilans', product: at },
    {
      description: 'Obe obuke za istu osobu.',
      items: ids.map((value) => ({ relationTo: 'courses', value })),
    },
    [
      {
        kind: 'amount',
        amount: 36_000,
        clientKind: 'amount',
        clientAmount: 24_000,
        ...TRIAL,
      },
    ],
  );
  // Prepared and hidden: no price and nobody has said what is in it.
  await sold(
    payload,
    'plans',
    { slug: 'akademija-za-firmu', name: 'Godišnji paket za firmu', product: at },
    {
      state: 'hidden',
      description: 'Mesta za zaposlene na svim obukama, godinu dana.',
      places: 5,
      opens: ['trainings'],
    },
    [{ kind: 'onRequest', period: 'year' }],
  );
}

/* ------------------------------------------- the additional services */

interface Said {
  kind: string;
  amount?: number;
}

/** Rows with an address worth reading, and the pages that speak about them. */
const PLACES: Record<string, { slug: string; linkedFrom: string[] }> = {
  'Osnivanje d.o.o.': { slug: 'osnivanje-doo', linkedFrom: ['/osnivanje-firme'] },
  'Likvidacija, od pokretanja do brisanja': {
    slug: 'likvidacija',
    linkedFrom: ['/likvidacija', '/recnik/likvidacija'],
  },
  'Transferne cene, skraćeni izveštaj': {
    slug: 'transferne-cene-izvestaj',
    linkedFrom: ['/transferne-cene', '/recnik/transferne-cene'],
  },
  'Transferne cene, puna studija': {
    slug: 'transferne-cene-studija',
    linkedFrom: ['/transferne-cene', '/recnik/transferne-cene'],
  },
  'Obračun putnog naloga': { slug: 'putni-nalog', linkedFrom: ['/dokumenti/putni-nalog'] },
  'Slanje IOS-a imejlom': { slug: 'ios-imejlom', linkedFrom: ['/recnik/ios'] },
  'Slanje IOS-a poštom, sa uključenom poštarinom': {
    slug: 'ios-postom',
    linkedFrom: ['/recnik/ios'],
  },
  'Pisano mišljenje o složenijem pitanju': {
    slug: 'pisano-misljenje',
    linkedFrom: ['/konsalting/misljenja', '/konsalting/jedno-pitanje'],
  },
};

/** The prices of 31.12.2026. */
export async function seedServicePrices(payload: Payload): Promise<void> {
  for (const group of services.groups) {
    const at = await upsert(
      payload,
      'servicePriceGroups',
      { title: { equals: group.title } },
      { title: group.title, note: group.note },
    );
    for (const row of group.rows) {
      const regular: Said = row.regular;
      const client: Said = row.client;
      const made = await upsert(
        payload,
        'servicePrices',
        { name: { equals: row.name } },
        {
          name: row.name,
          slug: PLACES[row.name]?.slug ?? slugify(row.name),
          linkedFrom: PLACES[row.name]?.linkedFrom ?? [],
          group: at.id,
          unit: row.unit,
          online: false,
          site: 'www',
          active: true,
        },
      );
      if (!made.created) continue;
      await setPrices(payload, 'servicePrices', made.id, [
        {
          kind: regular.kind,
          amount: regular.amount ?? null,
          period: 'once',
          clientKind: client.kind === regular.kind && !('amount' in client) ? 'same' : client.kind,
          clientAmount: client.amount ?? null,
        },
      ]);
    }
  }
}

/**
 * Where else on the site a product shows its prices, once.
 *
 * Both a new page and a page that already exists get the same section: the
 * seed puts it in while writing the page, and the migration into the page
 * that is there (`addPriceSections`).
 */
export const PRICE_SECTIONS: {
  site: string;
  slug: string;
  product: string;
  /** The section goes behind the last one of this kind. */
  after: string;
  block: { eyebrow?: string; heading: string; intro?: string; anchor?: string; note?: string };
}[] = [
  {
    site: 'www',
    slug: 'baza-znanja',
    product: 'baza-znanja',
    after: 'kbList',
    block: {
      anchor: 'cene',
      eyebrow: 'Pretplata',
      heading: 'Koliko ljudi treba da ima pristup?',
      intro: 'Cena je godišnja i ista je za sve osobe u paketu. Svako ulazi svojim nalogom.',
    },
  },
  {
    site: 'www',
    slug: 'dokumenti',
    product: 'generator-dokumenata',
    after: 'library',
    block: {
      anchor: 'cene',
      eyebrow: 'Pretplata',
      heading: 'Kada Vam treba više dokumenata',
      intro:
        'Prva tri dokumenta u 30 dana su besplatna. Za više od toga postoji mesečna pretplata.',
      note: 'Pretplatnici Baze znanja i klijenti Konfirsa prave dokumenta bez ograničenja i bez ove pretplate.',
    },
  },
  {
    site: 'www',
    slug: 'programi',
    product: 'kpdv',
    after: 'programList',
    block: { anchor: 'cene', heading: 'Cena programa kPDV' },
  },
  {
    site: 'akademija',
    slug: 'pocetna',
    product: 'akademija',
    after: 'trainingList',
    block: { anchor: 'zajedno', heading: 'Obuke zajedno, po povoljnijoj ceni' },
  },
];

type Section = Row & { blockType: string };

/** The page's sections with the prices among them, or null if they are there. */
export function withPrices(
  site: string,
  slug: string,
  blocks: Section[],
  products: Record<string, number | string>,
): Section[] | null {
  const wanted = PRICE_SECTIONS.find((one) => one.site === site && one.slug === slug);
  const id = wanted ? products[wanted.product] : undefined;
  if (!wanted || id === undefined || blocks.some((one) => one.blockType === 'priceList')) {
    return null;
  }
  const at = blocks.map((one) => one.blockType).lastIndexOf(wanted.after);
  const place = at < 0 ? blocks.length : at + 1;
  return [
    ...blocks.slice(0, place),
    { blockType: 'priceList', product: id, configurator: false, ...wanted.block },
    ...blocks.slice(place),
  ];
}

/** What stands around the tables on /cenovnik. */
export const SERVICE_LIST_TEXT = {
  notes: [{ text: services.whoIsClient }],
  included: {
    title: services.included.title,
    lead: services.included.lead,
    items: services.included.items.map((text) => ({ text })),
    after: services.included.after,
  },
  rules: {
    title: services.rules.title,
    items: services.rules.items.map(([title = '', text = '']) => ({ title, text })),
  },
};
