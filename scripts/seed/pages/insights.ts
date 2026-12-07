import { placeholder } from '../helpers';
import {
  caseStudyList,
  cta,
  faq,
  features,
  form,
  glossaryList,
  hero,
  postList,
  pricing,
  proof,
  prose,
  steps,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * insights.konfirs.com: reports an owner can read. Brief 7.4. The glossary
 * lives on this host, because this is where jargon would otherwise appear.
 */

const PROMISE = 'Pošaljete bilans, dobijete izveštaj. Bez poziva, bez prezentacije i bez sastanka.';

export const insightsPages: PageBuilder = (refs) => [
  {
    site: 'insights',
    slug: 'pocetna',
    title: 'Izveštaji koje vlasnik razume',
    seo: {
      title: 'Konfirs Insights, izveštaji koje vlasnik razume',
      description:
        'Mesečni izveštaj o poslovanju napisan za vlasnika, a ne za knjigovođu. Pošaljete bilans i dobijete probni izveštaj.',
    },
    blocks: [
      hero({
        heading: 'Izveštaj o poslovanju, napisan za vlasnika',
        lead: 'Pet brojeva koji govore gde firma stoji, sa objašnjenjem svakog od njih. Bez žargona i bez tabela koje se ne čitaju.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
        secondaryCta: { label: 'Vidite primere', href: '/primeri-izvestaja' },
        proofLine: placeholder('jedna rečenica dokaza'),
      }),
      features({
        heading: 'Šta izveštaj pokazuje',
        items: [
          {
            title: 'Rezultat perioda',
            text: 'Prihod, trošak i rezultat, sa poređenjem sa prethodnim periodom.',
            icon: 'chart',
          },
          {
            title: 'Gotovina',
            text: 'Koliko ima, šta dospeva i da li će biti dovoljno.',
            icon: 'clock',
          },
          {
            title: 'Potraživanja',
            text: 'Ko duguje, koliko dugo, i šta bi trebalo prvo da se naplati.',
            icon: 'users',
          },
          {
            title: 'Obaveze',
            text: 'Šta dospeva ovog meseca, prema državi i prema dobavljačima.',
            icon: 'calendar',
          },
          {
            title: 'Objašnjenje uz svaki broj',
            text: 'Jedna rečenica šta broj znači i zašto se promenio.',
            icon: 'mail',
          },
        ],
      }),
      steps({
        heading: 'Kako do izveštaja',
        variant: 'numbered',
        items: [
          {
            title: 'Pošaljete bilans',
            text: 'Bruto bilans ili izvoz iz programa koji koristi Vaš knjigovođa.',
          },
          {
            title: 'Pripremimo izveštaj',
            text: 'Prvi izveštaj je probni i besplatan, da vidite oblik pre nego što se odlučite.',
            duration: placeholder('rok'),
          },
          {
            title: 'Mesečni ritam',
            text: 'Izveštaj dolazi svakog meseca, uvek u istom obliku, da se promene vide.',
          },
        ],
        cta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      prose({
        heading: 'Zašto ne držimo prezentacije',
        paragraphs: [
          PROMISE,
          'Izveštaj koji mora da se objasni na sastanku nije dobar izveštaj. Ako nešto u njemu nije jasno, to je naša greška i ispravljamo je u izveštaju, ne u razgovoru.',
        ],
        variant: 'callout',
      }),
      proof({
        heading: 'Iz prakse',
        testimonials: [refs.testimonials['insights']].filter(Boolean) as (string | number)[],
      }),
      cta({
        heading: 'Pošaljite bilans i vidite kako izgleda',
        text: 'Prvi izveštaj je besplatan i ne obavezuje ni na šta.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'primeri-izvestaja',
    title: 'Primeri izveštaja',
    blocks: [
      hero({
        heading: 'Kako izveštaj izgleda',
        lead: 'Primeri na izmišljenim podacima, da se vidi oblik. Vaš izveštaj ima isti raspored, sa Vašim brojevima.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      features({
        heading: 'Tri primera',
        items: [
          {
            title: 'Uslužna firma, bez zaliha',
            text: placeholder('opis primera i link na PDF primer'),
          },
          { title: 'Trgovina sa zalihama', text: placeholder('opis primera i link na PDF primer') },
          {
            title: 'Ugostiteljski objekat',
            text: placeholder('opis primera i link na PDF primer'),
          },
        ],
      }),
      caseStudyList({ heading: 'Iz prakse', limit: 3 }),
    ],
  },

  {
    site: 'insights',
    slug: 'kako-citati-bilans',
    title: 'Kako čitati bilans',
    seo: {
      description: 'Red po red kroz bilans, sa objašnjenjem svake stavke jezikom bez žargona.',
    },
    blocks: [
      hero({
        heading: 'Kako čitati bilans, red po red',
        lead: 'Prođite kroz primer bilansa i otvorite objašnjenje svake stavke. Bez žargona i bez pretpostavke da znate šta je konto.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
        secondaryCta: { label: 'Rečnik pojmova', href: '/recnik' },
      }),
      prose({
        heading: 'Interaktivni primer',
        paragraphs: [
          placeholder(
            'Ovde ide interaktivni bilans: klik ili dodir na stavku otvara objašnjenje. Komponenta se piše u Bloku B.',
          ),
        ],
        variant: 'callout',
      }),
      postList({
        heading: 'Serija: čitanje bilansa',
        variant: 'series',
        series: refs.series['insights/citanje-bilansa'],
        count: 8,
      }),
      glossaryList({
        heading: 'Pojmovi koji se javljaju',
        variant: 'compact',
        limit: 12,
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'recnik',
    title: 'Rečnik',
    seo: {
      description:
        'Rečnik knjigovodstvenih i poreskih pojmova, svaki objašnjen jednom rečenicom bez žargona.',
    },
    blocks: [
      hero({
        heading: 'Rečnik: svaki pojam u jednoj rečenici',
        lead: 'Ako objašnjenje zahteva drugi nepoznat pojam, objašnjenje nije dobro. Zato je svaka definicija napisana bez žargona.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      glossaryList({ heading: 'Pojmovi', variant: 'alphabet', limit: 0 }),
    ],
  },

  {
    site: 'insights',
    slug: 'cenovnik',
    title: 'Cenovnik',
    blocks: [
      hero({
        heading: 'Cena izveštaja',
        lead: 'Prvi izveštaj je besplatan. Dalje je mesečna cena, bez ugovorne obaveze.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      pricing({
        heading: 'Cena',
        plans: [
          {
            name: 'Probni izveštaj',
            price: '0 RSD',
            period: 'jednokratno',
            description: 'Jedan izveštaj na Vašim podacima, da vidite oblik.',
            includes: ['Rezultat perioda', 'Gotovina i potraživanja', 'Objašnjenje uz svaki broj'],
            cta: { label: 'Pošaljite bilans', href: '/probni-izvestaj' },
          },
          {
            name: 'Mesečni izveštaj',
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Izveštaj svakog meseca, u istom obliku, da se promene vide.',
            includes: [
              'Sve iz probnog izveštaja',
              'Poređenje sa prethodnim periodom',
              'Projekcija gotovine',
            ],
            excludes: ['Vođenje knjiga', 'Poreske prijave'],
            cta: { label: 'Počnite od probnog', href: '/probni-izvestaj' },
            mostChosen: true,
          },
        ],
        note: 'Izveštaj nije knjigovodstvena usluga. Knjige vodi Vaš knjigovođa, a mi čitamo ono što je u njima.',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Moram li da menjam knjigovođu?',
            answer: 'Ne. Izveštaj radimo iz onoga što Vaš knjigovođa već vodi.',
          },
          {
            question: 'Šta ako knjige nisu ažurne?',
            answer:
              'Reći ćemo Vam to u probnom izveštaju. Izveštaj iz neažurnih knjiga nije izveštaj, nego nagađanje.',
          },
        ],
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'probni-izvestaj',
    title: 'Probni izveštaj',
    blocks: [
      hero({
        heading: 'Pošaljite bilans, dobijate probni izveštaj',
        lead: 'Besplatno i bez obaveze. Dokumenti se čuvaju odvojeno i brišemo ih po Vašem zahtevu.',
        primaryCta: { label: 'Pošaljite bilans', href: '#prijava' },
      }),
      form({
        heading: 'Vaši podaci',
        intro:
          'Bruto bilans je dovoljan. Ako imate i izvod i spisak potraživanja, izveštaj je potpuniji.',
        formKind: 'trial-report',
        whatHappensNext: `Potvrđujemo prijem i pišemo Vam kada izveštaj bude gotov. ${PROMISE}`,
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'blog',
    title: 'Blog',
    blocks: [
      hero({
        heading: 'Blog',
        lead: 'O čitanju brojeva, i o razlici između dobrog bilansa i dobrog poslovanja.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      postList({ heading: 'Najnovije', count: 12 }),
    ],
  },
];
