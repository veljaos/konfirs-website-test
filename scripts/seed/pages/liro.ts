import { placeholder } from '../helpers';
import {
  assetSection,
  comparison,
  ctaPanel,
  faq,
  form,
  heroBand,
  moduleSection,
  postList,
  priceList,
  prose,
  stepLine,
  valueCards,
} from '../blocks';
import { siteOrigin } from '@/lib/site';
import type { PageBuilder } from './types';

/**
 * liro.konfirs.com: the product, on board 8.
 *
 * The home page is the board word for word: the hero, six modules, the
 * section that explains the accountant's half of it, the price list and the
 * closing panel. The name is "Liro Business Apps" everywhere it is written
 * out, never "Liro Apps" and never just "Liro" in a heading or in the nav.
 *
 * This is the only public price list on the platform, and every figure in
 * it is `[CENA]` until Veljko fills it in. A price list whose numbers are
 * invented is worse than one that admits it has none.
 *
 * Liro Business Apps has its own login, inside the application. Nothing
 * here opens a session; the nav links out to it through LIRO_APP_URL, and
 * only when that is configured.
 */

const SUPPORT_PROMISE =
  'Podrška ide pisano, na office@konfirs.com, radnim danom u roku od 24 sata.';

/** The accounting site, so a link out of Liro works in development too. */
const WWW = siteOrigin('www');

/**
 * The one price list, on the home page and on /cenovnik. It is written once
 * so the two pages cannot drift apart, and every figure in it is `[CENA]`
 * until Veljko types the real one in the admin.
 */
const prices = () =>
  priceList({
    eyebrow: 'Cenovnik',
    heading: 'Jedna cena, dva korisnika uključena.',
    intro: 'Sve cene su mesečne, bez PDV-a. Prvih 30 dana besplatno.',
    plans: [
      {
        key: 'liro',
        name: 'Liro Business Apps',
        price: '[CENA]',
        per: 'RSD mesečno',
        note: '2 korisnika, jedan je zakonski zastupnik',
        features: ['Fakture, plaćanja, dokumenti', 'Knjigovođa besplatno'],
        cta: { label: 'Probajte 30 dana', href: '/probni' },
        highlight: true,
      },
      {
        key: 'konfirs',
        name: 'Klijentima Konfirsa',
        price: 'Besplatno',
        note: 'Uz računovodstvo kod Konfirsa, Liro Business Apps dobijate kao deo usluge.',
        cta: { label: 'Računovodstvo kod Konfirsa', href: `${WWW}/racunovodstvo` },
      },
    ],
    extras: {
      heading: 'Dodaci',
      items: [
        { key: 'korisnik', label: 'Dodatni korisnik', price: '[CENA]' },
        { key: 'zarade', label: 'Zarade', price: '[CENA]' },
        { key: 'kasa', label: 'Prodaja i kasa', price: '[CENA]' },
        { key: 'izvestaji', label: 'Izveštaji iz Konfirs Insights', price: '[CENA]' },
      ],
      note: 'Dodatke uključujete i isključujete kad hoćete.',
    },
  });

