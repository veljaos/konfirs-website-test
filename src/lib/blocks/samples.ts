import type { Payload } from 'payload';
import {
  assetSection,
  calculator,
  caseStudyList,
  compareTwo,
  comparison,
  ctaPanel,
  documentList,
  factorList,
  faq,
  form,
  glossaryList,
  heroBand,
  kbList,
  moduleSection,
  peopleSection,
  postList,
  priceList,
  processLine,
  productBand,
  proof,
  prose,
  reportExample,
  stats,
  stepLine,
  timelineCards,
  trainingList,
  valueCards,
  type Block,
} from './build';

/**
 * One sample of every section, in every variant, for the block gallery at
 * `/_blocks`.
 *
 * The gallery exists to police three rules at once: that every block in
 * `payload/blocks` has a component, that every variant of it renders, and
 * that no section carries copy of its own. A section whose text comes from a
 * component rather than from its document shows up here immediately, because
 * the sample text below is deliberately about the section itself.
 *
 * The sections that point at documents need ids, so they are looked up; where
 * a collection is empty the gallery says so instead of rendering an empty
 * section, which is itself worth seeing.
 */

export interface SampleGroup {
  blockType: string;
  label: string;
  variants: { variant: string; block: Block }[];
  missing?: string;
}

interface Ids {
  calculator?: string | number;
  documents: (string | number)[];
  testimonials: (string | number)[];
  caseStudies: (string | number)[];
}

async function firstIds(payload: Payload): Promise<Ids> {
  const pick = async (collection: string, limit = 3): Promise<(string | number)[]> => {
    try {
      const found = await payload.find({
        collection: collection as never,
        limit,
        depth: 0,
        overrideAccess: true,
        draft: true,
      });
      return (found.docs as { id: string | number }[]).map((entry) => entry.id);
    } catch {
      return [];
    }
  };

  const [calculators, documents, testimonials, caseStudies] = await Promise.all([
    pick('calculators', 1),
    pick('documents'),
    pick('testimonials'),
    pick('caseStudies'),
  ]);

  return {
    calculator: calculators[0],
    documents,
    testimonials,
    caseStudies,
  };
}

const LOREM_FREE = {
  // Not Lorem ipsum: text that says what the section is for, so a reviewer
  // can tell a styling problem from a content problem.
  heading: 'Naslov sekcije stoji u dokumentu, ne u komponenti',
  intro:
    'Ovaj tekst dolazi iz uzorka u kodu samo zato što je ovo galerija. Na pravoj strani svaki red teksta dolazi iz dokumenta koji urednik menja bez programera.',
};

