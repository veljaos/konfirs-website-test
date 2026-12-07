import { placeholder } from '../helpers';
import {
  caseStudyList,
  cta,
  faq,
  features,
  form,
  hero,
  postList,
  pricing,
  proof,
  prose,
  stats,
  steps,
  team,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * intelligence.konfirs.com: one business question, answered with data, in
 * seven days. Brief 7.3. The whole host exists to cause one action, so every
 * page's primary action is the same.
 */

const DELIVERY =
  'Odgovor dobijate pisano, sa podacima, metodom i izvorima. Rok je sedam dana od potvrde.';

export const intelligencePages: PageBuilder = (refs) => [
  {
    site: 'intelligence',
    slug: 'pocetna',
    title: 'Jedno pitanje, odgovor sa brojevima',
    seo: {
      title: 'Konfirs Intelligence, odgovor na jedno poslovno pitanje',
      description:
        'Postavljate jedno poslovno pitanje i dobijate pisani odgovor sa podacima, metodom i izvorima, u sedam dana.',
    },
    blocks: [
      hero({
        heading: 'Jedno poslovno pitanje, odgovor sa brojevima, u sedam dana',
        lead: 'Ne prodajemo mišljenje. Uzimamo Vaše podatke, računamo, i pišemo odgovor koji sadrži i ono što bi ga oborilo.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Kako radimo', href: '/kako-radimo' },
        proofLine: placeholder('jedna rečenica dokaza, sa brojem'),
      }),
      features({
        heading: 'Pitanja na koja odgovaramo',
        items: [
          {
            title: 'Da li se isplati drugi lokal',
            text: 'Sa doprinosom pokriću prvog lokala i projekcijom drugog.',
            icon: 'chart',
          },
          {
            title: 'Koja usluga nosi profit',
            text: 'Razdvajanje prihoda i troškova po usluzi, ne po osećaju.',
            icon: 'chart',
          },
          {
            title: 'Koliko sme da se podigne cena',
            text: 'Sa elastičnošću koju pokazuju Vaši podaci, ne tuđi.',
            icon: 'chart',
          },
          {
            title: 'Da li se isplati zaposliti nekoga',
            text: 'Puna cena zaposlenog prema prihodu koji donosi.',
            icon: 'users',
          },
        ],
      }),
      steps({
        heading: 'Kako to ide',
        variant: 'numbered',
        items: [
          {
            title: 'Pitanje i podaci',
            text: 'Postavljate pitanje pisano i prilažete ono što imate.',
            duration: '1 dan',
          },
          {
            title: 'Potvrda obima',
            text: 'Kažemo šta možemo da odgovorimo sa tim podacima, i šta nam još treba.',
            duration: '1 dan',
          },
          {
            title: 'Analiza',
            text: 'Računamo, proveravamo i tražimo ono što bi odgovor oborilo.',
            duration: '5 dana',
          },
          {
            title: 'Odgovor',
            text: 'Pisani odgovor sa podacima, metodom, rezultatom i ograničenjima.',
          },
        ],
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      stats({
        heading: 'Šta odgovor sadrži',
        items: [
          { value: '7', label: 'dana do odgovora', note: 'od potvrde obima' },
          { value: '1', label: 'pitanje', note: 'celo, ne deo' },
          { value: placeholder('broj'), label: 'odgovorenih pitanja' },
        ],
      }),
      caseStudyList({
        heading: 'Studije slučaja',
        intro: 'Šta je bilo pitanje, šta smo merili i kakva je odluka bila.',
        limit: 3,
      }),
      proof({
        heading: 'Iz prakse',
        testimonials: [refs.testimonials['intelligence']].filter(Boolean) as (string | number)[],
      }),
      cta({
        heading: 'Postavite pitanje',
        text: DELIVERY,
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Cena', href: '/cena' },
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'kako-radimo',
    title: 'Kako radimo',
    blocks: [
      hero({
        heading: 'Kako nastaje odgovor',
        lead: 'Metod je uvek ispisan. Ako ne možete da ponovite put od podataka do zaključka, odgovor nije završen.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      steps({
        heading: 'Pet koraka',
        items: [
          {
            title: 'Pitanje se precizira',
            text: 'Nejasno pitanje daje nejasan odgovor. Prvo se dogovara šta se tačno pita.',
          },
          {
            title: 'Podaci se proveravaju',
            text: 'Gledamo da li podaci mogu da nose zaključak. Ako ne mogu, to kažemo pre posla.',
          },
          {
            title: 'Metod se bira i ispisuje',
            text: 'Svaki korak računa je napisan, da može da se proveri.',
          },
          {
            title: 'Traži se protivdokaz',
            text: 'Aktivno tražimo ono što bi odgovor oborilo, i to stavljamo u odgovor.',
          },
          { title: 'Odgovor se piše', text: 'Rezultat, metod, ograničenja i šta bi ga promenilo.' },
        ],
      }),
      prose({
        heading: 'Šta ne radimo',
        paragraphs: [
          'Ne pišemo izveštaje koji zvuče dobro a ne menjaju ništa. Ne dajemo preporuku bez brojeva. Ne odgovaramo na deset pitanja istovremeno, zato što bi onda svaki odgovor bio polovičan.',
        ],
        variant: 'callout',
      }),
      team({
        heading: 'Ko radi analizu',
        people: [refs.authors['veljko']].filter(Boolean) as (string | number)[],
        variant: 'list',
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'cena',
    title: 'Cena',
    blocks: [
      hero({
        heading: 'Jedna cena po pitanju',
        lead: 'Cena se zna pre nego što počnemo. Ako podaci ne mogu da nose odgovor, to kažemo i ne naplaćujemo.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      pricing({
        heading: 'Cena',
        plans: [
          {
            name: 'Jedno pitanje',
            price: placeholder('cena'),
            period: 'po pitanju',
            description:
              'Odgovor sa podacima, metodom i ograničenjima, u sedam dana od potvrde obima.',
            includes: [
              'Precizirano pitanje',
              'Analiza na Vašim podacima',
              'Pisani odgovor sa metodom',
              'Jedno dodatno pojašnjenje',
            ],
            excludes: ['Nastavak analize na novo pitanje', 'Prezentacije i sastanci'],
            cta: { label: 'Postavite pitanje', href: '/jedno-pitanje' },
          },
        ],
        note: 'Ako posle pregleda podataka ocenimo da pitanje ne može da se odgovori odgovorno, ne naplaćujemo ništa.',
        faq: [
          {
            question: 'Šta ako mi trebaju dva pitanja?',
            answer: 'Dva pitanja su dva posla, sa dve cene. Tako svako dobije ceo odgovor.',
          },
          { question: 'Kada se plaća?', answer: placeholder('rok i način plaćanja, potvrditi') },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'jedno-pitanje',
    title: 'Postavite jedno pitanje',
    blocks: [
      hero({
        heading: 'Vaše pitanje',
        lead: 'Napišite pitanje i priložite podatke koje imate. Dokumenti se čuvaju odvojeno i otvaramo ih samo mi.',
        primaryCta: { label: 'Napišite pitanje', href: '#pitanje' },
      }),
      form({
        heading: 'Pitanje i podaci',
        intro:
          'Bruto bilans, izvodi ili tabela prodaje. Bez podataka odgovor je opšti, a opšti odgovor Vam ne treba.',
        formKind: 'one-question',
        whatHappensNext: `Potvrđujemo prijem i kažemo šta nam još treba. ${DELIVERY}`,
      }),
      faq({
        heading: 'O podacima',
        items: [
          {
            question: 'Da li su moji podaci bezbedni?',
            answer:
              'Dokumenti se čuvaju izvan javnog dela sajta i dostupni su samo kroz prijavu. Ne delimo ih ni sa kim i brišemo ih po Vašem zahtevu.',
          },
          {
            question: 'Šta ako nemam uredne podatke?',
            answer:
              'Pošaljite šta imate. Ako ne može da nosi odgovor, reći ćemo Vam to pre nego što počnemo i pre nego što se bilo šta naplati.',
          },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'studije',
    title: 'Studije',
    blocks: [
      hero({
        heading: 'Studije slučaja',
        lead: 'Pitanje, podaci, metod i odluka. Bez imena klijenta gde za njega nemamo pisanu saglasnost.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      caseStudyList({ heading: 'Sve studije', variant: 'list', limit: 24 }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'arhiva-pitanja',
    title: 'Arhiva pitanja',
    blocks: [
      hero({
        heading: 'Arhiva pitanja',
        lead: 'Pitanja koja se ponavljaju, sa odgovorima u skraćenom obliku. Bez podataka klijenta i bez detalja po kojima bi se firma prepoznala.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      postList({
        heading: 'Pitanja i odgovori',
        variant: 'latest',
        category: refs.categories['intelligence/analitika'],
        count: 12,
      }),
      prose({
        paragraphs: [
          placeholder(
            'Arhiva se puni iz stvarnih pitanja, uz anonimizaciju. Dok ne bude unosa, ova strana ostaje kratka.',
          ),
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'blog',
    title: 'Blog',
    blocks: [
      hero({
        heading: 'Blog',
        lead: 'O tome kako se brojevi prevode u odluku, i gde analiza najčešće omane.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      postList({ heading: 'Najnovije', count: 12 }),
    ],
  },
];
