import { ctaPanel, faq, form, heroBand, prose, valueCards } from '../blocks';
import type { PageBuilder } from './types';

/**
 * akademija.konfirs.com: later.
 *
 * The redesign says to build nothing here beyond the host route, so this is
 * one page: what the academy will be, and a way to say you want to know
 * when it starts. No course list, no price, no date. The four pages the
 * first build seeded promised a curriculum that does not exist, and a page
 * that describes lessons nobody has written is a promise, not a draft.
 */

export const akademijaPages: PageBuilder = () => [
  {
    site: 'akademija',
    slug: 'pocetna',
    title: 'Konfirs Akademija',
    seo: {
      title: 'Konfirs Akademija, uskoro',
      description:
        'Kursevi o čitanju bilansa za vlasnike i o poreskom postupku za knjigovođe. Još ih pišemo. Ostavite e-adresu i javljamo kada počnu.',
    },
    blocks: [
      heroBand({
        label: 'Konfirs Akademija',
        heading: 'Još je pišemo.',
        lead: 'Akademija će imati dva smera: čitanje sopstvenih knjiga za vlasnike i poreski postupak iz prakse za knjigovođe. Dok prvi kurs ne bude gotov, ovde nema ni spiska lekcija ni cene, zato što ih još nema.',
        primaryCta: { label: 'Javite mi kada počne', href: '#prijava' },
        reassurance: 'Pišemo Vam jednom, kada prvi kurs bude spreman. Ništa drugo.',
      }),
      valueCards({
        eyebrow: 'Dva smera',
        heading: 'Šta će u njoj biti.',
        columns: '2',
        items: [
          {
            title: 'Za vlasnike',
            text: 'Pet brojeva, čitanje bilansa i pitanja koja vredi postaviti svom knjigovođi.',
          },
          {
            title: 'Za knjigovođe',
            text: 'Poreski postupak, rokovi i kontrola, iz prakse, a ne iz teksta propisa.',
          },
        ],
        note: 'Redosled, obim i cena nisu određeni. Kada budu, pisaće ovde.',
      }),
      prose({
        heading: 'Zašto ovde još nema kursa',
        paragraphs: [
          'Kurs se piše jednom i onda ga ljudi gledaju godinama. Dok ne budemo sigurni da je tačan i da vredi vremena koje tražite od sebe, nećemo ga objaviti.',
        ],
        variant: 'callout',
      }),
      form({
        heading: 'Javite mi kada počne',
        intro:
          'Ostavite e-adresu i, ako želite, napišite koji smer Vas zanima. Pišemo Vam jednom, kada bude šta.',
        formKind: 'academy-interest',
        anchor: 'prijava',
        whatHappensNext:
          'Čuvamo samo ono što ovde napišete. Odjavljujete se jednim klikom iz te poruke.',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Kada počinje prvi kurs?',
            answer:
              'Nemamo datum. Kada ga budemo imali, pisaće ovde i javićemo svima koji su ostavili e-adresu.',
          },
          {
            question: 'Koliko će koštati?',
            answer:
              'Nije određeno. Cena će stajati na ovoj strani pre nego što se bilo šta bude moglo kupiti.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Do tada, znanje je na konfirs.com.',
        lead: 'Blog, kalkulatori, baza znanja i dokumenti za preuzimanje, bez naplate.',
        cta: { label: 'Otvorite Znanje', href: 'https://konfirs.com/znanje' },
      }),
    ],
  },
];
