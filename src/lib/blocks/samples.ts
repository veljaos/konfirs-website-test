import type { Payload } from 'payload';
import {
  calculator,
  caseStudyList,
  comparison,
  cta,
  documentList,
  faq,
  features,
  form,
  glossaryList,
  hero,
  kbList,
  postList,
  pricing,
  proof,
  prose,
  stats,
  steps,
  team,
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
  authors: (string | number)[];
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

  const [calculators, documents, testimonials, authors, caseStudies] = await Promise.all([
    pick('calculators', 1),
    pick('documents'),
    pick('testimonials'),
    pick('authors'),
    pick('caseStudies'),
  ]);

  return {
    calculator: calculators[0],
    documents,
    testimonials,
    authors,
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
      blockType: 'hero',
      label: 'Hero',
      variants: (['text', 'image', 'calculator'] as const).map((variant) => ({
        variant,
        block: hero({
          variant,
          eyebrow: 'Prvi ekran',
          heading: 'Jedna rečenica koja odgovara zašto je posetilac došao',
          lead: 'Ispod naslova stoji jedna misao više, i tačno jedna glavna akcija. Druga akcija je dopuštena, ali nije ravnopravna.',
          primaryCta: { label: 'Glavna akcija', href: '#' },
          secondaryCta: { label: 'Druga akcija', href: '#' },
          proofLine: 'Jedan red dokaza, sa imenom ili brojem u sebi.',
          calculator: variant === 'calculator' ? ids.calculator : undefined,
        }),
      })),
      missing: ids.calculator
        ? undefined
        : 'Nema kalkulatora u bazi, pa varijanta sa kalkulatorom nema šta da prikaže.',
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
      blockType: 'features',
      label: 'Šta radi',
      variants: (['grid', 'list', 'twoColumn'] as const).map((variant) => ({
        variant,
        block: features({
          variant,
          ...LOREM_FREE,
          items: [
            {
              title: 'Prva stvar',
              text: 'Jedna rečenica o tome šta je i zašto je važna.',
              icon: 'check',
            },
            {
              title: 'Druga stvar',
              text: 'Opis koji je namerno druge dužine, da se vidi poravnanje.',
              icon: 'calendar',
            },
            { title: 'Treća stvar', text: 'Kratko.', icon: 'shield' },
            {
              title: 'Četvrta stvar',
              text: 'Tekst koji je duži od ostalih, da se vidi kako se kartica ponaša kada jedan opis preraste druge i kada se red prelomi na više linija.',
              icon: 'chart',
            },
          ],
        }),
      })),
    },
    {
      blockType: 'steps',
      label: 'Koraci',
      variants: (['timeline', 'numbered', 'horizontal'] as const).map((variant) => ({
        variant,
        block: steps({
          variant,
          ...LOREM_FREE,
          items: [
            { title: 'Prvi korak', text: 'Šta posetilac radi prvo.', duration: '10 minuta' },
            {
              title: 'Drugi korak',
              text: 'Šta radimo mi, i koliko to traje.',
              duration: 'dva radna dana',
            },
            { title: 'Treći korak', text: 'Šta posetilac dobija na kraju.' },
          ],
          cta: { label: 'Akcija pod koracima', href: '#' },
        }),
      })),
    },
    {
      blockType: 'pricing',
      label: 'Cene',
      variants: (['columns', 'comparison'] as const).map((variant) => ({
        variant,
        block: pricing({
          variant,
          heading: 'Cena je jedan klik od svake strane o usluzi',
          intro:
            'Cena ili opseg cene stoji napisan. „Kontaktirajte nas za cenu“ se ovde ne pojavljuje.',
          note: 'Ono što cena ne pokriva piše ovde, ne u fusnoti sitnim slovima.',
          plans: [
            {
              name: 'Osnovni',
              price: '9.900 RSD',
              period: 'mesečno',
              description: 'Za firmu bez zaposlenih.',
              includes: ['Prva stavka', 'Druga stavka', 'Treća stavka'],
              excludes: ['Ono što nije uključeno'],
              cta: { label: 'Izaberite', href: '#' },
            },
            {
              name: 'Srednji',
              price: '19.900 RSD',
              period: 'mesečno',
              description: 'Za firmu sa nekoliko zaposlenih.',
              includes: ['Sve iz osnovnog', 'Obračun zarada', 'PDV prijave'],
              cta: { label: 'Izaberite', href: '#' },
              mostChosen: true,
              highlighted: true,
            },
            {
              name: 'Po dogovoru',
              price: 'Po dogovoru',
              description: 'Kada obim ne ulazi u pakete, cena se računa po obimu.',
              includes: ['Procena obima pre ponude'],
              cta: { label: 'Pišite nam', href: '#' },
            },
          ],
          faq: [
            {
              question: 'Pitanje uz cenovnik',
              answer: 'Odgovor koji stoji ispod tabele, bez sitnih slova.',
            },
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
      blockType: 'cta',
      label: 'Akcija',
      variants: (['band', 'boxed', 'inline'] as const).map((variant) => ({
        variant,
        block: cta({
          variant,
          heading: 'Jedna akcija, bez izmišljene hitnosti',
          text: 'Pod njom piše šta se dešava posle klika i kada odgovaramo.',
          primaryCta: { label: 'Glavna akcija', href: '#' },
          secondaryCta: { label: 'Druga akcija', href: '#' },
        }),
      })),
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
      blockType: 'team',
      label: 'Ljudi',
      variants: (['cards', 'list'] as const).map((variant) => ({
        variant,
        block: team({ variant, heading: 'Ko stoji za odgovorima', people: ids.authors }),
      })),
      missing: ids.authors.length ? undefined : 'Nema autora u bazi. Pokrenite `pnpm seed`.',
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
  ];

  return groups;
}
