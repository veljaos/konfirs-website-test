import { placeholder } from '../helpers';
import {
  comparison,
  cta,
  faq,
  features,
  form,
  hero,
  postList,
  pricing,
  proof,
  prose,
  steps,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * liro.konfirs.com: the product, presented as finished. Brief 7.2: nothing
 * here says "coming soon" except the pages that are genuinely announced, and
 * the partner policy has a page of its own because it is a promise.
 *
 * The exact wording of "Tvoj klijent je tvoj" is Veljko's to write; the page
 * carries the shape and says so.
 */

const SUPPORT_PROMISE =
  'Podrška ide pisano, na office@konfirs.com, radnim danom u roku od 24 sata.';

export const liroPages: PageBuilder = (refs) => [
  {
    site: 'liro',
    slug: 'pocetna',
    title: 'Liro, poslovne aplikacije',
    seo: {
      title: 'Liro, poslovne aplikacije za male firme',
      description:
        'Fakture, zalihe i naplata na jednom mestu, sa pristupom za knjigovođu. Radi sa Vašim knjigovođom, ne protiv njega.',
    },
    blocks: [
      hero({
        heading: 'Fakture, zalihe i naplata na jednom mestu',
        lead: 'Liro vodi operativu male firme i daje knjigovođi pristup istim podacima. Bez slanja tabela i bez pitanja šta je najnovija verzija.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
        secondaryCta: { label: 'Vidite module', href: '/moduli' },
        proofLine: placeholder('jedna rečenica dokaza, sa imenom firme ili brojem'),
      }),
      features({
        heading: 'Šta Liro radi',
        items: [
          {
            title: 'Fakturisanje',
            text: 'Izlazne fakture, avansi i opomene, sa evidencijom šta je naplaćeno.',
            icon: 'file',
          },
          {
            title: 'Zalihe',
            text: 'Nabavka, prodaja i stanje po artiklu, sa popisom na kraju perioda.',
            icon: 'chart',
          },
          {
            title: 'Naplata',
            text: 'Starost potraživanja i spisak onoga što je dospelo danas.',
            icon: 'clock',
          },
          {
            title: 'Pristup za knjigovođu',
            text: 'Knjigovođa vidi iste podatke, bez izvoza i bez slanja mejlom.',
            icon: 'users',
          },
        ],
      }),
      steps({
        heading: 'Kako se počinje',
        variant: 'numbered',
        items: [
          {
            title: 'Probni period',
            text: 'Otvarate račun i unosite prvih nekoliko dokumenata.',
            duration: placeholder('trajanje probnog perioda'),
          },
          {
            title: 'Uvoz iz Excela',
            text: 'Artikli, klijenti i otvorene stavke se uvoze u tri koraka, sa proverom pre upisa.',
          },
          { title: 'Pristup za knjigovođu', text: 'Pozivate knjigovođu, i on vidi iste podatke.' },
        ],
        cta: { label: 'Probajte Liro', href: '/probni' },
      }),
      prose({
        heading: 'Liro ne zamenjuje knjigovođu',
        paragraphs: [
          'Softver ne potpisuje prijavu i ne odgovara za nju. Zato Liro sređuje podatke tako da knjigovođa ima manje posla i manje pitanja, a knjige, prijave i odgovornost ostaju tamo gde i treba.',
        ],
        variant: 'callout',
      }),
      proof({
        heading: 'Iz prakse',
        testimonials: [refs.testimonials['liro']].filter(Boolean) as (string | number)[],
      }),
      pricing({
        heading: 'Cena',
        intro: 'Jedna cena po firmi, bez naplate po korisniku.',
        plans: [
          {
            name: placeholder('naziv paketa'),
            price: placeholder('cena'),
            period: 'mesečno',
            includes: ['Fakturisanje', 'Zalihe', 'Naplata', 'Pristup za knjigovođu'],
            cta: { label: 'Probajte Liro', href: '/probni' },
          },
        ],
        note: 'Pristup za knjigovođu se ne naplaćuje posebno.',
      }),
      cta({
        heading: 'Probajte na svojim podacima',
        text: 'Uvoz iz Excela traje nekoliko minuta i pokazuje šta će biti upisano pre upisa.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
        secondaryCta: { label: 'Uvoz iz Excela', href: '/uvoz-iz-excela' },
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'moduli',
    title: 'Moduli',
    blocks: [
      hero({
        heading: 'Moduli: uzimate ono što koristite',
        lead: 'Svaki modul radi sam, i svi rade zajedno. Nema paketa u koji je ugurano ono što Vam ne treba.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
      }),
      features({
        heading: 'Moduli',
        variant: 'twoColumn',
        items: [
          { title: 'Fakturisanje', text: 'Izlazne fakture, avansi, opomene i evidencija naplate.' },
          { title: 'Zalihe', text: 'Nabavka, prodaja, stanje po artiklu i popis.' },
          { title: 'Naplata', text: 'Starost potraživanja, spisak dospelog i istorija opomena.' },
          {
            title: 'Troškovi',
            text: 'Ulazne fakture i troškovi po kategoriji, spremni za knjiženje.',
          },
          {
            title: 'Izveštaji',
            text: 'Promet, marža i naplata, u obliku koji vlasnik čita bez prevođenja.',
          },
          { title: 'Pristup za knjigovođu', text: 'Odvojena prava, bez deljenja lozinke.' },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Da li moduli rade odvojeno?',
            answer:
              'Da. Možete da koristite samo fakturisanje, pa da dodate zalihe kada Vam zatrebaju.',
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
    blocks: [
      hero({
        heading: 'Cena, bez naplate po korisniku',
        lead: 'Jedna cena po firmi. Pristup za knjigovođu je uključen.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
      }),
      pricing({
        heading: 'Paketi',
        plans: [
          {
            name: placeholder('naziv paketa'),
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Za firmu koja fakturiše i prati naplatu.',
            includes: ['Fakturisanje', 'Naplata', 'Pristup za knjigovođu'],
            excludes: ['Zalihe'],
            cta: { label: 'Probajte', href: '/probni' },
          },
          {
            name: placeholder('naziv paketa'),
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Za firmu koja drži zalihe.',
            includes: ['Sve iz prethodnog paketa', 'Zalihe', 'Popis'],
            cta: { label: 'Probajte', href: '/probni' },
            mostChosen: true,
          },
        ],
        note: 'Cene su bez PDV-a. Prelazak između paketa je moguć u svakom trenutku, bez naknade.',
        faq: [
          {
            question: 'Da li ima ugovorne obaveze?',
            answer: placeholder('potvrditi uslove otkaza'),
          },
          {
            question: 'Šta se dešava sa podacima ako prestanem da koristim Liro?',
            answer:
              'Podatke izvozite u Excel i CSV u svakom trenutku, uključujući i period posle otkaza. Izvoz se ne naplaćuje.',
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
      hero({
        heading: 'Radi sa Vašim knjigovođom, ne protiv njega',
        lead: 'Knjigovođa dobija pristup istim podacima, sa svojim pravima. Ne mora da menja program koji koristi za knjige.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
        secondaryCta: { label: 'Za knjigovođe', href: '/za-knjigovodje' },
      }),
      features({
        heading: 'Šta knjigovođa dobija',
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
          'Liro ne vodi knjige i ne podnosi prijave. To radi knjigovođa, i za to odgovara. Softver koji bi tvrdio drugačije prodavao bi Vam rizik kao pogodnost.',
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
      hero({
        heading: 'Partnerski program za knjigovodstvene kancelarije',
        lead: 'Uvodite Liro svojim klijentima i dobijate uređene podatke umesto tabela. Odnos sa klijentom ostaje Vaš.',
        primaryCta: { label: 'Prijavite se kao partner', href: '/partner' },
        secondaryCta: {
          label: 'Tvoj klijent je tvoj',
          href: '/za-knjigovodje/tvoj-klijent-je-tvoj',
        },
      }),
      features({
        heading: 'Šta dobijate',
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
      steps({
        heading: 'Kako se uključujete',
        items: [
          { title: 'Prijava', text: 'Pišete nam ko ste i koliko klijenata vodite.' },
          { title: 'Razgovor pisanim putem', text: 'Dogovaramo uslove i stavljamo ih na papir.' },
          { title: 'Uvođenje', text: 'Zajedno uvodimo prve klijente, pa dalje idete sami.' },
        ],
        cta: { label: 'Prijavite se kao partner', href: '/partner' },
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
              'Ne. Liro vodi operativu klijenta i izvozi podatke u obliku koji Vaš program čita.',
          },
        ],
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
      hero({
        heading: 'Tvoj klijent je tvoj',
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
      cta({
        heading: 'Ako Vam nešto u politici nije jasno',
        text: 'Pišite nam pre nego što se prijavite. Odgovor dobijate pisano, i on obavezuje.',
        primaryCta: { label: 'Pišite nam', href: 'mailto:office@konfirs.com' },
        variant: 'inline',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'nadji-knjigovodju',
    title: 'Nađi knjigovođu',
    blocks: [
      hero({
        heading: 'Nađite knjigovođu koji radi sa Liro',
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
      cta({
        heading: 'Vodite kancelariju?',
        primaryCta: { label: 'Prijavite se kao partner', href: '/partner' },
        variant: 'boxed',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'uvoz-iz-excela',
    title: 'Uvoz iz Excela',
    blocks: [
      hero({
        heading: 'Uvoz iz Excela, sa proverom pre upisa',
        lead: 'Tabela se ne uvozi naslepo. Vidite šta je prepoznato, šta nije, i tek onda potvrđujete.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
      }),
      steps({
        heading: 'Tri koraka',
        variant: 'horizontal',
        items: [
          {
            title: 'Mapiranje kolona',
            text: 'Kolone iz tabele vežete za polja u Lirou. Mapiranje se pamti za sledeći put.',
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
    title: 'Liro i Excel',
    seo: { description: 'Poređenje Liroa i rada u Excelu, po stavkama koje se zaista razlikuju.' },
    blocks: [
      hero({
        heading: 'Liro i Excel',
        lead: 'Excel nije loš alat. Problem nastaje kada tabela postane evidencija za koju odgovara više ljudi.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
      }),
      comparison({
        heading: 'Po stavkama',
        columns: [{ label: 'Excel' }, { label: 'Liro', highlighted: true }],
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
            cells: [{ value: 'već je plaćen', tone: 'good' }, { value: placeholder('cena') }],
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
          'Za jednu osobu, nekoliko faktura mesečno i bez zaliha, Excel radi posao. Liro postaje isplativ kada broj dokumenata i broj ljudi porastu.',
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
      hero({
        heading: 'Šta je novo',
        lead: 'Svaka promena ima datum i jednu rečenicu o tome šta znači za Vaš rad.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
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
      hero({
        heading: 'Dokumentacija',
        lead: 'Uputstva po modulu, sa primerima. Pišemo ih uz module, a ne posle.',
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
      hero({
        heading: 'Probajte Liro na svojim podacima',
        lead: 'Bez kartice i bez automatske naplate po isteku. Ako ne nastavite, nalog prestaje da radi i ništa se ne naplaćuje.',
        primaryCta: { label: 'Otvorite probni nalog', href: '#prijava' },
      }),
      form({
        heading: 'Probni nalog',
        formKind: 'liro-trial',
        whatHappensNext: `Otvaramo nalog i pišemo Vam podatke za prijavu. ${SUPPORT_PROMISE}`,
      }),
      faq({
        heading: 'Pre nego što počnete',
        items: [
          { question: 'Koliko traje probni period?', answer: placeholder('trajanje, potvrditi') },
          {
            question: 'Da li se nešto naplaćuje automatski?',
            answer:
              'Ne. Po isteku probnog perioda nalog prestaje da radi, a Vi odlučujete da li nastavljate.',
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
      hero({
        heading: 'Prijava za partnerski program',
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
        whatHappensNext: `Pišemo Vam uslove i dalje korake. ${SUPPORT_PROMISE}`,
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'blog',
    title: 'Blog',
    blocks: [
      hero({
        heading: 'Blog',
        lead: 'O proizvodu, o radu sa knjigovođom i o tome zašto neke stvari namerno ne radimo.',
        primaryCta: { label: 'Probajte Liro', href: '/probni' },
      }),
      postList({ heading: 'Najnovije', count: 12 }),
    ],
  },
];
