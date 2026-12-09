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
import type { BlockKind, FieldKind } from '@/lib/documents/envelope';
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
  await seedCourses(payload);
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
      pricing: [
        {
          name: placeholder('naziv paketa'),
          price: placeholder('cena'),
          period: 'mesečno',
          includes: [
            { item: 'Knjiženje do dogovorenog broja dokumenata' },
            { item: 'Poreske prijave u rokovima' },
            { item: 'Obračun zarada za prijavljene zaposlene' },
            { item: 'Odgovori na pitanja, pisano, u roku od 24 sata radnim danom' },
          ],
          excludes: [
            { item: 'Zaostala dokumentacija iz prethodnog perioda' },
            { item: 'Poreske kontrole' },
          ],
          highlighted: false,
        },
      ],
      process: [
        {
          title: 'Upitnik',
          text: 'Pet koraka, sa mestom za bruto bilans i zadnje prijave. Traje oko deset minuta.',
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
          question: 'Zašto nema telefona?',
          answer:
            'Zato što odgovor na poresko pitanje treba da ostane zapisan. Pisani odgovor možete sačuvati, poslati dalje i vratiti mu se kroz godinu.',
        },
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
        { title: 'Registracija', text: 'Prijava u APR, PIB, i prijava poreskog statusa.' },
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
        { title: 'Odgovor', text: 'Pisano, sa izvorima i sa onim što bi Vas moglo demontovati.' },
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
  engine?: {
    type: string;
    number: string;
    letterhead: boolean;
    fields: {
      name: string;
      label: string;
      kind: FieldKind;
      required: boolean;
      hint?: string;
    }[];
    body: { kind: BlockKind; text: string; role?: string }[];
  };
}