export const liroPages: PageBuilder = (refs) => [
  {
    site: 'liro',
    slug: 'pocetna',
    title: 'Liro Business Apps',
    seo: {
      title: 'Liro Business Apps, cela firma na jednom mestu',
      description:
        'Fakture, plaćanja, zarade, dokumenti i kasa, na telefonu i računaru. Povezano sa bankom i sa Vašim knjigovođom.',
    },
    blocks: [
      heroBand({
        label: 'Liro Business Apps',
        heading: 'Cela firma na jednom mestu.',
        lead: 'Fakture, plaćanja, zarade, dokumenti i kasa, na telefonu i računaru. Povezano sa bankom i sa Vašim knjigovođom. Jednostavno od prvog dana, bez obuke.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
        secondaryCta: { label: 'Pogledajte cenovnik', href: '/cenovnik' },
        reassurance: 'Bez kartice. Fakture iz Excela uvozite za 5 minuta.',
        asset: 'HERO-L01',
      }),

      moduleSection({
        label: 'Fakture',
        heading: 'Faktura stigne. Vi je odobrite jednim dodirom.',
        lead: 'Ulazne fakture sa SEF-a čekaju Vas u aplikaciji, a ne u mejlu. Izlazne pravite za minut, sa podacima kupca iz APR-a.',
        bullets: [
          'Sve fakture sa SEF-a na jednom mestu',
          'Odobrenje sa telefona',
          'Podsetnik pre dospeća',
        ],
        asset: 'EKRAN-L05',
        side: 'right',
        anchor: 'fakture',
      }),
      moduleSection({
        label: 'Plaćanja',
        heading: 'Platite sve odjednom, iz aplikacije.',
        lead: 'Odobrene fakture se same slažu u nalog za plaćanje. Pošaljete ih banci jednim klikom, a izvodi se vraćaju sami.',
        bullets: ['Povezano sa bankom', 'Grupna plaćanja', 'Izvodi stižu automatski'],
        asset: 'EKRAN-L06',
        side: 'left',
        anchor: 'placanja',
      }),
      moduleSection({
        label: 'Zarade',
        heading: 'Obračun je gotov pre nego što ga potražite.',
        lead: 'Vaš knjigovođa pripremi obračun dva dana pre roka. Vi pregledate brojeve i potvrdite, platne liste stižu zaposlenima.',
        bullets: [
          'Obračun spreman pre roka',
          'Platne liste zaposlenima na mejl',
          'Prijave i odjave na jednom mestu',
        ],
        asset: 'EKRAN-L07',
        side: 'right',
        anchor: 'zarade',
      }),
      moduleSection({
        label: 'Dokumenti i e-potpis',
        heading: 'Rešenje, ugovor, potvrda. Potpisano za sekund.',
        lead: 'Gotovi šabloni za dokumente koje firma stalno pravi, sa elektronskim potpisom i arhivom koja se ne gubi.',
        bullets: ['Šabloni za česte dokumente', 'Elektronski potpis', 'Arhiva sa pretragom'],
        asset: 'EKRAN-L08',
        secondAsset: 'EKRAN-L12',
        side: 'left',
        anchor: 'dokumenti',
      }),
      moduleSection({
        label: 'Potpis karticom',
        heading: 'Kvalifikovani potpis sa Vaše kartice.',
        badge: 'uskoro',
        lead: 'liro-bridge je mali program na Vašem računaru koji potpisuje dokument sertifikatom sa kartice, bez slanja ključa bilo kome. Još nije završen.',
        bullets: [
          'Kartica ostaje kod Vas',
          'Potpis po srpskom propisu',
          'Radi i na Windowsu i na Linuxu',
        ],
        asset: 'EKRAN-L11',
        side: 'right',
        anchor: 'potpis',
      }),
      moduleSection({
        label: 'Prodaja i kasa',
        heading: 'I kad uđe pedeset ljudi odjednom.',
        lead: 'Kasa, zalihe i narudžbine, napravljene da rade pod pritiskom. Prvog dana, bez obuke.',
        bullets: ['Fiskalna kasa', 'Zalihe u realnom vremenu', 'Rad u smenama'],
        asset: 'EKRAN-L09',
        side: 'left',
        anchor: 'kasa',
      }),
      moduleSection({
        label: 'Izveštaji',
        heading: 'Pet brojeva koji kažu kako ide.',
        lead: 'Izveštaji iz Konfirs Insights stižu u Liro Business Apps: marža, naplata, novac, sa objašnjenjem i jednom preporukom za mesec.',
        bullets: ['Mesečni pregled', 'Poređenje sa prošlim mesecom', 'Preporuka šta uraditi'],
        asset: 'EKRAN-L10',
        side: 'right',
        anchor: 'izvestaji',
      }),

      assetSection({
        eyebrow: 'Za knjigovođe',
        heading: 'Radi sa Vašim knjigovođom, ne umesto njega.',
        intro:
          'Knjigovođa ulazi svojim nalogom, sa svojim pravima, i vidi iste podatke koje vidite Vi. Ne mora da menja program u kome vodi knjige, a Vi ne morate da šaljete tabele.',
        bullets: [
          'Pristup bez deljenja lozinke',
          'Izvoz u obliku koji njegov program čita',
          'Manje pitanja pred rok',
        ],
        cta: { label: 'Partnerski program', href: '/za-knjigovodje' },
        asset: 'LINIJA-L01',
        side: 'right',
        anchor: 'knjigovodja',
      }),

      prices(),

      ctaPanel({
        heading: 'Probajte 30 dana. Uvezite svoje fakture za 5 minuta.',
        lead: 'Bez kartice i bez automatske naplate po isteku.',
        cta: { label: 'Probajte besplatno', href: '/probni' },
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'moduli',
    title: 'Moduli',
    seo: {
      description:
        'Fakture, plaćanja, zarade, dokumenti, kasa i izveštaji. Uzimate ono što koristite.',
    },
    blocks: [
      heroBand({
        label: 'Liro Business Apps',
        heading: 'Uzimate ono što koristite.',
        lead: 'Fakture, plaćanja i dokumenti su u osnovnoj ceni. Zarade, kasu i izveštaje uključujete kad Vam zatrebaju, i isključujete kad prestanu da trebaju.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
        secondaryCta: { label: 'Pogledajte cenovnik', href: '/cenovnik' },
      }),
      valueCards({
        heading: 'U osnovnoj ceni',
        columns: '3',
        items: [
          {
            asset: 'EKRAN-L05',
            title: 'Fakture',
            text: 'Ulazne sa SEF-a i izlazne za minut, sa podacima kupca iz APR-a.',
          },
          {
            asset: 'EKRAN-L06',
            title: 'Plaćanja',
            text: 'Nalog za plaćanje iz odobrenih faktura, poslat banci jednim klikom.',
          },
          {
            asset: 'EKRAN-L08',
            title: 'Dokumenti i e-potpis',
            text: 'Šabloni, elektronski potpis i arhiva sa pretragom.',
          },
        ],
      }),
      valueCards({
        heading: 'Dodaci',
        intro: 'Svaki se uključuje i isključuje kad hoćete.',
        columns: '3',
        items: [
          {
            asset: 'EKRAN-L07',
            title: 'Zarade',
            text: 'Obračun koji knjigovođa pripremi, a Vi potvrdite.',
          },
          {
            asset: 'EKRAN-L09',
            title: 'Prodaja i kasa',
            text: 'Fiskalna kasa, zalihe u realnom vremenu i rad u smenama.',
          },
          {
            asset: 'EKRAN-L10',
            title: 'Izveštaji iz Konfirs Insights',
            text: 'Pet brojeva mesečno, sa objašnjenjem i jednom preporukom.',
          },
        ],
        note: 'liro-bridge, potpis karticom, je u izradi i označen je kao takav svuda gde se pominje.',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Da li moduli rade odvojeno?',
            answer:
              'Da. Možete da koristite samo fakture i plaćanja, pa da dodate zarade ili kasu kada Vam zatrebaju.',
          },
          {
            question: 'Da li postoji ograničenje broja dokumenata?',
            answer: placeholder('potvrditi ograničenja'),
          },
        ],
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'cenovnik',
    title: 'Cenovnik',
    seo: {
      description:
        'Jedna cena po firmi, dva korisnika uključena, knjigovođa besplatno. Prvih 30 dana besplatno.',
    },
    blocks: [
      heroBand({
        label: 'Cenovnik',
        heading: 'Knjigovođa ne plaća pristup.',
        lead: 'Jedna cena po firmi, sa dva korisnika. Dodatke uključujete kad Vam zatrebaju i isključujete kad prestanu, istog meseca.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
        reassurance: 'Prvih 30 dana besplatno, bez kartice.',
      }),
      prices(),
      faq({
        heading: 'Česta pitanja o ceni',
        items: [
          {
            question: 'Da li ima ugovorne obaveze?',
            answer: placeholder('potvrditi uslove otkaza'),
          },
          {
            question: 'Šta se dešava sa podacima ako prestanem da koristim Liro Business Apps?',
            answer:
              'Podatke izvozite u Excel i CSV u svakom trenutku, uključujući i period posle otkaza. Izvoz se ne naplaćuje.',
          },
          {
            question: 'Plaćam li i za knjigovođu?',
            answer:
              'Ne. Knjigovođa ulazi svojim nalogom i njegov pristup se ne naplaćuje, bez obzira na to koliko Vaših firmi vodi.',
          },
        ],
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'radi-sa-tvojim-knjigovodjom',
    title: 'Radi sa Vašim knjigovođom',
    blocks: [
      heroBand({
        label: 'Granica je namerna',
        heading: 'Radi sa Vašim knjigovođom, ne protiv njega.',
        lead: 'Knjigovođa dobija pristup istim podacima, sa svojim pravima. Ne mora da menja program koji koristi za knjige.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
        secondaryCta: { label: 'Za knjigovođe', href: '/za-knjigovodje' },
        asset: 'LINIJA-L01',
      }),
      valueCards({
        heading: 'Šta knjigovođa dobija',
        columns: '3',
        items: [
          {
            title: 'Pristup bez deljenja lozinke',
            text: 'Svoj nalog, svoja prava, svoj trag u evidenciji.',
          },
          {
            title: 'Izvoz za knjiženje',
            text: 'Dokumenti u obliku koji njegov program čita, bez prepisivanja.',
          },
          { title: 'Manje pitanja', text: 'Ono što bi inače tražio mejlom, vidi sam.' },
        ],
      }),
      prose({
        heading: 'Granica je namerna',
        paragraphs: [
          'Liro Business Apps ne vodi knjige i ne podnosi prijave. To radi knjigovođa, i za to odgovara. Softver koji bi tvrdio drugačije prodavao bi Vam rizik kao pogodnost.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'za-knjigovodje',
    title: 'Za knjigovođe',
    seo: {
      description:
        'Partnerski program za knjigovodstvene kancelarije. Vaš klijent ostaje Vaš klijent.',
    },
    blocks: [
      heroBand({
        label: 'Partnerski program',
        heading: 'Vaš klijent ostaje Vaš klijent.',
        lead: 'Uvodite Liro Business Apps svojim klijentima i dobijate uređene podatke umesto tabela. Odnos sa klijentom ostaje Vaš, i to stoji pisano.',
        primaryCta: { label: 'Prijavite se kao partner', href: '/partner' },
        secondaryCta: {
          label: 'Tvoj klijent je tvoj',
          href: '/za-knjigovodje/tvoj-klijent-je-tvoj',
        },
      }),
      valueCards({
        heading: 'Šta dobijate',
        columns: '3',
        items: [
          {
            title: 'Jedno mesto za sve klijente',
            text: 'Pregled svih firmi koje vodite, sa stanjem dokumentacije.',
          },
          { title: 'Uređeni podaci', text: 'Manje ispravki i manje pitanja pred rok.' },
          {
            title: 'Uslovi za partnere',
            text: placeholder('uslovi i naknada za partnere, potvrditi'),
          },
        ],
      }),
      stepLine({
        eyebrow: 'Kako se uključujete',
        heading: 'Tri koraka, svi pisani.',
        items: [
          { title: 'Prijava', text: 'Pišete nam ko ste i koliko klijenata vodite.' },
          { title: 'Dogovor', text: 'Uslove dogovaramo pisano i stavljamo ih na papir.' },
          { title: 'Uvođenje', text: 'Zajedno uvodimo prve klijente, pa dalje idete sami.' },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Da li ćete da mi uzmete klijente?',
            answer:
              'Ne. Politika „Tvoj klijent je tvoj“ stoji na posebnoj strani i obavezuje nas pisano.',
          },
          {
            question: 'Moram li da menjam program za knjige?',
            answer:
              'Ne. Liro Business Apps vodi operativu klijenta i izvozi podatke u obliku koji Vaš program čita.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Vodite kancelariju? Prijavite se.',
        lead: 'Uslove dogovaramo pisano, pre nego što uvedete prvog klijenta.',
        cta: { label: 'Prijavite se kao partner', href: '/partner' },
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'za-knjigovodje/tvoj-klijent-je-tvoj',
    title: 'Tvoj klijent je tvoj',
    seo: {
      description:
        'Politika prema knjigovodstvenim kancelarijama: klijent koga ste doveli ostaje Vaš klijent.',
    },
    blocks: [
      heroBand({
        label: 'Politika',
        heading: 'Tvoj klijent je tvoj.',
        lead: 'Ova strana je obaveza, ne marketinška poruka. Zato je kratka i zato je napisana tako da se na nju možete pozvati.',
        primaryCta: { label: 'Prijavite se kao partner', href: '/partner' },
      }),
      prose({
        heading: 'Politika',
        paragraphs: [
          placeholder(
            'TAČAN TEKST POLITIKE PIŠE VELJKO. Ovo je samo mesto za njega, i ne sme da se objavi kao obaveza dok tekst ne bude potvrđen.',
          ),
          placeholder(
            'Struktura koju tekst treba da pokrije: šta znači da je klijent Vaš, šta Konfirs ne sme da radi sa podacima tog klijenta, šta se dešava ako klijent sam zatraži knjigovodstvenu uslugu od Konfirsa, i koliko politika važi.',
          ),
        ],
        variant: 'callout',
      }),
      ctaPanel({
        heading: 'Ako Vam nešto u politici nije jasno',
        lead: 'Pišite nam pre nego što se prijavite. Odgovor dobijate pisano, i on obavezuje.',
        cta: { label: 'Pišite nam', href: 'mailto:office@konfirs.com' },
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'nadji-knjigovodju',
    title: 'Nađi knjigovođu',
    blocks: [
      heroBand({
        label: 'Spisak kancelarija',
        heading: 'Nađite knjigovođu koji radi sa Liro Business Apps.',
        lead: 'Spisak kancelarija koje su prošle partnerski program. Spisak je prazan dok prve kancelarije ne budu uključene, i to ovde piše.',
        primaryCta: { label: 'Prijavite svoju kancelariju', href: '/partner' },
      }),
      prose({
        heading: 'Spisak je još prazan',
        paragraphs: [
          'Prve kancelarije se uključuju u partnerski program. Dok spisak ne bude imao smisla, nećemo ga puniti imenima koja nisu proverena.',
          'Ako Vam treba knjigovođa sada, pišite nam i reći ćemo Vam šta možemo.',
        ],
        variant: 'callout',
      }),
      ctaPanel({
        heading: 'Vodite kancelariju?',
        lead: 'Prijavite se i uđite na spisak kad program počne.',
        cta: { label: 'Prijavite se kao partner', href: '/partner' },
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'uvoz-iz-excela',
    title: 'Uvoz iz Excela',
    blocks: [
      heroBand({
        label: 'Prelazak',
        heading: 'Uvoz iz Excela, sa proverom pre upisa.',
        lead: 'Tabela se ne uvozi naslepo. Vidite šta je prepoznato, šta nije, i tek onda potvrđujete.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
        reassurance: 'Fakture iz Excela uvozite za 5 minuta.',
      }),
      stepLine({
        eyebrow: 'Kako ide',
        heading: 'Tri koraka.',
        items: [
          {
            title: 'Mapiranje kolona',
            text: 'Kolone iz tabele vežete za polja u Liro Business Apps. Mapiranje se pamti za sledeći put.',
          },
          {
            title: 'Provera',
            text: 'Prikaz onoga što će biti upisano, sa greškama i duplikatima označenim pre upisa.',
          },
          { title: 'Potvrda', text: 'Upis ide tek na Vašu potvrdu, i može se poništiti u celini.' },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Koje formate čitate?',
            answer: 'Excel i CSV. Za CSV prepoznajemo i tačku i zapetu kao razdvajač.',
          },
          {
            question: 'Šta ako tabela ima greške?',
            answer:
              'Greške se prikažu pre upisa, sa brojem reda. Ispravljate ih u tabeli ili u pregledu, bez ponovnog učitavanja.',
          },
        ],
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'poredjenje/excel',
    title: 'Liro Business Apps i Excel',
    seo: {
      description:
        'Poređenje Liro Business Apps i rada u Excelu, po stavkama koje se zaista razlikuju.',
    },
    blocks: [
      heroBand({
        label: 'Poređenje',
        heading: 'Liro Business Apps i Excel.',
        lead: 'Excel nije loš alat. Problem nastaje kada tabela postane evidencija za koju odgovara više ljudi.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
      }),
      comparison({
        heading: 'Po stavkama',
        columns: [{ label: 'Excel' }, { label: 'Liro Business Apps', highlighted: true }],
        rows: [
          {
            label: 'Više korisnika u isto vreme',
            cells: [
              { value: 'uz rizik od prepisivanja', tone: 'bad' },
              { value: 'da, sa pravima', tone: 'good' },
            ],
          },
          {
            label: 'Istorija promena',
            cells: [
              { value: 'nema', tone: 'bad' },
              { value: 'ko je šta promenio i kada', tone: 'good' },
            ],
          },
          {
            label: 'Numeracija dokumenata',
            cells: [
              { value: 'ručno', tone: 'bad' },
              { value: 'automatski, bez praznina', tone: 'good' },
            ],
          },
          {
            label: 'Cena',
            cells: [{ value: 'već je plaćen', tone: 'good' }, { value: '[CENA] mesečno' }],
          },
          {
            label: 'Izvoz podataka',
            cells: [
              { value: 'podaci su već Vaši', tone: 'good' },
              { value: 'Excel i CSV u svakom trenutku', tone: 'good' },
            ],
          },
        ],
        note: placeholder('datum poslednje provere poređenja'),
      }),
      prose({
        heading: 'Kada Excel i dalje ima smisla',
        paragraphs: [
          'Za jednu osobu, nekoliko faktura mesečno i bez zaliha, Excel radi posao. Liro Business Apps postaje isplativ kada broj dokumenata i broj ljudi porastu.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'changelog',
    title: 'Changelog',
    blocks: [
      heroBand({
        label: 'Izdanja',
        heading: 'Šta je novo.',
        lead: 'Svaka promena ima datum i jednu rečenicu o tome šta znači za Vaš rad.',
        primaryCta: { label: 'Probajte 30 dana', href: '/probni' },
      }),
      postList({
        heading: 'Izdanja',
        variant: 'latest',
        category: refs.categories['liro/proizvod'],
        count: 12,
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'dokumentacija',
    title: 'Dokumentacija',
    blocks: [
      heroBand({
        label: 'Dokumentacija',
        heading: 'Uputstva po modulu, sa primerima.',
        lead: 'Pišemo ih uz module, a ne posle. Ako nešto nedostaje, pišite nam i dopisaćemo.',
        primaryCta: { label: 'Pišite nam', href: 'mailto:office@konfirs.com' },
      }),
      prose({
        paragraphs: [
          placeholder(
            'Dokumentacija se piše uz module. Ovde ide spisak uputstava ili link na spoljni priručnik.',
          ),
          SUPPORT_PROMISE,
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'probni',
    title: 'Probni period',
    blocks: [
      heroBand({
        label: 'Probni period',
        heading: 'Probajte 30 dana, na svojim podacima.',
        lead: 'Bez kartice i bez automatske naplate po isteku. Ako ne nastavite, nalog prestaje da radi i ništa se ne naplaćuje.',
        primaryCta: { label: 'Otvorite probni nalog', href: '#prijava' },
        reassurance: 'Fakture iz Excela uvozite za 5 minuta.',
      }),
      form({
        heading: 'Probni nalog',
        formKind: 'liro-trial',
        anchor: 'prijava',
        whatHappensNext: `Otvaramo nalog i pišemo Vam podatke za prijavu. ${SUPPORT_PROMISE}`,
      }),
      faq({
        heading: 'Pre nego što počnete',
        items: [
          {
            question: 'Koliko traje probni period?',
            answer: 'Trideset dana od otvaranja naloga.',
          },
          {
            question: 'Da li se nešto naplaćuje automatski?',
            answer:
              'Ne. Po isteku probnog perioda nalog prestaje da radi, a Vi odlučujete da li nastavljate.',
          },
          {
            question: 'Gde se prijavljujem kad nalog bude otvoren?',
            answer:
              'Liro Business Apps ima svoju prijavu, u samoj aplikaciji. Adresu dobijate sa podacima za prijavu.',
          },
        ],
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'partner',
    title: 'Prijava partnera',
    blocks: [
      heroBand({
        label: 'Partnerski program',
        heading: 'Prijava za partnerski program.',
        lead: 'Za knjigovodstvene kancelarije. Uslovi se dogovaraju pisano i stoje na papiru.',
        primaryCta: { label: 'Prijavite se', href: '#prijava' },
        secondaryCta: {
          label: 'Tvoj klijent je tvoj',
          href: '/za-knjigovodje/tvoj-klijent-je-tvoj',
        },
      }),
      form({
        heading: 'Prijava',
        formKind: 'liro-partner',
        anchor: 'prijava',
        whatHappensNext: `Pišemo Vam uslove i dalje korake. ${SUPPORT_PROMISE}`,
      }),
    ],
  },
];
