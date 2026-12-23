import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Payload, Where } from 'payload';
import {
  PLACEHOLDER,
  placeholder,
  daysFromNow,
  isoDay,
  richText,
  richTextWithHeadings,
  upsert,
} from './helpers';
import { PAGE_METADATA } from '@/lib/search/metadata';
import { EMPLOYMENT_DOCUMENTS, type EngineTemplate } from './employment-documents';
import { placeholderPdf } from './pdf';
import type { TaxonomyIds } from './taxonomy';

/**
 * Content: proof, documents, the knowledge base, the calculators, articles
 * and events. Every piece of copy written here is marked as placeholder, both
 * in the text and in `placeholderNote`, so nothing seeded can be mistaken for
 * copy that has been signed off.
 */

export async function seedContent(payload: Payload, ids: TaxonomyIds): Promise<void> {
  await seedTestimonials(payload);
  await seedServices(payload);
  await seedCaseStudies(payload);
  await seedDocuments(payload);
  await seedKnowledgeBase(payload);
  await seedCalculators(payload);
  await seedPosts(payload, ids);
  await seedEvents(payload);
  await seedServicePrices(payload);
}

/* ------------------------------------------------------------- price list */

/**
 * Two groups with two rows each, none of them published.
 *
 * Every row and every price is Veljko's to write: a price list somebody
 * else filled in is a promise somebody else made. These exist so the page
 * has its shape and so the admin shows where the rows go.
 */
async function seedServicePrices(payload: Payload): Promise<void> {
  const groups: { title: string; order: number }[] = [
    { title: 'Redovne računovodstvene usluge', order: 10 },
    { title: 'Registracije i prijave', order: 20 },
  ];

  const ids = new Map<string, number | string>();
  for (const group of groups) {
    const row = await upsert(
      payload,
      'servicePriceGroups',
      { title: { equals: group.title } },
      {
        title: group.title,
        order: group.order,
      },
    );
    if (row) ids.set(group.title, row.id as number | string);
  }

  const rows: {
    group: string;
    name: string;
    unit: string;
    order: number;
    online: boolean;
  }[] = [
    {
      group: 'Redovne računovodstvene usluge',
      name: placeholder('naziv usluge 1, koji upisuje Veljko'),
      unit: placeholder('jedinica mere'),
      order: 10,
      online: false,
    },
    {
      group: 'Redovne računovodstvene usluge',
      name: placeholder('naziv usluge 2, koji upisuje Veljko'),
      unit: placeholder('jedinica mere'),
      order: 20,
      online: false,
    },
    {
      group: 'Registracije i prijave',
      name: placeholder('naziv usluge 3, koji upisuje Veljko'),
      unit: placeholder('jedinica mere'),
      order: 10,
      online: true,
    },
    {
      group: 'Registracije i prijave',
      name: placeholder('naziv usluge 4, koji upisuje Veljko'),
      unit: placeholder('jedinica mere'),
      order: 20,
      online: false,
    },
  ];

  for (const row of rows) {
    const group = ids.get(row.group);
    if (!group) continue;
    await upsert(
      payload,
      'servicePrices',
      { name: { equals: row.name } },
      {
        name: row.name,
        group,
        order: row.order,
        unit: row.unit,
        online: row.online,
        site: 'www',
        // Not in the offer until Veljko has written the row and its price.
        active: false,
      },
    );
  }
}

/* -------------------------------------------------------------- testimonials */

const TESTIMONIALS: {
  site: string;
  company: string;
  person: string;
  role: string;
  industry: string;
  quote: string;
}[] = [
  {
    site: 'www',
    company: 'Firma A d.o.o.',
    person: 'Ime Vlasnika',
    role: 'vlasnik',
    industry: 'IT',
    quote:
      'Prvi put znam šta plaćam i zašto. Odgovor dobijem pisano, pa mogu da se vratim na njega kad mi zatreba.',
  },
  {
    site: 'liro',
    company: 'Firma B d.o.o.',
    person: 'Ime Vlasnika',
    role: 'vlasnik',
    industry: 'Trgovina',
    quote:
      'Fakture i zalihe su na jednom mestu, a knjigovođa vidi isto što i ja. Nema više slanja Excela.',
  },
  {
    site: 'intelligence',
    company: 'Firma C d.o.o.',
    person: 'Ime Vlasnika',
    role: 'direktor',
    industry: 'Usluge',
    quote:
      'Postavio sam jedno pitanje i dobio odgovor sa brojevima, u roku. To mi je bilo dovoljno za odluku.',
  },
  {
    site: 'insights',
    company: 'Firma D d.o.o.',
    person: 'Ime Vlasnika',
    role: 'vlasnik',
    industry: 'Ugostiteljstvo',
    quote: 'Izveštaj razumem bez objašnjavanja. Vidim gde novac stoji i šta dospeva ovog meseca.',
  },
  {
    site: 'akademija',
    company: 'Firma E d.o.o.',
    person: 'Ime Vlasnika',
    role: 'vlasnik',
    industry: 'Konsalting',
    quote: 'Posle kursa razumem svoj bilans. Pitanja knjigovođi su mi sada kraća i konkretnija.',
  },
];

async function seedTestimonials(payload: Payload): Promise<void> {
  for (const entry of TESTIMONIALS) {
    await upsert(
      payload,
      'testimonials',
      {
        and: [{ site: { equals: entry.site } }, { company: { equals: entry.company } }],
      },
      {
        ...entry,
        quote: entry.quote,
        // Nothing is shown on the site until a real consent is on file. The
        // seeded rows exist so the proof block has shape in development.
        consentGiven: false,
        placeholderNote: `${PLACEHOLDER} izmišljena preporuka, zameniti pravom uz pisanu saglasnost`,
      },
    );
  }
}