export async function sampleGroups(payload: Payload): Promise<SampleGroup[]> {
  const ids = await firstIds(payload);

  const groups: SampleGroup[] = [
    {
      blockType: 'heroBand',
      label: 'Hero pojas',
      variants: [
        {
          variant: 'sa slikom',
          block: heroBand({
            label: 'Red iznad naslova, u akcentu',
            heading: 'Jedna rečenica koja odgovara zašto je posetilac došao',
            lead: 'Ispod naslova stoji jedna misao više i tačno jedna glavna akcija. Druga akcija je dopuštena, ali nije ravnopravna.',
            primaryCta: { label: 'Glavna akcija', href: '#' },
            secondaryCta: { label: 'Druga akcija', href: '#' },
            reassurance: 'Red ispod dugmeta: koliko traje i šta se dešava posle.',
            composition: 'balance',
            compositionAlt:
              'Kartica ulazne fakture iz Liro Business Apps stiže na bruto bilans, sa zelenom kvačicom',
          }),
        },
        {
          variant: 'bez slike',
          block: heroBand({
            label: 'Unutrašnja strana',
            heading: 'Naslov strane koja nema kompoziciju sa desne strane',
            lead: 'Pojas sa gradijentom radi i bez slike; tekst onda ide preko cele širine.',
            primaryCta: { label: 'Glavna akcija', href: '#' },
          }),
        },
      ],
    },
    {
      blockType: 'valueCards',
      label: 'Kartice',
      variants: (['2', '3', '4'] as const).map((columns) => ({
        variant: `${columns} u redu`,
        block: valueCards({
          ...LOREM_FREE,
          columns,
          items: [
            { asset: 'EKRAN-W04', title: 'Prva kartica', text: 'Jedna rečenica o tome šta je.' },
            {
              asset: 'DOK-W03',
              title: 'Druga kartica',
              text: 'Opis druge dužine, da se vidi poravnanje.',
            },
            { asset: 'LINIJA-W01', title: 'Treća kartica', text: 'Kratko.' },
            { title: 'Četvrta, bez slike', text: 'Kartica bez slike mora da izgleda kao kartica.' },
          ].slice(0, Number(columns)),
          note: 'Red ispod kartica, u tišem tonu.',
        }),
      })),
    },
    {
      blockType: 'productBand',
      label: 'Tamni pojas',
      variants: [
        {
          variant: 'sa znakom',
          block: productBand({
            heading: 'Cela firma na jednom mestu.',
            lead: 'Jedini tamni pojas koji svetla strana sme da ima. Uzima boje Liro Business Apps za sebe, a strana ostaje svetla.',
            cta: { label: 'Upoznajte Liro Business Apps', href: '#' },
            asset: 'EKRAN-L02',
          }),
        },
      ],
    },
    {
      blockType: 'timelineCards',
      label: 'Mesec u karticama',
      variants: [
        {
          variant: 'četiri',
          block: timelineCards({
            eyebrow: 'Jedan mesec',
            heading: 'Kada se šta dešava i ko to radi',
            items: [
              {
                asset: 'EKRAN-W04',
                when: 'Svaki dan',
                who: 'Vi',
                title: 'Stigne faktura',
                text: 'Vidite je u Liro Business Apps i odobrite jednim dodirom.',
              },
              {
                asset: 'DOK-W03',
                when: 'Tokom meseca',
                who: 'Konfirs',
                title: 'Knjiženje',
                text: 'Dokumenti se knjiže kako stižu.',
              },
              {
                asset: 'EKRAN-W05',
                when: 'Do 15.',
                who: 'Konfirs',
                title: 'Prijave',
                text: 'PDV i ostale prijave idu u rokovima.',
              },
              {
                asset: 'EKRAN-W02',
                when: 'Pred isplatu',
                who: 'Vi',
                title: 'Zarade',
                text: 'Obračun potvrđujete u Liro Business Apps.',
              },
            ],
          }),
        },
      ],
    },
    {
      blockType: 'factorList',
      label: 'Faktori',
      variants: [
        {
          variant: 'numerisano',
          block: factorList({
            eyebrow: 'Ponuda po meri',
            heading: 'Svaka firma je drugačija, pa je i ponuda.',
            intro:
              'Levo naslov i akcija, desno numerisana lista. Brojevi su ono što listu čini metodom, a ne prodajnim tekstom.',
            cta: { label: 'Zatražite ponudu', href: '#' },
            listHeading: 'Šta gledamo',
            items: [
              {
                title: 'Obim dokumenata',
                text: 'Koliko faktura, izvoda i naloga mesečno prolazi kroz knjige.',
              },
              { title: 'Zaposleni', text: 'Broj zaposlenih, smene, putni nalozi i bolovanja.' },
              {
                title: 'Složenost',
                text: 'Uvoz i izvoz, više delatnosti, magacin, povezana lica.',
              },
            ],
          }),
        },
      ],
    },
    {
      blockType: 'stepLine',
      label: 'Koraci',
      variants: [
        {
          variant: 'tri',
          block: stepLine({
            eyebrow: 'Kako počinje',
            heading: 'Od upitnika do prvog meseca',
            items: [
              { title: 'Upitnik', text: 'Tri minuta. Uz bruto bilans dobijate tačnu ponudu.' },
              { title: 'Pisana ponuda', text: 'Paket, cena i šta je uključeno, u 24 sata.' },
              { title: 'Preuzimanje', text: 'Starog knjigovođu kontaktiramo mi.' },
            ],
          }),
        },
      ],
    },
    {
      blockType: 'processLine',
      label: 'Tok posla po nedeljama',
      variants: [
        {
          variant: 'četiri koraka',
          block: processLine({
            eyebrow: 'Nedelju po nedelju',
            heading: 'Kako prelazak teče',
            intro: 'Linija se crta kroz onoliko tačaka koliko koraka ima.',
            steps: [
              {
                when: 'Nedelja 1',
                title: 'Pregled knjiga',
                youGive: 'Bruto bilans i poslednje prijave.',
                weDo: 'Čitamo dokumentaciju i pišemo nalaz. Pregled je besplatan.',
              },
              {
                when: 'Nedelja 2',
                title: 'Ponuda',
                weDo: 'Jedna cena, sa spiskom šta ulazi i šta ne ulazi.',
              },
              {
                when: 'Nedelja 3',
                title: 'Preuzimanje',
                weDo: 'Pišemo prethodnom knjigovođi i preuzimamo papire.',
              },
              {
                when: 'Prvi mesec',
                title: 'Prva prijava',
                youGive: 'Dokumenta za tekući mesec.',
                weDo: 'Predajemo prijavu iz naših knjiga i javljamo Vam šta je predato.',
              },
            ],
            cost: 'Pregled je besplatan, preuzimanje ulazi u mesečnu naknadu.',
          }),
        },
      ],
    },
    {
      blockType: 'moduleSection',
      label: 'Modul',
      variants: (['right', 'left'] as const).map((side) => ({
        variant: side === 'right' ? 'ekran desno' : 'ekran levo',
        block: moduleSection({
          label: 'Fakture',
          heading: 'Faktura stigne. Vi je odobrite jednim dodirom.',
          lead: 'Ulazne fakture sa SEF-a čekaju Vas u aplikaciji, a ne u imejlu.',
          bullets: [
            'Sve fakture na jednom mestu',
            'Odobrenje sa telefona',
            'Podsetnik pre dospeća',
          ],
          asset: 'EKRAN-L05',
          side,
        }),
      })),
    },
    {
      blockType: 'priceList',
      label: 'Cenovnik',
      variants: [
        {
          variant: 'Liro Business Apps',
          block: priceList({
            eyebrow: 'Cene',
            heading: 'Liro Business Apps',
            intro:
              'Jedini javni cenovnik na celoj platformi. Konfirsov posao se ceni po klijentu, posle upitnika.',
            plans: [
              {
                key: 'regular',
                name: 'Regular',
                per: 'RSD mesečno',
                features: ['Fakture i plaćanja', 'Dokumenti i e-potpis', 'Knjigovođa besplatno'],
                cta: { label: 'Pošaljite upit', href: '#' },
              },
              {
                key: 'pro',
                name: 'Pro',
                per: 'RSD mesečno',
                features: ['Sve iz paketa Regular', 'Zarade i kasa', 'Izveštaji iz Insights-a'],
                cta: { label: 'Pošaljite upit', href: '#' },
                highlight: true,
              },
            ],
            extras: {
              heading: 'Dodaci po paketima',
              items: [
                {
                  key: 'user',
                  label: 'Dodatni korisnik',
                  availability: [
                    { plan: 'regular', state: 'available' },
                    { plan: 'pro', state: 'available' },
                  ],
                },
                {
                  key: 'payroll',
                  label: 'Zarade',
                  availability: [
                    { plan: 'regular', state: 'available' },
                    { plan: 'pro', state: 'included' },
                  ],
                },
                {
                  key: 'pos',
                  label: 'Prodaja i kasa',
                  availability: [
                    { plan: 'regular', state: 'no' },
                    { plan: 'pro', state: 'included' },
                  ],
                },
              ],
              note: 'Dodatke uključujete i isključujete kad hoćete.',
            },
          }),
        },
      ],
    },
    {
      blockType: 'reportExample',
      label: 'Primer izveštaja',
      variants: [
        {
          variant: 'dve kartice',
          block: reportExample({
            eyebrow: 'Primer',
            heading: 'Izveštaj, pa dva mesta gde se čita',
            asset: 'EKRAN-I02',
            cards: [
              {
                key: 'liro',
                asset: 'EKRAN-I03',
                title: 'U Liro Business Apps',
                text: 'Uz ostale brojeve firme.',
                forWhom: 'Za vlasnika.',
                ctaLabel: 'Otvorite demo',
              },
              {
                key: 'metabase',
                title: 'U Metabejsu',
                text: 'Kada hoćete da kopate dublje.',
                forWhom: 'Za računovođu.',
                ctaLabel: 'Otvorite demo',
              },
            ],
          }),
        },
      ],
      missing:
        'Dugmad se ne prikazuju jer adrese demoa još nisu upisane. To je ispravno stanje: dugme koje ne vodi nikuda je gore od odsutnog dugmeta.',
    },
    {
      blockType: 'compareTwo',
      label: 'Dve kolone',
      variants: [
        {
          variant: 'isti brojevi',
          block: compareTwo({
            eyebrow: 'Razlika',
            heading: 'Isti brojevi, napisani za vlasnika.',
            left: {
              title: 'Bilans uspeha, kako stiže',
              rows: [
                { key: 'r1', label: 'AOP 1001 Poslovni prihodi', value: '50.620.200' },
                { key: 'r2', label: 'AOP 1018 Troškovi materijala', value: '21.104.880' },
                { key: 'r3', label: 'AOP 1064 Neto dobitak', value: '4.252.090' },
              ],
            },
            right: {
              title: 'Isti bilans, napisan',
              lines: [
                { key: 'l1', text: 'Zaradili ste 4,25 miliona, više nego prošle godine.' },
                { key: 'l2', text: 'Materijal je najveći trošak, 42 dinara od svakih 100.' },
                { key: 'l3', text: 'Kupci Vam plaćaju za 38 dana, a Vi dobavljačima za 21.' },
              ],
            },
          }),
        },
      ],
    },
    {
      blockType: 'peopleSection',
      label: 'Ljudi',
      variants: [
        {
          variant: 'fotografija i imena',
          block: peopleSection({
            eyebrow: 'Ko vodi Vaše knjige',
            heading: 'Ovlašćeni računovođe, sa imenom i licencom.',
            intro:
              'Fotografija je ukras i nikada se ne predstavlja kao tim Konfirsa. Imena i licence su sadržaj.',
            asset: 'FOTO-01',
            people: [
              {
                key: 'p1',
                name: '[IME PREZIME]',
                role: 'Glavni računovođa · ovlašćeni računovođa',
              },
              { key: 'p2', name: '[IME PREZIME]', role: 'Knjigovođa' },
            ],
          }),
        },
      ],
    },
    {
      blockType: 'assetSection',
      label: 'Slika i tekst',
      variants: (['right', 'left'] as const).map((side) => ({
        variant: side === 'right' ? 'slika desno' : 'slika levo',
        block: assetSection({
          ...LOREM_FREE,
          asset: 'EKRAN-W03',
          bullets: ['Prva stavka', 'Druga stavka'],
          cta: { label: 'Akcija', href: '#' },
          side,
        }),
      })),
    },
    {
      blockType: 'ctaPanel',
      label: 'Završni panel',
      variants: [
        {
          variant: 'jedna akcija',
          block: ctaPanel({
            heading: 'Jedna akcija, bez izmišljene hitnosti',
            lead: 'Pod njom piše šta se dešava posle klika i kada odgovaramo.',
            cta: { label: 'Popunite upitnik', href: '#' },
          }),
        },
      ],
    },
    {
      blockType: 'richText',
      label: 'Tekst',
      variants: (['default', 'narrow', 'callout'] as const).map((variant) => ({
        variant,
        block: prose({
          variant,
          heading: 'Tekstualna sekcija',
          paragraphs: [
            'Mera reda je ograničena na oko 70 znakova, zato što duži red otežava čitanje. Ovo je prvi pasus.',
            'Drugi pasus postoji da se vidi razmak između pasusa i da se proveri da li se nabrajanje i naglašavanje ponašaju isto u sve tri varijante.',
          ],
        }),
      })),
    },
    {
      blockType: 'faq',
      label: 'Pitanja',
      variants: (['accordion', 'plain'] as const).map((variant) => ({
        variant,
        block: faq({
          variant,
          heading: 'Česta pitanja',
          items: [
            {
              question: 'Prvo pitanje, napisano kako ga posetilac postavlja?',
              answer: 'Odgovor od dve rečenice. Prva kaže šta je odgovor, druga zašto.',
            },
            { question: 'Drugo pitanje?', answer: 'Kratak odgovor.' },
            {
              question: 'Treće pitanje, koje je duže i ima zavisnu rečenicu da se vidi prelom?',
              answer:
                'Odgovor koji je duži od prethodnih, da se vidi kako se tekst ponaša kada zauzme više redova i kada se u njemu nađe nabrajanje.',
            },
          ],
        }),
      })),
    },
    {
      blockType: 'proof',
      label: 'Dokaz',
      variants: (['single', 'grid', 'quoteWithLogo'] as const).map((variant) => ({
        variant,
        block: proof({ variant, heading: 'Šta kažu klijenti', testimonials: ids.testimonials }),
      })),
      missing: ids.testimonials.length
        ? undefined
        : 'Nema preporuka u bazi. Na pravom sajtu se preporuka ne prikazuje bez upisane saglasnosti, pa je prazna sekcija ispravno stanje.',
    },
    {
      blockType: 'calculator',
      label: 'Kalkulator',
      variants: ids.calculator
        ? (['embedded', 'linked'] as const).map((variant) => ({
            variant,
            block: calculator({
              variant,
              heading: 'Kalkulator na strani',
              intro: 'Radi bez prijave. Ispod rezultata piše na čemu se zasniva.',
              calculator: ids.calculator as string | number,
            }),
          }))
        : [],
      missing: ids.calculator ? undefined : 'Nema kalkulatora u bazi. Pokrenite `pnpm seed`.',
    },
    {
      blockType: 'documentList',
      label: 'Dokumenti',
      variants: (['list', 'cards'] as const).map((variant) => ({
        variant,
        block: documentList({
          variant,
          heading: 'Dokumenti',
          intro: 'Svaki dokument ima opis i godinu za koju važi.',
          documents: ids.documents,
        }),
      })),
      missing: ids.documents.length ? undefined : 'Nema dokumenata u bazi. Pokrenite `pnpm seed`.',
    },
    {
      blockType: 'form',
      label: 'Obrazac',
      variants: (['inline', 'boxed'] as const).map((variant) => ({
        variant,
        block: form({
          variant,
          heading: 'Obrazac',
          intro: 'Polja su ona koja su nam zaista potrebna, i ni jedno više.',
          formKind: 'contact',
          whatHappensNext:
            'Iznad dugmeta piše šta se dešava posle: ko čita, šta radimo i kada odgovaramo.',
        }),
      })),
    },
    {
      blockType: 'postList',
      label: 'Tekstovi',
      variants: (['latest', 'featured', 'series'] as const).map((variant) => ({
        variant,
        block: postList({
          variant,
          heading: 'Iz bloga',
          intro: 'Sa datumom, autorom i godinom za koju važi.',
          count: 3,
        }),
      })),
    },
    {
      blockType: 'glossaryList',
      label: 'Rečnik',
      variants: (['alphabet', 'compact'] as const).map((variant) => ({
        variant,
        block: glossaryList({
          variant,
          heading: 'Rečnik',
          intro: 'Svaki pojam u jednoj rečenici.',
          limit: 8,
        }),
      })),
    },
    {
      blockType: 'comparisonTable',
      label: 'Poređenje',
      variants: (['twoColumn', 'multiColumn'] as const).map((variant) => ({
        variant,
        block: comparison({
          variant,
          heading: 'Poređenje',
          intro: 'Boja nikada nije jedini signal: uz nju stoji i reč.',
          columns:
            variant === 'twoColumn'
              ? [{ label: 'Oni' }, { label: 'Mi', highlighted: true }]
              : [{ label: 'Prvi' }, { label: 'Drugi' }, { label: 'Mi', highlighted: true }],
          rows: [
            {
              label: 'Prvi red',
              cells:
                variant === 'twoColumn'
                  ? [
                      { value: 'nema', tone: 'bad' },
                      { value: 'ima', tone: 'good' },
                    ]
                  : [
                      { value: 'nema', tone: 'bad' },
                      { value: 'delimično' },
                      { value: 'ima', tone: 'good' },
                    ],
            },
            {
              label: 'Drugi red',
              cells:
                variant === 'twoColumn'
                  ? [{ value: 'po dogovoru' }, { value: '9.900 RSD' }]
                  : [
                      { value: 'po dogovoru' },
                      { value: '14.900 RSD' },
                      { value: '9.900 RSD', tone: 'good' },
                    ],
            },
          ],
          note: 'Provereno na dan koji piše ovde, prema javno dostupnom cenovniku.',
        }),
      })),
    },
    {
      blockType: 'statsRow',
      label: 'Brojevi',
      variants: (['three', 'four', 'inline'] as const).map((variant) => ({
        variant,
        block: stats({
          variant,
          heading: 'Brojevi',
          items:
            variant === 'four'
              ? [
                  { value: '7', label: 'dana do odgovora' },
                  { value: '24', label: 'sata za pitanje', note: 'radnim danom' },
                  { value: '1.234', label: 'preuzimanja' },
                  { value: '12', label: 'godina rada' },
                ]
              : [
                  { value: '7', label: 'dana do odgovora' },
                  { value: '24', label: 'sata za pitanje', note: 'radnim danom' },
                  { value: '1.234', label: 'preuzimanja' },
                ],
        }),
      })),
    },
    {
      blockType: 'logoStrip',
      label: 'Logotipi',
      variants: [],
      missing:
        'Logo strip nema uzorak: logotip je tuđi znak i ne prikazuje se bez dozvole, pa ne postoji ni ovde. Dodajte prave logotipe u medije i blok u bazi.',
    },
    {
      blockType: 'caseStudyList',
      label: 'Studije slučaja',
      variants: (['cards', 'list'] as const).map((variant) => ({
        variant,
        block: caseStudyList({
          variant,
          heading: 'Studije slučaja',
          caseStudies: ids.caseStudies,
          limit: 3,
        }),
      })),
      missing: ids.caseStudies.length ? undefined : 'Nema studija u bazi. Pokrenite `pnpm seed`.',
    },
    {
      blockType: 'kbList',
      label: 'Baza znanja',
      variants: (['latest', 'topic'] as const).map((variant) => ({
        variant,
        block: kbList({
          variant,
          heading: 'Baza znanja',
          intro: 'Sažetak je otvoren, tekst je za pretplatnike.',
          topic: variant === 'topic' ? 'PDV' : undefined,
          limit: 4,
        }),
      })),
    },
    {
      blockType: 'trainingList',
      label: 'Obuke',
      variants: [
        {
          variant: 'default',
          block: trainingList({
            heading: 'Obuke',
            intro: 'Kartice iz kataloga, bez filtera.',
            count: 3,
            moreLabel: 'Pogledajte sve obuke',
          }),
        },
      ],
    },
  ];

  return groups;
}
