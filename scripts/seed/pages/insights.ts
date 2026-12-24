import { placeholder } from '../helpers';
import {
  caseStudyList,
  compareTwo,
  ctaPanel,
  faq,
  form,
  heroBand,
  prose,
  quietBanner,
  reportExample,
  stepLine,
  valueCards,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * insights.konfirs.com, on board 9: the report first, then the two places it
 * can be read, then why it reads the way it does.
 *
 * The home page opens with the example rather than with a promise, because
 * the whole argument of this host is that the report is legible. A visitor
 * who sees it needs no further persuading, and one who does not like it is
 * not the buyer.
 *
 * The two "Otvorite primer" buttons take their addresses from the document.
 * Those fields are empty until the demos exist, and an empty field renders
 * no button at all.
 */

const PROMISE = 'Pošaljete bilans, dobijete izveštaj, pisano, u roku od 48 časova.';

export const insightsPages: PageBuilder = () => [
  {
    site: 'insights',
    slug: 'pocetna',
    title: 'Izveštaj kakav dobija vlasnik firme',
    seo: {
      title: 'Konfirs Insights, izveštaji koje vlasnik razume',
      description:
        'Pet brojeva, objašnjenje i jedna preporuka za mesec. Isti izveštaj gledate u Liro Business Apps ili u Metabaseu.',
    },
    blocks: [
      reportExample({
        eyebrow: 'Konfirs Insights',
        heading: 'Pogledajte izveštaj kakav dobija vlasnik firme.',
        intro:
          'Pet brojeva, objašnjenje i jedna preporuka za mesec. Isti izveštaj gledate u Liro Business Apps ili u Metabaseu, kako Vama više odgovara. Primer radi bez prijave.',
        asset: 'BROJ-I01',
        cards: [
          {
            key: 'liro',
            asset: 'EKRAN-I02',
            title: 'U Liro Business Apps',
            text: 'Izveštaj stiže u aplikaciju koju već koristite za fakture i plaćanja. Pet brojeva, objašnjenje i jedna preporuka, na telefonu i računaru.',
            forWhom: 'Za firme koje koriste Liro Business Apps ili žele sve na jednom mestu.',
            ctaLabel: 'Otvorite primer u Liro Business Apps',
          },
          {
            key: 'metabase',
            asset: 'EKRAN-I03',
            title: 'U Metabaseu',
            text: 'Interaktivni pregled sa filterima: birate period, kupca ili proizvod i sami istražujete brojeve. Metabase je alat otvorenog koda, bez licence za Vas.',
            forWhom: 'Za firme koje žele da finansijski ili prodajni tim sam istražuje.',
            ctaLabel: 'Otvorite primer u Metabaseu',
          },
        ],
      }),

      compareTwo({
        eyebrow: 'Razlika',
        heading: 'Isti brojevi, napisani za vlasnika.',
        left: {
          title: 'Bilans uspeha, kako stiže',
          rows: [
            { key: 'aop1001', label: 'AOP 1001 Poslovni prihodi', value: '50.620.200' },
            { key: 'aop1018', label: 'AOP 1018 Troškovi materijala', value: '21.104.880' },
            { key: 'aop1024', label: 'AOP 1024 Troškovi zarada', value: '12.880.000' },
            { key: 'aop1031', label: 'AOP 1031 Ostali poslovni rashodi', value: '9.412.600' },
            { key: 'aop1064', label: 'AOP 1064 Neto dobitak', value: '4.252.090' },
          ],
        },
        right: {
          title: 'Isti bilans, u Konfirs Insights',
          lines: [
            { key: 'dobit', text: 'Zaradili ste 4,25 miliona, više nego prošle godine.' },
            { key: 'materijal', text: 'Materijal je najveći trošak, 42 dinara od svakih 100.' },
            { key: 'naplata', text: 'Kupci Vam plaćaju za 38 dana, a Vi dobavljačima za 21.' },
            { key: 'preporuka', text: 'Ovog meseca vredi da naplatite dva najveća duga.' },
          ],
        },
      }),

      stepLine({
        eyebrow: 'Kako do izveštaja',
        heading: 'Tri koraka, sve pisano.',
        items: [
          {
            title: 'Pošaljete bilans',
            text: 'Bruto bilans ili bilans stanja i uspeha. Klijenti Konfirsa ne šalju ništa, već ga imamo.',
          },
          {
            title: 'Za 48 časova izveštaj',
            text: 'Pet brojeva, svaki sa jednom rečenicom, i jedna stvar za ovaj mesec.',
          },
          {
            title: 'Svakog meseca, ako želite',
            text: 'Izveštaj stiže u nalog ili u Liro Business Apps, sa poređenjem sa prethodnim mesecom.',
          },
        ],
      }),

      valueCards({
        eyebrow: 'Rečnik',
        heading: 'Svaki pojam u jednoj rečenici.',
        columns: '3',
        cta: { label: 'Ceo rečnik', href: '/recnik' },
        items: [
          {
            title: 'Neto marža',
            text: 'Koliko Vam ostane od svakih 100 dinara prodaje.',
          },
          {
            title: 'Dani naplate',
            text: 'Koliko dana prosečno čekate da Vam kupac plati.',
          },
          {
            title: 'Tekuća likvidnost',
            text: 'Da li imate dovoljno da platite ono što dospeva ove godine.',
          },
        ],
      }),

      quietBanner({
        text: 'Izveštaji koji se naručuju pojedinačno imaju napisanu cenu.',
        cta: { label: 'Dodatne usluge i cene', href: 'https://konfirs.com/cenovnik' },
      }),

      ctaPanel({
        heading: 'Pošaljite bilans, za 48 časova znate gde ste.',
        lead: 'Prvi izveštaj je besplatan i ne obavezuje ni na šta.',
        cta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'primeri-izvestaja',
    // Out of sight until the examples themselves are here.
    hold: true,
    title: 'Primeri izveštaja',
    blocks: [
      heroBand({
        label: 'Primeri',
        heading: 'Kako izveštaj izgleda.',
        lead: 'Primeri na izmišljenim podacima, da se vidi oblik. Vaš izveštaj ima isti raspored, sa Vašim brojevima.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
      }),
      valueCards({
        heading: 'Tri primera',
        columns: '3',
        items: [
          {
            title: 'Uslužna firma, bez zaliha',
            text: 'Pet brojeva, naplata po kupcu i tok novca po mesecu. Bez zaliha, pa je težina na naplati i na troškovima rada.',
          },
          {
            title: 'Trgovina sa zalihama',
            text: 'Isti raspored, uz obrt zaliha i maržu po grupi artikala. Tu se najčešće vidi gde je novac zaključan.',
          },
          {
            title: 'Ugostiteljski objekat',
            text: 'Promet po danu i smeni, nabavna cena po jelu i udeo troška hrane u prometu.',
          },
        ],
      }),
      prose({
        paragraphs: [
          'Pun primer u PDF-u šaljemo na zahtev, na office@konfirs.com, dok ga ne postavimo ovde. Brojevi u njemu su izmišljeni, raspored je onaj koji dobijate.',
        ],
        variant: 'callout',
      }),
      prose({
        heading: 'PDF primeri',
        paragraphs: [
          placeholder(
            'Tri PDF primera izveštaja na izmišljenim podacima, koje Veljko potvrđuje pre objave, pa ovde idu kao linkovi za preuzimanje.',
          ),
        ],
        variant: 'callout',
      }),
      caseStudyList({ heading: 'Iz prakse', limit: 3 }),
    ],
  },

  {
    site: 'insights',
    slug: 'cenovnik',
    title: 'Cena',
    seo: {
      description:
        'Probni izveštaj je besplatan. Mesečnu cenu pišemo u ponudi, posle probnog izveštaja.',
    },
    blocks: [
      heroBand({
        label: 'Cena',
        heading: 'Prvi izveštaj je besplatan.',
        lead: 'Cenu mesečnog izveštaja pišemo u ponudi, pošto vidimo Vaše knjige. Klijentima Konfirsa izveštaj je deo usluge i ne naplaćuje se posebno.',
        primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
        reassurance: 'Bez ugovorne obaveze. Otkazujete kad hoćete.',
      }),
      /*
       * No price list here, and no figure. Konfirs prices each client after
       * it has seen the work; the only public price list on the platform is
       * Liro Business Apps. A page that quoted a number nobody confirmed
       * would be worse than one that says how the price is set.
       */
      stepLine({
        eyebrow: 'Kako se određuje cena',
        heading: 'Prvo izveštaj, pa ponuda.',
        items: [
          {
            title: 'Probni izveštaj, besplatno',
            text: 'Jedan izveštaj na Vašim podacima, da vidite oblik pre nego što odlučite.',
          },
          {
            title: 'Ponuda sa cenom',
            text: 'Uz izveštaj stiže i cena mesečnog praćenja, pisana i bez obaveze.',
          },
          {
            title: 'Mesečno, dok Vam treba',
            text: 'Bez ugovorne obaveze. Otkazujete pisano, bez objašnjenja.',
          },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Zašto cena ne piše na sajtu?',
            answer:
              'Zato što zavisi od toga u kakvom su stanju knjige i koliko toga treba srediti pre prvog izveštaja. Cena koju bismo stavili na sajt bila bi ili previsoka za jedne ili nerealna za druge.',
          },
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
      prose({
        paragraphs: [
          'Izveštaj nije knjigovodstvena usluga. Knjige vodi Vaš knjigovođa, a mi čitamo ono što je u njima.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'insights',
    slug: 'probni-izvestaj',
    title: 'Probni izveštaj',
    blocks: [
      heroBand({
        label: 'Probni izveštaj',
        heading: 'Pošaljite bilans, dobijate probni izveštaj.',
        lead: 'Besplatno i bez obaveze. Dokumenti se čuvaju odvojeno i brišemo ih po Vašem zahtevu.',
        primaryCta: { label: 'Pošaljite bilans', href: '#prijava' },
        reassurance: PROMISE,
      }),
      form({
        heading: 'Vaši podaci',
        intro:
          'Bruto bilans je dovoljan. Ako imate i izvod i spisak potraživanja, izveštaj je potpuniji.',
        formKind: 'trial-report',
        anchor: 'prijava',
        whatHappensNext: `Potvrđujemo prijem i pišemo Vam kada izveštaj bude gotov. ${PROMISE}`,
      }),
      prose({
        heading: 'Zašto ne držimo prezentacije',
        paragraphs: [
          'Izveštaj koji mora da se objasni na sastanku nije dobar izveštaj. Ako nešto u njemu nije jasno, to je naša greška i ispravljamo je u izveštaju, ne u razgovoru.',
        ],
        variant: 'callout',
      }),
    ],
  },
];