/* ------------------------------------------------------------------ services */

async function seedServices(payload: Payload): Promise<void> {
  await upsert(
    payload,
    'services',
    {
      and: [{ site: { equals: 'www' } }, { slug: { equals: 'knjigovodstvo' } }],
    },
    {
      site: 'www',
      name: 'Knjigovodstvo',
      slug: 'knjigovodstvo',
      summary:
        'Vođenje knjiga, prijave i rokovi, uz jedan broj koji znate unapred. Sve ide pisano, da ostane zapisano.',
      body: richTextWithHeadings([
        {
          heading: 'Šta ulazi u paušalnu mesečnu cenu',
          paragraphs: [
            'Knjiženje dokumentacije, poreske prijave u rokovima, obračun zarada za prijavljene zaposlene i odgovori na pitanja koja se tiču Vaše firme.',
            'Ako se obim posla promeni, cena se menja samo uz prethodnu pisanu potvrdu. Bez iznenađenja na računu.',
          ],
        },
        {
          heading: 'Šta ne ulazi',
          paragraphs: [
            'Zaostala dokumentacija iz prethodnog perioda, poreske kontrole i revizije, i poslovi koje smo izričito izuzeli u ponudi.',
          ],
        },
      ]),
      process: [
        {
          title: 'Upitnik',
          text: 'Pet koraka, sa mestom za bruto bilans i poslednje prijave. Traje oko tri minuta.',
        },
        {
          title: 'Pregled',
          text: 'Pogledamo šta ima i šta nedostaje, i kažemo Vam to pre nego što pošaljemo cenu.',
        },
        { title: 'Ponuda', text: 'Jedna cena, sa spiskom šta ulazi i šta ne ulazi. Pisano.' },
        {
          title: 'Preuzimanje',
          text: 'Ako je bilo prethodnog knjigovođe, mi vodimo preuzimanje dokumentacije.',
        },
        { title: 'Rad', text: 'Mesečni ritam, rokovi i izveštaj koji razumete.' },
      ],
      faq: [
        {
          question: 'Koliko traje prelazak od prethodnog knjigovođe?',
          answer:
            'Zavisi od stanja dokumentacije. Posle pregleda bruto bilansa kažemo Vam rok, i on stoji u ponudi.',
        },
      ],
      placeholderNote: `${PLACEHOLDER} cene i nazivi paketa, potvrditi sa Veljkom`,
      _status: 'published',
    },
  );

  await upsert(
    payload,
    'services',
    {
      and: [{ site: { equals: 'www' } }, { slug: { equals: 'osnivanje-firme' } }],
    },
    {
      site: 'www',
      name: 'Osnivanje firme',
      slug: 'osnivanje-firme',
      summary: 'Od odluke do PIB-a i prvog računa, sa spiskom šta Vam treba i ko šta radi.',
      body: richText([
        'Osnivanje je kratak posao sa dugim posledicama: oblik, delatnost i poreski status određuju šta plaćate godinama. Zato prvo razgovaramo o tome šta planirate, a onda registrujemo.',
      ]),
      process: [
        {
          title: 'Odluka o obliku',
          text: 'Paušal, preduzetnik sa knjigama ili d.o.o. Sa brojevima, ne sa preporukom iz navike.',
        },
        {
          title: 'Dokumentacija',
          text: 'Pripremimo osnivački akt, odluke i prijave. Vi potpisujete.',
        },
        { title: 'Registracija', text: 'Prijava u APR-u, PIB, i prijava poreskog statusa.' },
        { title: 'Banka i prvi račun', text: 'Otvaranje računa i prvi izlazni dokument.' },
      ],
      placeholderNote: `${PLACEHOLDER} cena osnivanja i rokovi, potvrditi`,
      _status: 'published',
    },
  );

  await upsert(
    payload,
    'services',
    {
      and: [{ site: { equals: 'www' } }, { slug: { equals: 'konsalting' } }],
    },
    {
      site: 'www',
      name: 'Konsalting',
      slug: 'konsalting',
      summary:
        'Jedna odluka, razrađena sa brojevima: oblik, zapošljavanje, PDV, izlazak iz paušala.',
      process: [
        { title: 'Pitanje', text: 'Postavljate ga pisano, sa podacima koje imate.' },
        { title: 'Provera osnova', text: 'Nalazimo propis i praksu na koje se odgovor oslanja.' },
        { title: 'Odgovor', text: 'Pisano, sa izvorima i sa onim što bi zaključak moglo oboriti.' },
      ],
      placeholderNote: `${PLACEHOLDER} cena konsaltinga`,
      _status: 'published',
    },
  );
}

/* -------------------------------------------------------------- case studies */