const DOCUMENTS: SeedDocument[] = [
  {
    slug: 'odluka-o-popisu',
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
      number: 'OD-POPIS-0001',
      letterhead: true,
      fields: [
        {
          name: 'firma',
          label: 'Naziv firme',
          kind: 'text',
          required: true,
          hint: 'Onako kako stoji u APR-u.',
        },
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
        { kind: 'preamble', text: 'Zakonski zastupnik društva {{firma}} donosi' },
        { kind: 'title', text: 'O D L U K U\nO POPISU IMOVINE I OBAVEZA' },
        {
          kind: 'point',
          text: 'Popis imovine i obaveza društva {{firma}} počinje {{pocetak}} godine.',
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

async function seedDocuments(payload: Payload): Promise<void> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'konfirs-seed-'));

  try {
    for (const entry of DOCUMENTS) {
      const where: Where = {
        and: [{ site: { equals: 'www' } }, { slug: { equals: entry.slug } }],
      };

      const data = {
        site: 'www' as const,
        title: entry.title,
        slug: entry.slug,
        description: entry.description,
        category: entry.category,
        access: entry.access,
        tags: entry.tags.map((tag) => ({ tag })),
        placeholderNote: entry.engine
          ? `${PLACEHOLDER} tekst odluke, pročitati pre objave`
          : `${PLACEHOLDER} generisani fajl, zameniti pravim obrascem`,
        ...(entry.engine
          ? {
              engineType: entry.engine.type,
              engineNumber: entry.engine.number,
              engineLetterhead: entry.engine.letterhead,
              engineFields: entry.engine.fields,
              engineBody: entry.engine.body,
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
        // The row is refreshed, the file is left alone: once a real document
        // is uploaded over the placeholder, re-seeding must not undo it.
        await payload.update({
          collection: 'documents',
          id: found.id,
          data,
          overrideAccess: true,
          context: { skipRevalidate: true },
        });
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
    {
      slug: 'test-samostalnosti-u-praksi',
      title: 'Test samostalnosti, kako se primenjuje u praksi',
      source: placeholder('tačan izvor: mišljenje ili rešenje, sa brojem'),
      date: isoDay(2026, 6, 4),
      summary:
        'Pregled kriterijuma i onoga što se u kontrolama zaista gleda. Tiče se preduzetnika sa jednim nalogodavcem i firmi koje angažuju spoljne saradnike.',
      topics: ['Test samostalnosti', 'preduzetnik', 'kontrola'],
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

async function seedCalculators(payload: Payload): Promise<void> {
  const calculators: {
    slug: string;
    name: string;
    kind: string;
    description: string;
    assumptions: string[];
  }[] = [
    {
      slug: 'neto-bruto',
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
      name: 'Paušalni porez',
      kind: 'pausalni-porez',
      description:
        'Procena mesečne obaveze paušalca po delatnosti i opštini. Rešenje Poreske uprave je ono što važi, ovo je procena.',
      assumptions: [
        'Osnovica se računa po polaznoj osnovici za delatnost i koeficijentu opštine.',
        'Procena ne uključuje eventualna umanjenja za prvu godinu.',
      ],
    },
    {
      slug: 'troskovi-prve-godine',
      name: 'Troškovi prve godine',
      kind: 'troskovi-prve-godine',
      description:
        'Šta zaista odlazi u prvoj godini: osnivanje, poreske obaveze, knjigovodstvo i obavezni troškovi.',
      assumptions: ['Firma radi celih dvanaest meseci.', 'Nema zaposlenih osim vlasnika.'],
    },
    {
      slug: 'pdv-prag',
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
      name: 'Kursna lista i konverzija',
      kind: 'kursna-lista',
      description:
        'Srednji kurs Narodne banke Srbije i konverzija u dinare. Prikazujemo listu sa datumom na koji važi, a ne kurs iz ovog trenutka.',
      assumptions: [
        'Računa se po srednjem kursu sa poslednje preuzete liste.',
        'Za knjiženje važi kurs na dan nastanka poslovnog događaja.',
      ],
    },
  ];

  for (const entry of calculators) {
    await upsert(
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
        assumptions: entry.assumptions.map((text) => ({ text })),
      },
    );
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
    site: 'www',
    slug: 'test-samostalnosti-sta-gledati-pre-potpisa',
    title: 'Test samostalnosti: šta pogledati pre potpisa',
    tldr: 'Kriterijuma je devet, a pet ispunjenih menja način oporezivanja. Ugovor se gleda pre potpisa, zato što se posle menja mnogo teže.',
    excerpt: 'Devet kriterijuma, i koje odredbe u ugovoru ih najčešće aktiviraju.',
    category: 'www/porezi',
    cta: 'one-question',
    body: [
      {
        paragraphs: [
          'Test gleda stvarni odnos, ne naziv ugovora. Radno vreme, oprema, mesto rada i broj nalogodavaca su ono što se proverava.',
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
          'Prihod se priznaje kada je usluga izvršena, a ne kada je novac naplaćen. Razlika između tih dva trenutka se zove potraživanje, i ona troši gotovinu.',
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

/* ------------------------------------------------------------------- courses */

async function seedCourses(payload: Payload): Promise<void> {
  const courses: {
    slug: string;
    title: string;
    audience: 'owners' | 'accountants';
    summary: string;
    syllabus: { title: string; text: string; duration: string }[];
    certificate: boolean;
  }[] = [
    {
      slug: 'citanje-bilansa-za-vlasnike',
      title: 'Čitanje bilansa za vlasnike',
      audience: 'owners',
      summary:
        'Pet brojeva koje vlasnik treba da ume da pročita, i pitanja koja posle toga može da postavi knjigovođi.',
      syllabus: [
        {
          title: 'Prihod i trošak',
          text: 'Kada se priznaju i zašto to nije kada novac legne.',
          duration: placeholder('trajanje'),
        },
        {
          title: 'Rezultat',
          text: 'Od bruto marže do neto rezultata, red po red.',
          duration: placeholder('trajanje'),
        },
        {
          title: 'Potraživanja i gotovina',
          text: 'Zašto profitabilna firma može da ostane bez novca.',
          duration: placeholder('trajanje'),
        },
      ],
      certificate: false,
    },
    {
      slug: 'poreski-postupak-u-praksi',
      title: 'Poreski postupak u praksi',
      audience: 'accountants',
      summary:
        'Rokovi, prijave i postupak po kontroli, iz prakse. Namenjeno knjigovođama koji rade sa malim firmama.',
      syllabus: [
        {
          title: 'Prijave i rokovi',
          text: 'Koja prijava kada ide i šta se dešava kada zakasni.',
          duration: placeholder('trajanje'),
        },
        {
          title: 'Kontrola',
          text: 'Šta se traži, u kom redu, i kako se priprema dokumentacija.',
          duration: placeholder('trajanje'),
        },
      ],
      certificate: true,
    },
  ];

  for (const course of courses) {
    const { id } = await upsert(
      payload,
      'courses',
      {
        and: [{ site: { equals: 'akademija' } }, { slug: { equals: course.slug } }],
      },
      {
        site: 'akademija',
        title: course.title,
        slug: course.slug,
        audience: course.audience,
        summary: course.summary,
        body: richText([
          placeholder('Opis kursa: kome je namenjen, šta se posle njega ume, i kako izgleda rad.'),
        ]),
        syllabus: course.syllabus,
        price: placeholder('cena kursa'),
        certificate: course.certificate,
        placeholderNote: `${PLACEHOLDER} program, trajanje i cena, potvrditi`,
        _status: 'published',
      },
    );

    await upsert(
      payload,
      'lessons',
      {
        and: [{ site: { equals: 'akademija' } }, { slug: { equals: `${course.slug}-uvod` } }],
      },
      {
        site: 'akademija',
        title: 'Uvod',
        slug: `${course.slug}-uvod`,
        course: id,
        order: 1,
        summary: 'Šta ćemo raditi, u kom redu i šta Vam treba od materijala.',
        body: richText([
          placeholder('Prva lekcija. U v1 je obična strana, bez videa i bez praćenja napretka.'),
        ]),
        access: 'public',
        _status: 'published',
      },
    );
  }
}
