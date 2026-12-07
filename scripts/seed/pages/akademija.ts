import { placeholder } from '../helpers';
import { cta, faq, features, form, hero, postList, pricing, proof, prose, steps } from '../blocks';
import type { PageBuilder } from './types';

/**
 * akademija.konfirs.com: courses for owners and for accountants. Brief 7.5:
 * no learning system in v1, so every page leads to the interest form rather
 * than to a checkout that does not exist.
 */

export const akademijaPages: PageBuilder = (refs) => [
  {
    site: 'akademija',
    slug: 'pocetna',
    title: 'Konfirs Akademija',
    seo: {
      title: 'Konfirs Akademija, kursevi za vlasnike i knjigovođe',
      description:
        'Kursevi o čitanju bilansa za vlasnike i o poreskom postupku za knjigovođe. Prijava interesa, bez obaveze.',
    },
    blocks: [
      hero({
        heading: 'Kursevi za one koji odlučuju i za one koji knjiže',
        lead: 'Vlasniku dajemo dovoljno da pročita svoje knjige. Knjigovođi dajemo praksu koja se ne uči iz propisa.',
        primaryCta: { label: 'Prijavite interes', href: '/prijava' },
        secondaryCta: { label: 'Vidite kurseve', href: '/kursevi' },
      }),
      features({
        heading: 'Dva smera',
        variant: 'twoColumn',
        items: [
          {
            title: 'Za vlasnike',
            text: 'Pet brojeva, čitanje bilansa i pitanja koja vredi postaviti knjigovođi.',
            icon: 'users',
          },
          {
            title: 'Za knjigovođe',
            text: 'Poreski postupak, rokovi i kontrola, iz prakse. Sa sertifikatom.',
            icon: 'shield',
          },
        ],
      }),
      steps({
        heading: 'Kako to radi',
        variant: 'numbered',
        items: [
          {
            title: 'Prijava interesa',
            text: 'Kažete koji smer Vas zanima. Bez plaćanja i bez obaveze.',
          },
          { title: 'Termin', text: 'Pišemo Vam kada grupa počinje i koliko traje.' },
          { title: 'Rad', text: 'Materijali, zadaci i pitanja. Prva lekcija je otvorena za sve.' },
        ],
        cta: { label: 'Prijavite interes', href: '/prijava' },
      }),
      prose({
        heading: 'Šta Akademija nije',
        paragraphs: [
          'Nije platforma sa video lekcijama i napretkom u procentima. U prvoj verziji su materijali, zadaci i rad sa grupom. Ako Vam treba sertifikat, kažemo unapred koji kurs ga nosi, a koji ne.',
        ],
        variant: 'callout',
      }),
      proof({
        heading: 'Iz prakse',
        testimonials: [refs.testimonials['akademija']].filter(Boolean) as (string | number)[],
      }),
    ],
  },

  {
    site: 'akademija',
    slug: 'kursevi',
    title: 'Kursevi',
    blocks: [
      hero({
        heading: 'Kursevi',
        lead: 'Svaki kurs ima program, trajanje i cenu. Prva lekcija je otvorena, da vidite kako izgleda.',
        primaryCta: { label: 'Prijavite interes', href: '/prijava' },
      }),
      features({
        heading: 'Trenutni kursevi',
        items: [
          {
            title: 'Čitanje bilansa za vlasnike',
            text: 'Pet brojeva koje vlasnik treba da ume da pročita, i pitanja koja posle toga može da postavi.',
            icon: 'chart',
          },
          {
            title: 'Poreski postupak u praksi',
            text: 'Rokovi, prijave i postupak po kontroli. Za knjigovođe koji rade sa malim firmama. Sa sertifikatom.',
            icon: 'shield',
          },
        ],
      }),
      pricing({
        heading: 'Cene',
        plans: [
          {
            name: 'Čitanje bilansa za vlasnike',
            price: placeholder('cena'),
            period: 'po kursu',
            cta: { label: 'Prijavite interes', href: '/prijava' },
          },
          {
            name: 'Poreski postupak u praksi',
            price: placeholder('cena'),
            period: 'po kursu',
            includes: ['Sertifikat po završetku'],
            cta: { label: 'Prijavite interes', href: '/prijava' },
          },
        ],
        note: 'Termini grupa se objavljuju kada se skupi dovoljno prijava. Prijava interesa ne obavezuje na plaćanje.',
      }),
    ],
  },

  {
    site: 'akademija',
    slug: 'za-vlasnike',
    title: 'Za vlasnike',
    blocks: [
      hero({
        heading: 'Da razgovor sa knjigovođom ima smisla',
        lead: 'Niko ne traži od Vas da knjižite. Traži se da znate gde da pogledate i šta da pitate, da odluka ne zavisi od osećaja.',
        primaryCta: { label: 'Prijavite interes', href: '/prijava' },
      }),
      features({
        heading: 'Šta ćete umeti',
        variant: 'list',
        items: [
          {
            title: 'Da pročitate bilans uspeha',
            text: 'Od prihoda do rezultata, red po red, bez žargona.',
          },
          {
            title: 'Da vidite gde je novac',
            text: 'Razlika između profita i gotovine, i gde se ona krije.',
          },
          {
            title: 'Da postavite pravo pitanje',
            text: 'Pet pitanja koja knjigovođi govore da znate šta gledate.',
          },
        ],
      }),
      cta({
        heading: 'Prijavite interes',
        text: 'Pišemo Vam kada grupa počinje. Bez plaćanja i bez obaveze.',
        primaryCta: { label: 'Prijavite interes', href: '/prijava' },
        variant: 'boxed',
      }),
    ],
  },

  {
    site: 'akademija',
    slug: 'za-knjigovodje',
    title: 'Za knjigovođe',
    blocks: [
      hero({
        heading: 'Za knjigovođe: praksa i Liro sertifikacija',
        lead: 'Poreski postupak iz prakse, i sertifikacija za rad sa Liro aplikacijama za kancelarije u partnerskom programu.',
        primaryCta: { label: 'Prijavite interes', href: '/prijava' },
        secondaryCta: {
          label: 'Partnerski program',
          href: 'https://liro.konfirs.com/za-knjigovodje',
        },
      }),
      features({
        heading: 'Dva dela',
        items: [
          {
            title: 'Poreski postupak u praksi',
            text: 'Rokovi, prijave i kontrola, sa primerima iz stvarnih slučajeva.',
            icon: 'shield',
          },
          {
            title: 'Liro sertifikacija',
            text: 'Za kancelarije u partnerskom programu. Rad sa modulima i uvođenje klijenata.',
            icon: 'check',
          },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Da li sertifikat nešto znači pred Poreskom upravom?',
            answer:
              'Ne. Sertifikat je naš i govori da ste prošli naš program. To kažemo jasno, da ne bi bilo pogrešnog očekivanja.',
          },
          {
            question: 'Da li je sertifikacija obavezna za partnere?',
            answer: placeholder('potvrditi da li je obavezna'),
          },
        ],
      }),
    ],
  },

  {
    site: 'akademija',
    slug: 'prijava',
    title: 'Prijava interesa',
    blocks: [
      hero({
        heading: 'Prijava interesa',
        lead: 'Kažete koji smer Vas zanima i pišemo Vam kada grupa počinje. Bez plaćanja i bez obaveze.',
        primaryCta: { label: 'Prijavite se', href: '#prijava' },
      }),
      form({
        heading: 'Prijava',
        formKind: 'academy-interest',
        whatHappensNext:
          'Potvrđujemo prijem i pišemo Vam kada termin bude poznat. Odgovaramo pisano, radnim danom u roku od 24 sata.',
      }),
      postList({
        heading: 'Dok čekate',
        intro: 'Materijali koji se čitaju bez kursa.',
        variant: 'latest',
        category: refs.categories['akademija/ucenje'],
        count: 3,
      }),
    ],
  },
];