async function seedCaseStudies(payload: Payload): Promise<void> {
  const studies: {
    site: string;
    slug: string;
    title: string;
    industry: string;
    problem: string;
    did: string;
    numbers: { label: string; value: string }[];
  }[] = [
    {
      site: 'intelligence',
      slug: 'da-li-se-isplati-drugi-lokal',
      title: 'Da li se isplati drugi lokal',
      industry: 'Ugostiteljstvo',
      problem:
        'Vlasnik je imao ponudu za drugi lokal i tri meseca odlaganja odluke, zato što niko nije znao koliko prvi lokal zaista zarađuje posle svih troškova.',
      did: 'Razdvojili smo troškove po lokalu, izračunali doprinos pokriću i projektovali prvih dvanaest meseci drugog lokala u tri scenarija.',
      numbers: [
        { label: 'Vreme do odgovora', value: placeholder('broj dana') },
        { label: 'Razlika u projekciji', value: placeholder('iznos') },
      ],
    },
    {
      site: 'insights',
      slug: 'profit-na-papiru-bez-novca-na-racunu',
      title: 'Profit na papiru, bez novca na računu',
      industry: 'Usluge',
      problem:
        'Bilans je pokazivao dobar rezultat, a firma nije mogla da plati dospele obaveze. Vlasnik nije znao gde je novac.',
      did: 'Napravili smo izveštaj sa starošću potraživanja i projekcijom naplate po klijentu. Problem je bio u dva klijenta sa rokom od devedeset dana.',
      numbers: [
        { label: 'Potraživanja starija od 60 dana', value: placeholder('iznos') },
        { label: 'Skraćenje roka naplate', value: placeholder('broj dana') },
      ],
    },
  ];

  for (const study of studies) {
    await upsert(
      payload,
      'caseStudies',
      {
        and: [{ site: { equals: study.site } }, { slug: { equals: study.slug } }],
      },
      {
        site: study.site,
        slug: study.slug,
        title: study.title,
        company: placeholder('ime firme uz pisanu saglasnost, ili delatnost i veličina'),
        industry: study.industry,
        problem: study.problem,
        whatWeDid: study.did,
        metrics: study.numbers,
        body: richText([
          placeholder(
            'Razrada studije: od čega smo pošli, šta smo merili i šta je vlasnik odlučio.',
          ),
        ]),
        placeholderNote: `${PLACEHOLDER} brojevi i ime klijenta, potvrditi`,
        _status: 'published',
      },
    );
  }
}

/* ----------------------------------------------------------------- documents */

interface SeedDocument {
  slug: string;
  title: string;
  description: string;
  /** When this document is used, in one line, for the library's cards. */
  answers: string;
  popular?: boolean;
  category: string;
  access: 'public' | 'email' | 'subscription';
  tags: string[];
  lines: string[];
  /**
   * A document the engine draws when it is asked for, rather than a file.
   * The type key is the engine's own, read out of its catalogue: see
   * `pnpm folio:types`. The rest of the catalogue is mapped as the engine
   * comes up on the server, because a key is never guessed.
   */
  engine?: EngineTemplate;
  /** Written, and not on the site until somebody has read it. */
  draft?: boolean;
}

const DOCUMENTS: SeedDocument[] = [
  {
    slug: 'odluka-o-popisu',
    answers: 'Kada radite godišnji popis i treba Vam odluka o komisiji i roku.',
    popular: true,
    title: 'Odluka o popisu',
    description:
      'Odluka kojom se određuje komisija i rok za popis na kraju godine. Popunjava se pre početka popisa.',
    category: 'Odluke',
    access: 'public',
    tags: ['popis', 'kraj godine'],
    lines: [
      'Ovo je generisani primer, a ne gotov obrazac.',
      'Pravi obrazac ce zameniti ovaj fajl pre objave sajta.',
      'Polja koja se popunjavaju: naziv firme, PIB, datum popisa, clanovi komisije, rok za izvestaj.',
    ],
    engine: {
      type: 'act.decision',
      letterhead: true,
      fields: [
        { name: 'pocetak', label: 'Datum početka popisa', kind: 'date', required: true },
        { name: 'rok', label: 'Rok za izveštaj komisije', kind: 'date', required: true },
        {
          name: 'komisija',
          label: 'Članovi komisije',
          kind: 'textarea',
          required: true,
          hint: 'Jedno ime u redu.',
        },
        { name: 'potpisnik', label: 'Ko potpisuje', kind: 'text', required: true },
      ],
      body: [
        { kind: 'preamble', text: 'Zakonski zastupnik društva donosi' },
        { kind: 'title', text: 'O D L U K U\nO POPISU IMOVINE I OBAVEZA' },
        {
          kind: 'point',
          text: 'Popis imovine i obaveza počinje {{pocetak}} godine.',
        },
        { kind: 'point', text: 'Popis sprovodi komisija u sastavu:\n{{komisija}}' },
        {
          kind: 'point',
          text: 'Komisija podnosi izveštaj o popisu najkasnije {{rok}} godine.',
        },
        { kind: 'point', text: 'Ova odluka stupa na snagu danom donošenja.' },
        { kind: 'signature', text: '{{potpisnik}}', role: 'Zakonski zastupnik' },
      ],
    },
  },
  {
    slug: 'ugovor-o-delu',
    answers: 'Kada angažujete nekoga na kratko, van radnog odnosa.',
    popular: true,
    title: 'Ugovor o delu',
    description:
      'Šablon ugovora o delu, sa mestom za predmet posla, rok i naknadu. Uz ugovor ide i prijava poreza po odbitku.',
    category: 'Ugovori',
    access: 'email',
    tags: ['ugovor', 'porez po odbitku'],
    lines: [
      'Ovo je generisani primer, a ne gotov obrazac.',
      'Pravi sablon ce zameniti ovaj fajl pre objave sajta.',
      'Polja koja se popunjavaju: ugovorne strane, predmet posla, rok, naknada, nacin obracuna poreza.',
    ],
  },
  {
    slug: 'kontrolna-lista-za-poresku-kontrolu',
    answers: 'Kada Vam je najavljena poreska kontrola.',
    title: 'Kontrolna lista za poresku kontrolu',
    description:
      'Šta se traži, u kom redu, i gde se najčešće zapinje. Pripremljeno iz prakse, za firmu koja je dobila obaveštenje o kontroli.',
    category: 'Kontrolne liste',
    access: 'subscription',
    tags: ['kontrola', 'dokumentacija'],
    lines: [
      'Ovo je generisani primer, a ne gotova kontrolna lista.',
      'Pravi sadrzaj ce zameniti ovaj fajl pre objave sajta.',
      'Struktura: dokumentacija po godinama, prijave, izvodi, ugovori, popisi, i spisak najcescih nedostataka.',
    ],
  },
];

