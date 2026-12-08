import { placeholder } from '../helpers';
import {
  assetSection,
  caseStudyList,
  ctaPanel,
  faq,
  form,
  heroBand,
  peopleSection,
  postList,
  prose,
  stats,
  stepLine,
  valueCards,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * intelligence.konfirs.com: one business question, answered with data, in
 * seven days. The whole host exists to cause one action, so every page's
 * primary action is the same one.
 *
 * There is no board for this host, so it is built on the Insights pattern:
 * the thing itself first, in the dark theme, then the method, then the
 * proof. BROJ-N01 opens the home page and DOK-N01 carries "Jedno pitanje,
 * 7 dana", because the two drawings are what the service actually hands
 * over: a decision and a written answer.
 *
 * No price here, and no price list. Konfirs prices each question after it
 * has seen what the data can carry.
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
      heroBand({
        label: 'Konfirs Intelligence',
        heading: 'Jedno pitanje. Odgovor sa brojevima, za sedam dana.',
        lead: 'Ne prodajemo mišljenje. Uzimamo Vaše podatke, računamo, i pišemo odgovor koji sadrži i ono što bi ga oborilo.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Kako radimo', href: '/kako-radimo' },
        reassurance: DELIVERY,
        asset: 'BROJ-N01',
      }),
      valueCards({
        eyebrow: 'Pitanja',
        heading: 'Na šta ovo liči u praksi.',
        columns: '4',
        items: [
          {
            title: 'Da li se isplati drugi lokal',
            text: 'Sa doprinosom pokriću prvog lokala i projekcijom drugog.',
          },
          {
            title: 'Koja usluga nosi profit',
            text: 'Razdvajanje prihoda i troškova po usluzi, ne po osećaju.',
          },
          {
            title: 'Koliko sme da se podigne cena',
            text: 'Sa elastičnošću koju pokazuju Vaši podaci, ne tuđi.',
          },
          {
            title: 'Da li se isplati zaposliti nekoga',
            text: 'Puna cena zaposlenog prema prihodu koji donosi.',
          },
        ],
      }),
      assetSection({
        eyebrow: 'Šta dobijate',
        heading: 'Jedno pitanje, sedam dana, pisani odgovor.',
        intro:
          'Odgovor počinje zaključkom, pa tek onda objašnjava kako se do njega došlo. Metod je ispisan, podaci su navedeni, a ograničenja stoje u istom dokumentu, a ne u fusnoti.',
        bullets: [
          'Zaključak na vrhu, u jednoj rečenici',
          'Metod koji možete da ponovite',
          'Ono što bi odgovor oborilo',
        ],
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        asset: 'DOK-N01',
        side: 'right',
      }),
      stepLine({
        eyebrow: 'Kako to ide',
        heading: 'Četiri koraka, svi pisani.',
        items: [
          {
            title: 'Pitanje i podaci',
            text: 'Postavljate pitanje pisano i prilažete ono što imate. Jedan dan.',
          },
          {
            title: 'Potvrda obima',
            text: 'Kažemo šta možemo da odgovorimo sa tim podacima, i šta nam još treba. Jedan dan.',
          },
          {
            title: 'Analiza',
            text: 'Računamo, proveravamo i tražimo ono što bi odgovor oborilo. Pet dana.',
          },
          {
            title: 'Odgovor',
            text: 'Pisani odgovor sa podacima, metodom, rezultatom i ograničenjima.',
          },
        ],
      }),
      /*
       * Two numbers, not three. The third was "odgovorenih pitanja" with a
       * placeholder in it, and a counter with no count is not a counter: it
       * goes on the page when there is a real number to put in it.
       */
      stats({
        heading: 'Šta odgovor sadrži',
        items: [
          { value: '7', label: 'dana do odgovora', note: 'od potvrde obima' },
          { value: '1', label: 'pitanje', note: 'celo, ne deo' },
        ],
      }),
      caseStudyList({
        heading: 'Studije slučaja',
        intro: 'Šta je bilo pitanje, šta smo merili i kakva je odluka bila.',
        limit: 3,
      }),
      ctaPanel({
        heading: 'Postavite pitanje. Za sedam dana imate odgovor.',
        lead: DELIVERY,
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'kako-radimo',
    title: 'Kako radimo',
    blocks: [
      heroBand({
        label: 'Metod',
        heading: 'Kako nastaje odgovor.',
        lead: 'Metod je uvek ispisan. Ako ne možete da ponovite put od podataka do zaključka, odgovor nije završen.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      stepLine({
        eyebrow: 'Metod',
        heading: 'Od pitanja do zaključka.',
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
            text: 'Svaki korak računa je napisan, da može da se proveri. Zatim aktivno tražimo ono što bi odgovor oborilo.',
          },
          {
            title: 'Odgovor se piše',
            text: 'Rezultat, metod, ograničenja i šta bi ga promenilo, uključujući i protivdokaz koji smo našli.',
          },
        ],
      }),
      prose({
        heading: 'Šta ne radimo',
        paragraphs: [
          'Ne pišemo izveštaje koji zvuče dobro a ne menjaju ništa. Ne dajemo preporuku bez brojeva. Ne odgovaramo na deset pitanja istovremeno, zato što bi onda svaki odgovor bio polovičan.',
        ],
        variant: 'callout',
      }),
      peopleSection({
        eyebrow: 'Ko radi analizu',
        heading: 'Analizu potpisuje osoba, ne firma.',
        intro:
          'Uz svaki odgovor stoji ko ga je napisao. Ako nešto u njemu nije jasno, pišete toj osobi, a ne na opštu adresu.',
        people: [
          {
            key: 'analiticar',
            name: placeholder('IME PREZIME'),
            role: placeholder('potvrditi tačnu titulu'),
          },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'cena',
    title: 'Cena',
    seo: {
      description:
        'Cena po pitanju, napisana pre nego što posao počne. Ako podaci ne mogu da nose odgovor, ne naplaćujemo.',
    },
    blocks: [
      heroBand({
        label: 'Cena',
        heading: 'Cena se zna pre nego što počnemo.',
        lead: 'Cenu pišemo uz potvrdu obima, pošto vidimo pitanje i podatke. Ako podaci ne mogu da nose odgovor, to kažemo i ne naplaćujemo ništa.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      /*
       * No figure and no price list: Konfirs prices each question after it
       * has seen what the data can carry, and the only public price list on
       * the platform is Liro Business Apps.
       */
      stepLine({
        eyebrow: 'Kako se određuje cena',
        heading: 'Prvo obim, pa cena.',
        items: [
          {
            title: 'Pitanje i podaci',
            text: 'Šaljete pitanje i ono što imate. Ovaj korak se ne naplaćuje.',
          },
          {
            title: 'Potvrda obima i cena',
            text: 'Pišemo šta može da se odgovori i koliko to košta. Bez obaveze.',
          },
          {
            title: 'Posao počinje na Vašu potvrdu',
            text: 'Cena se posle ne menja, osim ako Vi ne proširite pitanje.',
          },
        ],
      }),
      valueCards({
        heading: 'Šta je uključeno u jedno pitanje',
        columns: '4',
        items: [
          { title: 'Precizirano pitanje', text: 'Dogovor šta se tačno pita, pisano.' },
          { title: 'Analiza na Vašim podacima', text: 'Ne na prosecima iz tuđe grane.' },
          { title: 'Pisani odgovor sa metodom', text: 'Zaključak, put do njega i ograničenja.' },
          { title: 'Jedno dodatno pojašnjenje', text: 'Posle odgovora, bez dodatne naplate.' },
        ],
        note: 'Nastavak analize na novo pitanje je novi posao, sa svojom cenom. Prezentacije i sastanke ne držimo.',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Zašto cena ne piše na sajtu?',
            answer:
              'Zato što zavisi od pitanja i od stanja podataka. Cena koju bismo stavili na sajt bila bi ili previsoka za jedne ili nerealna za druge.',
          },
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
      heroBand({
        label: 'Vaše pitanje',
        heading: 'Napišite pitanje i priložite podatke.',
        lead: 'Dokumenti se čuvaju odvojeno i otvaramo ih samo mi. Brišemo ih po Vašem zahtevu.',
        primaryCta: { label: 'Napišite pitanje', href: '#pitanje' },
        asset: 'DOK-N01',
      }),
      form({
        heading: 'Pitanje i podaci',
        intro:
          'Bruto bilans, izvodi ili tabela prodaje. Bez podataka odgovor je opšti, a opšti odgovor Vam ne treba.',
        formKind: 'one-question',
        anchor: 'pitanje',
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
      heroBand({
        label: 'Studije slučaja',
        heading: 'Pitanje, podaci, metod i odluka.',
        lead: 'Bez imena klijenta gde za njega nemamo pisanu saglasnost.',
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
      heroBand({
        label: 'Arhiva',
        heading: 'Pitanja koja se ponavljaju.',
        lead: 'Odgovori u skraćenom obliku, bez podataka klijenta i bez detalja po kojima bi se firma prepoznala.',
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
];