/** What a document is also searched by, from the one file that says so. */
const words = (slug: string) => PAGE_METADATA[`www:/dokumenti/${slug}`];

export async function seedDocuments(payload: Payload, only?: string[]): Promise<void> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'konfirs-seed-'));

  try {
    for (const entry of [...DOCUMENTS, ...EMPLOYMENT_DOCUMENTS] as SeedDocument[]) {
      if (only && !only.includes(entry.slug)) continue;
      const where: Where = {
        and: [{ site: { equals: 'www' } }, { slug: { equals: entry.slug } }],
      };

      const data = {
        site: 'www' as const,
        title: entry.title,
        slug: entry.slug,
        description: entry.description,
        answers: entry.answers,
        popular: entry.popular ?? false,
        category: entry.category,
        access: entry.access,
        tags: entry.tags.map((tag) => ({ tag })),
        _status: entry.draft ? ('draft' as const) : ('published' as const),
        ...(entry.draft
          ? {
              keywords: words(entry.slug)?.keywords.map((text) => ({ text })),
              questions: words(entry.slug)?.questions.map((text) => ({ text })),
            }
          : {}),
        placeholderNote: entry.engine
          ? `${PLACEHOLDER} ${entry.draft ? '' : 'tekst odluke, '}pročitati pre objave`
          : `${PLACEHOLDER} generisani fajl, zameniti pravim obrascem`,
        ...(entry.engine
          ? {
              engineType: entry.engine.type,
              engineLetterhead: entry.engine.letterhead,
              engineCompany: entry.engine.company ?? false,
              engineFields: entry.engine.fields,
              engineBody: entry.engine.body,
              engineChecks: entry.engine.checks ?? [],
            }
          : {}),
      };

      const existing = await payload.find({
        collection: 'documents',
        where,
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const found = existing.docs[0];

      if (found) {
        // Left exactly as it is. Once a real document has been uploaded over
        // the placeholder, or its text edited, re-seeding must not undo it.
        continue;
      }

      const file = path.join(directory, `${entry.slug}.pdf`);
      await fs.writeFile(file, placeholderPdf(entry.title, entry.lines));
      await payload.create({
        collection: 'documents',
        data,
        filePath: file,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
    }
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
}

/**
 * The four documents an employer signs lead to one another and to
 * Administracija, whose people do this for a client. Written after the
 * pages, and only where nobody has chosen anything.
 */
export async function linkEmploymentDocuments(payload: Payload): Promise<void> {
  const slugs = EMPLOYMENT_DOCUMENTS.map((one) => one.slug);
  const documents = await payload.find({
    collection: 'documents',
    where: { site: { equals: 'www' }, slug: { in: slugs } },
    limit: slugs.length,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });
  const page = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'www' }, slug: { equals: 'administracija' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  for (const row of documents.docs) {
    if (row.related?.length) continue;
    await payload.update({
      collection: 'documents',
      id: row.id,
      draft: row._status === 'draft',
      data: {
        related: [
          ...page.docs.map((one) => ({ relationTo: 'pages' as const, value: one.id })),
          ...documents.docs
            .filter((one) => one.id !== row.id)
            .map((one) => ({ relationTo: 'documents' as const, value: one.id })),
        ],
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }
}

/* ------------------------------------------------------------ knowledge base */

async function seedKnowledgeBase(payload: Payload): Promise<void> {
  const entries: {
    slug: string;
    title: string;
    source: string;
    date: string;
    summary: string;
    topics: string[];
  }[] = [
    {
      slug: 'pdv-na-usluge-stranom-licu',
      title: 'PDV na usluge stranom licu, mesto prometa',
      source: placeholder('tačan broj i datum mišljenja Ministarstva finansija'),
      date: isoDay(2026, 3, 18),
      summary:
        'Kada se usluga pruža licu iz inostranstva, mesto prometa određuje da li se PDV obračunava u Srbiji. Mišljenje se tiče firmi koje rade za strane klijente i koje se približavaju pragu.',
      topics: ['PDV', 'mesto prometa', 'inostranstvo'],
    },
  ];

  for (const entry of entries) {
    await upsert(
      payload,
      'knowledgeBase',
      {
        and: [{ site: { equals: 'www' } }, { slug: { equals: entry.slug } }],
      },
      {
        site: 'www',
        title: entry.title,
        slug: entry.slug,
        source: entry.source,
        date: entry.date,
        summary: entry.summary,
        body: richTextWithHeadings([
          {
            heading: 'Šta mišljenje kaže',
            paragraphs: [placeholder('Prepis relevantnog dela, sa tačnim citatom i brojem akta.')],
          },
          {
            heading: 'Šta to menja u praksi',
            paragraphs: [
              placeholder(
                'Kako se primenjuje, na koga se odnosi i šta treba promeniti u evidenciji.',
              ),
            ],
          },
        ]),
        access: 'subscription',
        topics: entry.topics.map((topic) => ({ topic })),
        placeholderNote: `${PLACEHOLDER} izvor i tekst mišljenja, obavezno proveriti pre objave`,
        _status: 'published',
      },
    );
  }
}

/* --------------------------------------------------------------- calculators */

/** All of them, or the ones named: a new calculator reaches a live database too. */
export async function seedCalculators(payload: Payload, only?: readonly string[]): Promise<void> {
  const calculators: {
    slug: string;
    name: string;
    kind: string;
    description: string;
    /** The question it answers, in one line, for the library's cards. */
    answers: string;
    /** What the reader has to have ready before they start. */
    inputs: string[];
    popular?: boolean;
    assumptions: string[];
    /** Up to four amounts offered as buttons above the amount field. */
    quickAmounts?: number[];
    /** Two or three words, set large on the card: "Bruto → neto". */
    sample?: string;
    /** Only the checklist calculator: the criteria a reader ticks. */
    criteria?: string[];
    /** Only the checklist calculator: from how many ticks it fails. */
    failThreshold?: number;
    /** The card and the page in English, for the calculators that have it. */
    en?: {
      name: string;
      sample: string;
      description: string;
      answers: string;
      inputs: string[];
      assumptions: string[];
    };
  }[] = [
    {
      slug: 'neto-bruto',
      sample: 'Bruto → neto',
      answers: 'Koliko ostaje zaposlenom od bruto plate, i koliko ta plata košta poslodavca.',
      inputs: ['Neto ili bruto iznos'],
      popular: true,
      quickAmounts: [80000, 120000, 200000],
      name: 'Neto u bruto, i obrnuto',
      kind: 'neto-bruto',
      description:
        'Koliko poslodavca ukupno košta zarada koju zaposleni dobija na račun, i koliko od bruto iznosa ostaje zaposlenom.',
      assumptions: [
        'Zaposleni je prijavljen na puno radno vreme kod jednog poslodavca.',
        'Nema prava na umanjenje osnovice po posebnim osnovima.',
      ],
    },
    {
      slug: 'pausalni-porez',
      sample: 'Paušal mesečno',
      answers: 'Koliko paušalac plaća mesečno za svoju delatnost.',
      inputs: ['Šifra delatnosti', 'Opština'],
      popular: true,
      quickAmounts: [1200000, 3000000, 6000000],
      name: 'Paušalni porez',
      kind: 'pausalni-porez',
      description:
        'Procena mesečne obaveze paušalca po delatnosti. Rešenje Poreske uprave je ono što važi, ovo je procena.',
      assumptions: [
        'Osnovica se računa po polaznoj osnovici za delatnost i propisanim koeficijentima.',
        'Uredba osnovicu izvodi iz podataka opštine, pa procena odstupa od rešenja.',
      ],
    },
    {
      slug: 'troskovi-prve-godine',
      sample: 'Prva godina',
      answers: 'Na koliko para da računate do kraja prve godine firme.',
      inputs: ['Oblik firme', 'Mesec osnivanja', 'Knjigovodstvena naknada'],
      popular: true,
      name: 'Troškovi prve godine',
      kind: 'troskovi-prve-godine',
      description:
        'Šta zaista odlazi u prvoj godini: osnivanje, poreske obaveze, knjigovodstvo i obavezni troškovi.',
      assumptions: [
        'Firma radi bez prekida od izabranog meseca osnivanja do kraja godine.',
        'Nema zaposlenih osim vlasnika.',
      ],
    },
    {
      slug: 'pdv-prag',
      sample: 'PDV prag',
      answers: 'Kada ćete po sadašnjem tempu morati u sistem PDV-a.',
      inputs: ['Prihod do sada', 'Period na koji se odnosi'],
      quickAmounts: [3000000, 5000000, 7000000],
      name: 'Kada ulazim u PDV',
      kind: 'pdv-prag',
      description:
        'Kada će Vas prihod dovesti do praga za PDV, po trenutnom tempu. Prag se gleda na poslednjih dvanaest meseci.',
      assumptions: [
        'Tempo prihoda ostaje isti kao u periodu koji ste uneli.',
        'Ceo promet ulazi u prag, uključujući i onaj koji se ne oporezuje PDV-om.',
      ],
    },
    {
      slug: 'isplati-li-se',
      sample: 'Uz zaposlenje',
      answers: 'Isplati li se otvoriti firmu za dopunski rad uz zaposlenje.',
      inputs: ['Očekivani godišnji prihod', 'Da li ste zaposleni'],
      quickAmounts: [600000, 1200000, 2400000],
      name: 'Isplati li se dopunski rad',
      kind: 'isplati-li-se',
      description:
        'Poređenje: dopunski rad kao preduzetnik uz zaposlenje, ili bez firme. Sa doprinosima i porezom, ne samo sa prihodom.',
      assumptions: [
        'Već ste prijavljeni na socijalno osiguranje kod poslodavca.',
        'Poređenje se radi na godišnjem nivou.',
      ],
    },
    {
      slug: 'kursna-lista',
      sample: 'Kurs na dan',
      answers: 'Po kom kursu da preračunate iznos u dinare, na dan koji Vam treba.',
      inputs: ['Valuta', 'Iznos', 'Datum'],
      name: 'Kursna lista i konverzija',
      kind: 'kursna-lista',
      description:
        'Srednji kurs Narodne banke Srbije i konverzija u dinare. Prikazujemo listu sa datumom na koji važi, a ne kurs iz ovog trenutka.',
      assumptions: [
        'Računa se po srednjem kursu sa poslednje preuzete liste.',
        'Za knjiženje važi kurs na dan nastanka poslovnog događaja.',
      ],
    },
    {
      slug: 'test-samostalnosti',
      sample: '9 kriterijuma',
      answers: 'Da li Vaš aranžman prolazi test samostalnosti, po devet kriterijuma.',
      inputs: ['Ugovor koji potpisujete', 'Kako posao zaista teče'],
      name: 'Test samostalnosti',
      kind: 'test-samostalnosti',
      description:
        'Štiklirate kriterijume koji važe za Vaš aranžman i odmah vidite na kojoj ste strani granice. Zamenjuje tekst koji je iste kriterijume objašnjavao u prozi.',
      assumptions: [
        'Gleda se stvarni odnos, ne naziv ugovora.',
        'Ishod zavisi od celog ugovora, pa je ovo provera pre razgovora sa računovođom.',
      ],
      // Nine criteria, as the law has them. The text is Veljko's: a
      // criterion written approximately is a criterion answered wrongly.
      criteria: Array.from({ length: 9 }, (_, index) =>
        placeholder(`kriterijum ${String(index + 1)} iz zakona, doslovno`),
      ),
      failThreshold: 5,
    },
    {
      slug: 'zatezna-kamata',
      sample: 'Zatezna kamata',
      answers: 'Kolika je zakonska zatezna kamata na dug u dinarima koji nije plaćen u roku.',
      inputs: ['Iznos duga', 'Rok za plaćanje', 'Dan plaćanja'],
      quickAmounts: [50000, 100000, 500000],
      name: 'Zatezna kamata',
      kind: 'zatezna-kamata',
      description:
        'Zakonska zatezna kamata na dug firmi ili osobi, i na porez i doprinose. Sa tabelom perioda, jer se stopa menja sa odlukama Narodne banke Srbije.',
      assumptions: ['Delimične uplate nisu uračunate.', 'Ugovor može da predvidi drugu stopu.'],
      en: {
        name: 'Late payment interest',
        sample: 'Late interest',
        description:
          'Statutory interest on a debt to a firm or a person, and on tax and contributions. With a table of periods, because the rate changes with the decisions of the National Bank of Serbia.',
        answers:
          'How much statutory interest is due on a debt in dinars that was not paid on time.',
        inputs: ['Amount owed', 'Due date', 'Payment date'],
        assumptions: ['Partial payments are not included.', 'A contract may set another rate.'],
      },
    },
    {
      slug: 'otpremnina',
      sample: 'Otpremnina',
      answers: 'Koliki je najmanji iznos otpremnine koji zakon propisuje.',
      inputs: ['Razlog prestanka', 'Prosečna zarada', 'Pune godine kod poslodavca'],
      quickAmounts: [80000, 120000, 200000],
      name: 'Otpremnina',
      kind: 'otpremnina',
      description:
        'Zakonski minimum otpremnine za tehnološki višak i za odlazak u penziju. Poslodavac svojim aktom može da predvidi veći iznos.',
      assumptions: ['Nepuna godina rada se ne računa.', 'Porez nije računat.'],
      en: {
        name: 'Severance pay',
        sample: 'Severance pay',
        description:
          'The legal minimum of severance pay for redundancy and for retirement in Serbia. The employer\u2019s own rules may set a higher amount.',
        answers: 'What is the lowest severance pay the law in Serbia allows.',
        inputs: ['Why the job ends', 'Average salary', 'Full years with the employer'],
        assumptions: ['An incomplete year does not count.', 'Tax is not calculated.'],
      },
    },
  ];

  for (const entry of calculators) {
    if (only && !only.includes(entry.slug)) continue;
    const { id, created } = await upsert(
      payload,
      'calculators',
      {
        and: [{ site: { equals: 'www' } }, { slug: { equals: entry.slug } }],
      },
      {
        site: 'www',
        name: entry.name,
        slug: entry.slug,
        kind: entry.kind,
        description: entry.description,
        answers: entry.answers,
        sample: entry.sample,
        inputs: entry.inputs.map((text) => ({ text })),
        popular: entry.popular ?? false,
        assumptions: entry.assumptions.map((text) => ({ text })),
        quickAmounts: entry.quickAmounts?.map((amount) => ({ amount })),
        criteria: entry.criteria?.map((text) => ({ text })),
        failThreshold: entry.failThreshold,
      },
    );
    if (!created || !entry.en) continue;
    const { inputs, assumptions, ...en } = entry.en;
    // The rows of a list carry ids: the English words go onto the same rows.
    const made = (await payload.findByID({
      collection: 'calculators',
      id,
      depth: 0,
      overrideAccess: true,
    })) as Record<'inputs' | 'assumptions', { id?: string | null }[] | null>;
    const onto = (name: 'inputs' | 'assumptions', texts: string[]) =>
      texts.map((text, position) => ({ id: made[name]?.[position]?.id, text }));
    await payload.update({
      collection: 'calculators',
      id,
      locale: 'en',
      data: {
        ...en,
        slug: entry.slug,
        inputs: onto('inputs', inputs),
        assumptions: onto('assumptions', assumptions),
      } as never,
      overrideAccess: true,
      context: { skipRevalidate: true, seed: true },
    });
  }
}

/* --------------------------------------------------------------------- posts */

interface SeedPost {
  site: string;
  slug: string;
  title: string;
  tldr: string;
  excerpt: string;
  category?: string;
  series?: string;
  seriesOrder?: number;
  cta: string;
  /** 'answer' for Petak pitanja, Jedno pitanje and the Intelligence archive. */
  signedAs?: 'expert' | 'answer';
  body: { heading?: string; paragraphs: string[] }[];
  faq?: { question: string; answer: string }[];
  validityNote?: string;
}

const POSTS: SeedPost[] = [
  {
    site: 'www',
    slug: 'pausal-ili-knjige-sta-se-isplati',
    title: 'Paušal ili knjige: kada se šta isplati',
    tldr: 'Paušal je predvidiv i jeftin dok su troškovi mali. Kada troškovi pređu oko polovine prihoda, knjige obično daju manju obavezu. Granica se ne pogađa, ona se izračuna.',
    excerpt:
      'Paušal nije uvek jeftiniji. Gde je granica, i koji podaci su potrebni da bi se odluka donela sa brojevima.',
    category: 'www/pausal',
    cta: 'preduzetnik',
    validityNote: 'Važi za 2027.',
    body: [
      {
        paragraphs: [
          'Paušal se plaća po rešenju, u istom iznosu svakog meseca, bez obzira na to koliko je zarađeno i potrošeno. Knjige se plaćaju po rezultatu: porez ide na razliku prihoda i priznatih troškova.',
        ],
      },
      {
        heading: 'Kada paušal pobeđuje',
        paragraphs: [
          'Kada su troškovi mali, a prihod stabilan. Programer koji radi sa laptopa i bez zaposlenih najčešće plaća manje u paušalu nego što bi platio na razliku.',
        ],
      },
      {
        heading: 'Kada knjige pobeđuju',
        paragraphs: [
          'Kada troškovi postanu veliki i dokumentovani: zakup, oprema, roba, podizvođači. Tada se porez plaća na stvarnu razliku, koja je manja od paušalne osnovice.',
          placeholder('Ovde ide konkretan primer sa brojevima za 2027, posle potvrde parametara.'),
        ],
      },
    ],
    faq: [
      {
        question: 'Mogu li da pređem sa paušala na knjige tokom godine?',
        answer:
          'Prelazak se najčešće primenjuje od sledeće poreske godine. Rokovi za prijavu su propisani i gledaju se unapred.',
      },
    ],
  },
  {
    site: 'www',
    slug: 'kada-ulazim-u-pdv',
    title: 'Kada ulazim u PDV i šta se tada menja',
    tldr: 'Prag se gleda na poslednjih dvanaest meseci, ne na kalendarsku godinu. Prijava ima rok. Posle prijave menjaju se fakture, evidencija i mesečni ritam.',
    excerpt:
      'Prag, rok za prijavu i šta se u firmi zaista menja onog dana kada postanete obveznik.',
    category: 'www/pdv',
    cta: 'books-review',
    validityNote: 'Važi za 2027.',
    body: [
      {
        paragraphs: [
          'Prag se posmatra unazad, na period od dvanaest meseci, i u njega ulazi i promet koji se ne oporezuje PDV-om. Zato i firma koja radi isključivo za inostranstvo može doći do praga.',
        ],
      },
      {
        heading: 'Šta se menja posle prijave',
        paragraphs: [
          'Faktura dobija obavezne elemente, uvodi se evidencija PDV-a, i javlja se mesečna ili tromesečna prijava sa rokom. Ulazni PDV se odbija samo ako dokument ispunjava uslove.',
        ],
      },
    ],
  },
  {
    site: 'www',
    slug: 'prva-godina-firme-sta-stvarno-kosta',
    title: 'Prva godina firme: šta stvarno košta',
    tldr: 'Osnivanje je najmanji trošak. Najveći su obavezni doprinosi i knjigovodstvo, a najčešće zaboravljeni su oprema i softver.',
    excerpt:
      'Spisak troškova prve godine, od APR-a do opreme, sa onim što vlasnici najčešće ne predvide.',
    category: 'www/osnivanje',
    series: 'www/prva-godina-firme',
    seriesOrder: 1,
    cta: 'intake',
    body: [
      {
        paragraphs: [
          'Registracija u APR-u je jednokratan i mali trošak. Ono što se ponavlja svakog meseca određuje da li će firma preživeti prvu godinu.',
        ],
      },
      {
        heading: 'Obavezno, svakog meseca',
        paragraphs: [
          'Porez i doprinosi, knjigovodstvo, održavanje računa u banci i, ako postoji obaveza, fiskalna kasa.',
        ],
      },
    ],
  },
  {
    site: 'liro',
    slug: 'zasto-liro-ne-zamenjuje-knjigovodju',
    title: 'Zašto Liro Business Apps ne zamenjuje knjigovođu',
    tldr: 'Liro Business Apps vodi operativu: fakture, zalihe, naplatu. Knjige, prijave i odgovornost ostaju kod knjigovođe. Tako oba posla rade ono što najbolje umeju.',
    excerpt: 'Granica između softvera i kancelarije, i zašto je dobro što postoji.',
    category: 'liro/proizvod',
    cta: 'liro',
    body: [
      {
        paragraphs: [
          'Softver ne potpisuje prijavu i ne odgovara za nju. Zato Liro Business Apps ne pokušava da bude knjigovođa: aplikacija sređuje podatke tako da knjigovođa ima manje posla i manje pitanja.',
        ],
      },
    ],
  },
  {
    site: 'liro',
    slug: 'uvoz-iz-excela-bez-gubljenja-podataka',
    title: 'Uvoz iz Excela bez gubljenja podataka',
    tldr: 'Uvoz ide u tri koraka: mapiranje kolona, provera i potvrda. Ništa se ne upisuje pre nego što vidite šta će biti upisano.',
    excerpt: 'Kako izgleda prelazak sa tabela na Liro Business Apps, i šta se proverava pre upisa.',
    category: 'liro/proizvod',
    cta: 'liro',
    body: [
      {
        paragraphs: [
          'Tabela se ne uvozi naslepo. Prvo se kolone mapiraju na polja, zatim se prikaže šta je prepoznato, a šta nije, i tek onda se potvrđuje upis.',
        ],
      },
    ],
  },
  {
    site: 'intelligence',
    slug: 'jedno-pitanje-i-zasto-samo-jedno',
    title: 'Jedno pitanje, i zašto samo jedno',
    tldr: 'Jedno pitanje dobija ceo odgovor: podatke, metod, rezultat i ono što bi ga oborilo. Deset pitanja dobijaju deset mišljenja.',
    excerpt:
      'Zašto usluga ima oblik jednog pitanja, i kako se pitanje postavlja da bi odgovor bio upotrebljiv.',
    category: 'intelligence/analitika',
    cta: 'one-question',
    signedAs: 'answer',
    body: [
      {
        paragraphs: [
          'Odluka se ne donosi na osnovu mišljenja, nego na osnovu brojeva i jasnog metoda. Za to je potrebno vreme, pa je pitanje jedno.',
        ],
      },
    ],
  },
  {
    site: 'insights',
    slug: 'profit-nije-novac-na-racunu',
    title: 'Profit nije novac na računu',
    tldr: 'Profit je rezultat perioda, gotovina je stanje na dan. Firma može biti profitabilna i nelikvidna u isto vreme, i to se vidi u potraživanjima.',
    excerpt: 'Zašto dobar bilans uspeha ne znači da ima čime da se plati, i gde se to vidi.',
    category: 'insights/izvestaji',
    series: 'insights/citanje-bilansa',
    seriesOrder: 1,
    cta: 'trial-report',
    body: [
      {
        paragraphs: [
          'Prihod se priznaje kada je usluga izvršena, a ne kada je novac naplaćen. Razlika između ta dva trenutka se zove potraživanje, i ona troši gotovinu.',
        ],
      },
    ],
  },
  {
    site: 'akademija',
    slug: 'sta-vlasnik-treba-da-zna-o-svojim-knjigama',
    title: 'Šta vlasnik treba da zna o svojim knjigama',
    tldr: 'Dovoljno je pet brojeva: prihod, trošak, rezultat, potraživanja i gotovina. Ko njih čita, može da postavi pravo pitanje knjigovođi.',
    excerpt: 'Minimum koji vlasniku treba da bi razgovor sa knjigovođom imao smisla.',
    category: 'akademija/ucenje',
    cta: 'newsletter',
    body: [
      {
        paragraphs: [
          'Niko ne traži od vlasnika da knjiži. Traži se da zna gde da pogleda i šta da pita, da odluka ne bi zavisila od osećaja.',
        ],
      },
    ],
  },
];

async function seedPosts(payload: Payload, ids: TaxonomyIds): Promise<void> {
  const author = ids.authors['veljko'];
  let offset = 0;

  for (const post of POSTS) {
    offset += 3;
    await upsert(
      payload,
      'posts',
      {
        and: [{ site: { equals: post.site } }, { slug: { equals: post.slug } }],
      },
      {
        site: post.site,
        title: post.title,
        slug: post.slug,
        tldr: post.tldr,
        excerpt: post.excerpt,
        body: richTextWithHeadings(post.body),
        author,
        category: post.category ? ids.categories[post.category] : undefined,
        series: post.series ? ids.series[post.series] : undefined,
        seriesOrder: post.seriesOrder,
        cta: post.cta,
        signedAs: post.signedAs ?? 'expert',
        faq: post.faq ?? [],
        validityNote: post.validityNote,
        publishedAt: daysFromNow(-offset),
        placeholderNote: `${PLACEHOLDER} tekst je seed, pročitati i potvrditi pre objave`,
        _status: 'published',
      },
    );
  }
}

/* -------------------------------------------------------------------- events */

async function seedEvents(payload: Payload): Promise<void> {
  // Petak pitanja is weekly; the seed puts the next four Fridays in, so the
  // page has something to show in development.
  for (let week = 0; week < 4; week += 1) {
    const date = nextFriday(week);
    const slug = `petak-pitanja-${date.slice(0, 10)}`;
    await upsert(
      payload,
      'events',
      {
        and: [{ site: { equals: 'www' } }, { slug: { equals: slug } }],
      },
      {
        site: 'www',
        name: `Petak pitanja, ${date.slice(8, 10)}. ${date.slice(5, 7)}.`,
        slug,
        kind: 'petak-pitanja',
        date,
        description:
          'Jedno pitanje čitaoca, sa odgovorom koji ima osnov. Pitanja se primaju do četvrtka u podne, odgovor izlazi u petak.',
        formKind: 'friday-question',
        _status: 'published',
      },
    );
  }

  await upsert(
    payload,
    'events',
    {
      and: [{ site: { equals: 'akademija' } }, { slug: { equals: 'citanje-bilansa-za-vlasnike' } }],
    },
    {
      site: 'akademija',
      name: 'Čitanje bilansa za vlasnike',
      slug: 'citanje-bilansa-za-vlasnike',
      kind: 'course-intake',
      date: daysFromNow(30),
      description: placeholder('termin i trajanje grupe, potvrditi'),
      formKind: 'academy-interest',
      _status: 'published',
    },
  );
}

function nextFriday(weeksAhead: number): string {
  const date = new Date();
  date.setHours(10, 0, 0, 0);
  const days = (5 - date.getDay() + 7) % 7 || 7;
  date.setDate(date.getDate() + days + weeksAhead * 7);
  return date.toISOString();
}
