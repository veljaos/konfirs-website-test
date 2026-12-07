import { placeholder } from '../helpers';
import {
  calculator,
  comparison,
  cta,
  documentList,
  faq,
  features,
  form,
  hero,
  kbList,
  postList,
  pricing,
  proof,
  prose,
  proseWithHeadings,
  stats,
  steps,
  team,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * konfirs.com: the accounting practice. Every page here exists to cause one
 * behaviour, and the primary action on each is the questionnaire unless the
 * page is about something else entirely.
 *
 * The copy is written for the shape of the page, in Serbian, in the formal
 * register, and marked for replacement. Nothing in it promises a price, a
 * deadline or a number that has not been confirmed.
 */

const ANSWER_PROMISE = 'Odgovaramo pisano, na Vašu e-adresu, radnim danom u roku od 24 sata.';

const NO_PHONE = [
  'Nemamo telefon i to je odluka, ne nedostatak.',
  'Poresko pitanje zaslužuje odgovor koji može da se sačuva, pošalje dalje i pročita ponovo kroz godinu. Telefonski razgovor ne ostavlja ništa od toga. Zato se sve piše: Vaše pitanje i naš odgovor.',
];

export const wwwPages: PageBuilder = (refs) => [
  {
    site: 'www',
    slug: 'pocetna',
    title: 'Knjigovodstvo koje odgovara pisano',
    seo: {
      title: 'Konfirs, knjigovodstvo za male firme',
      description:
        'Knjigovodstvo, osnivanje firme i konsalting za male firme u Srbiji. Sve ide pisano, sa cenom koja se zna unapred.',
    },
    blocks: [
      hero({
        heading: 'Knjigovodstvo za male firme, sa odgovorom koji ostaje zapisan',
        lead: 'Vodimo knjige, pazimo na rokove i odgovaramo na pitanja pisano, da možete da se vratite na odgovor kad Vam zatreba. Cena se zna pre nego što počnemo.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Vidite cenovnik', href: '/cenovnik' },
        proofLine: placeholder('jedna rečenica dokaza sa brojem ili imenom firme'),
      }),
      features({
        heading: 'Šta dobijate',
        intro: 'Bez paketa koje ne možete da uporedite i bez stavki koje se pojave na računu.',
        items: [
          {
            title: 'Jedna cena, pisano',
            text: 'U ponudi stoji šta ulazi i šta ne ulazi. Promena cene ide samo uz prethodnu pisanu potvrdu.',
            icon: 'check',
          },
          {
            title: 'Rokovi bez podsećanja',
            text: 'Prijave idu u rokovima. Ako nam nešto treba od Vas, tražimo to na vreme, a ne dan pre roka.',
            icon: 'calendar',
          },
          {
            title: 'Odgovor koji se čuva',
            text: ANSWER_PROMISE,
            icon: 'mail',
          },
          {
            title: 'Pregled knjiga pre ponude',
            text: 'Pogledamo bruto bilans i kažemo Vam u kakvom su stanju knjige, pre nego što pošaljemo cenu.',
            icon: 'file',
          },
        ],
      }),
      steps({
        heading: 'Kako počinjemo',
        variant: 'numbered',
        items: [
          {
            title: 'Upitnik',
            text: 'Pet koraka, oko deset minuta. Tu je i mesto za bruto bilans i zadnje prijave.',
            duration: '10 minuta',
          },
          {
            title: 'Pregled',
            text: 'Pogledamo šta ima i šta nedostaje, i to Vam kažemo pre cene.',
            duration: placeholder('rok'),
          },
          { title: 'Ponuda', text: 'Jedna cena, sa spiskom šta ulazi i šta ne ulazi.' },
          { title: 'Rad', text: 'Mesečni ritam, rokovi i izveštaj koji razumete bez prevođenja.' },
        ],
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
      calculator({
        heading: 'Proverite sami, pre razgovora',
        intro:
          'Kalkulatori rade bez prijave i bez ostavljanja e-adrese. Rezultat možete da odštampate ili da sačuvate link.',
        calculator: refs.calculators['pausalni-porez'] as string | number,
        variant: 'linked',
      }),
      prose({ heading: 'Zašto nema telefona', paragraphs: NO_PHONE, variant: 'callout' }),
      postList({
        heading: 'Iz bloga',
        intro: 'Tekstovi sa datumom, autorom i godinom za koju važe.',
        count: 3,
      }),
      cta({
        heading: 'Počnite od upitnika',
        text: 'Deset minuta sada, umesto tri razmene mejlova. Sa bruto bilansom odgovor je konkretan.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'knjigovodstvo',
    title: 'Knjigovodstvo',
    seo: {
      description:
        'Vođenje knjiga za paušalce, preduzetnike i d.o.o. Šta ulazi u cenu, šta ne ulazi, i kako izgleda mesečni ritam.',
    },
    blocks: [
      hero({
        heading: 'Vođenje knjiga, sa cenom koja se zna unapred',
        lead: 'Za paušalce, preduzetnike sa knjigama i d.o.o. Mesečna cena zavisi od obima posla, i obim merimo pre ponude, a ne posle.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Cenovnik', href: '/cenovnik' },
      }),
      pricing({
        heading: 'Cena po obimu posla',
        intro: 'Tri opsega, da bi se znalo gde se ko nalazi pre nego što pošaljemo ponudu.',
        note: 'Zaostala dokumentacija iz prethodnog perioda, poreske kontrole i revizije se ne naplaćuju iz mesečne cene. Za njih dobijate posebnu ponudu, pre nego što se posao počne.',
        plans: [
          {
            name: 'Paušalac',
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Za preduzetnika na paušalu, bez zaposlenih i bez PDV-a.',
            includes: [
              'Evidencija prometa',
              'Praćenje limita za paušal',
              'Prijave u rokovima',
              'Pisani odgovori na pitanja',
            ],
            excludes: ['Obračun zarada', 'PDV evidencija'],
            cta: { label: 'Popunite upitnik', href: '/upitnik' },
          },
          {
            name: 'Preduzetnik sa knjigama',
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Kada troškovi postanu veliki i kada se porez plaća na razliku.',
            includes: [
              'Knjiženje dokumentacije',
              'Poreski bilans',
              'Prijave u rokovima',
              'Obračun zarada za prijavljene zaposlene',
            ],
            excludes: ['Zaostala dokumentacija'],
            cta: { label: 'Popunite upitnik', href: '/upitnik' },
            mostChosen: true,
          },
          {
            name: 'd.o.o.',
            price: placeholder('cena'),
            period: 'mesečno',
            description: 'Puno knjigovodstvo, sa godišnjim izveštajem za APR.',
            includes: [
              'Knjiženje dokumentacije',
              'PDV evidencija i prijave',
              'Obračun zarada',
              'Godišnji finansijski izveštaj',
            ],
            excludes: ['Revizija', 'Konsolidacija'],
            cta: { label: 'Popunite upitnik', href: '/upitnik' },
          },
        ],
      }),
      features({
        heading: 'Šta ne ulazi u mesečnu cenu',
        variant: 'list',
        items: [
          {
            title: 'Zaostala dokumentacija',
            text: 'Period pre nego što smo preuzeli knjige se obračunava posebno, uz ponudu unapred.',
          },
          {
            title: 'Poreske kontrole',
            text: 'Priprema i zastupanje u kontroli se naplaćuju po obimu, uz ponudu unapred.',
          },
          {
            title: 'Konsalting',
            text: 'Razrada odluke sa brojevima je posebna usluga, da bi joj se posvetilo vreme.',
          },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Koliko dokumenata ulazi u cenu?',
            answer: placeholder('broj dokumenata po opsegu, potvrditi'),
          },
          {
            question: 'Šta ako obim posla naraste?',
            answer:
              'Pišemo Vam, kažemo novu cenu i čekamo Vašu pisanu potvrdu. Ništa se ne menja samo.',
          },
          {
            question: 'Da li radite sa firmama van Beograda?',
            answer: 'Da. Pošto sve ide pisano, lokacija ne menja ništa u saradnji.',
          },
          {
            question: 'Kako se predaje dokumentacija?',
            answer: placeholder('opisati način predaje, potvrditi'),
          },
        ],
      }),
      proof({
        heading: 'Šta kažu klijenti',
        testimonials: [refs.testimonials['www']].filter(Boolean) as (string | number)[],
      }),
      cta({
        heading: 'Pošaljite bruto bilans i dobijate konkretnu cenu',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        variant: 'boxed',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'osnivanje-firme',
    title: 'Osnivanje firme',
    seo: {
      description:
        'Od odluke o obliku do PIB-a i prvog računa. Fiksna cena, rokovi i spisak šta Vam treba.',
    },
    blocks: [
      hero({
        heading: 'Osnivanje firme, od odluke do prvog računa',
        lead: 'Oblik i poreski status određuju šta plaćate godinama. Zato prvo razgovaramo o tome šta planirate, a onda registrujemo.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Paušal ili d.o.o.?', href: '/pausal-ili-doo' },
      }),
      steps({
        heading: 'Kako to izgleda',
        items: [
          {
            title: 'Odluka o obliku',
            text: 'Paušal, preduzetnik sa knjigama ili d.o.o., sa brojevima za Vaš slučaj.',
            duration: placeholder('trajanje'),
          },
          {
            title: 'Dokumentacija',
            text: 'Pripremimo osnivački akt, odluke i prijave. Vi potpisujete.',
            duration: placeholder('trajanje'),
          },
          {
            title: 'Registracija u APR',
            text: 'Prijava, PIB i prijava poreskog statusa.',
            duration: placeholder('trajanje'),
          },
          {
            title: 'Banka i prvi račun',
            text: 'Otvaranje računa i prvi izlazni dokument.',
            duration: placeholder('trajanje'),
          },
        ],
      }),
      calculator({
        heading: 'Koliko košta prva godina',
        intro:
          'Osnivanje je najmanji trošak. Kalkulator pokazuje i ono što se ponavlja svakog meseca.',
        calculator: refs.calculators['troskovi-prve-godine'] as string | number,
      }),
      pricing({
        heading: 'Cena osnivanja',
        variant: 'comparison',
        note: 'Državne takse se plaćaju odvojeno i prikazane su u kalkulatoru troškova prve godine.',
        plans: [
          {
            name: 'Preduzetnik',
            price: placeholder('cena'),
            period: 'jednokratno',
            includes: ['Priprema prijave', 'Registracija u APR', 'Prijava poreskog statusa'],
            cta: { label: 'Popunite upitnik', href: '/upitnik' },
          },
          {
            name: 'd.o.o.',
            price: placeholder('cena'),
            period: 'jednokratno',
            includes: [
              'Osnivački akt',
              'Odluke i prijave',
              'Registracija u APR',
              'Prijava poreskog statusa',
            ],
            cta: { label: 'Popunite upitnik', href: '/upitnik' },
          },
        ],
      }),
      documentList({
        heading: 'Dokumenti koji Vam trebaju',
        source: 'category',
        category: 'Odluke',
        limit: 6,
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          { question: 'Koliko traje osnivanje?', answer: placeholder('rok, potvrditi') },
          {
            question: 'Mogu li da osnujem firmu bez dolaska?',
            answer: placeholder('odgovor zavisi od načina potpisivanja, potvrditi'),
          },
          {
            question: 'Da li mi treba pečat?',
            answer: 'Pečat nije obavezan. Neke banke i javna preduzeća ga i dalje traže u praksi.',
          },
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'prelazak',
    title: 'Prelazak kod nas',
    seo: {
      description:
        'Prelazak od prethodnog knjigovođe, sa besplatnim pregledom knjiga. Mi vodimo preuzimanje dokumentacije.',
    },
    blocks: [
      hero({
        heading: 'Prelazak kod nas, bez prekida u rokovima',
        lead: 'Pošaljite bruto bilans i zadnje prijave. Pregledamo ih besplatno, kažemo Vam u kakvom su stanju knjige, i tek onda pričamo o saradnji.',
        primaryCta: { label: 'Pošaljite knjige na pregled', href: '#pregled' },
        secondaryCta: { label: 'Kako radimo', href: '/knjigovodstvo' },
      }),
      features({
        heading: 'Šta pregled pokazuje',
        items: [
          {
            title: 'Stanje knjiga',
            text: 'Da li su knjige ažurne i da li se stanja poklapaju sa prijavama.',
            icon: 'file',
          },
          {
            title: 'Rizike',
            text: 'Šta bi na kontroli bilo problem i šta se može ispraviti unapred.',
            icon: 'shield',
          },
          {
            title: 'Obim posla',
            text: 'Koliko dokumenata mesečno zaista ima, pa da cena bude tačna.',
            icon: 'chart',
          },
        ],
      }),
      steps({
        heading: 'Kako prelazak izgleda',
        items: [
          {
            title: 'Pregled knjiga',
            text: 'Besplatno. Dobijate pisani nalaz sa onim što smo videli.',
          },
          { title: 'Ponuda', text: 'Jedna cena, sa spiskom šta ulazi i šta ne ulazi.' },
          {
            title: 'Preuzimanje dokumentacije',
            text: 'Mi pišemo prethodnom knjigovođi i vodimo preuzimanje. Vi ne morate da budete u sredini.',
          },
          {
            title: 'Prvi mesec',
            text: 'Prvi mesečni ritam i spisak onoga što je zaostalo, ako ga ima.',
          },
        ],
      }),
      form({
        heading: 'Pošaljite knjige na pregled',
        intro:
          'Bruto bilans je najvažniji dokument. Sa njim je nalaz konkretan, bez njega je procena.',
        formKind: 'prelazak',
        whatHappensNext: `Pregledamo dokumentaciju i pišemo Vam nalaz. ${ANSWER_PROMISE}`,
      }),
      prose({ heading: 'Zašto nema telefona', paragraphs: NO_PHONE, variant: 'callout' }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting',
    title: 'Konsalting',
    blocks: [
      hero({
        heading: 'Jedna odluka, razrađena sa brojevima',
        lead: 'Oblik firme, zapošljavanje, ulazak u PDV, izlazak iz paušala. Odgovor dobijate pisano, sa izvorima i sa onim što bi ga moglo oboriti.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/konsalting/jedno-pitanje' },
        secondaryCta: { label: 'Dijagnostika', href: '/konsalting/dijagnostika' },
      }),
      features({
        heading: 'Teme na kojima radimo',
        items: [
          {
            title: 'Oblik i poreski status',
            text: 'Paušal, knjige ili d.o.o., sa projekcijom za Vaše brojeve.',
          },
          { title: 'Zapošljavanje', text: 'Šta zaposleni zaista košta i kakve obaveze nosi.' },
          { title: 'PDV', text: 'Kada ulazite u sistem i šta se tada menja u fakturisanju.' },
          {
            title: 'Test samostalnosti',
            text: 'Pregled ugovora pre potpisa, sa kriterijumima koji se gledaju.',
          },
        ],
      }),
      team({
        heading: 'Ko odgovara',
        intro: 'Ime, zvanje i licenca stoje uz svaki odgovor.',
        people: [refs.authors['veljko']].filter(Boolean) as (string | number)[],
        variant: 'list',
      }),
      kbList({
        heading: 'Iz baze znanja',
        intro:
          'Mišljenja i rešenja, sa objašnjenjem šta menjaju u praksi. Sažetak je otvoren, tekst je za pretplatnike.',
        limit: 4,
      }),
      cta({
        heading: 'Postavite pitanje',
        text: 'Jedno pitanje, sa podacima koje imate. Odgovor je pisan i ima izvore.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/konsalting/jedno-pitanje' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting/dijagnostika',
    title: 'Dijagnostika',
    blocks: [
      hero({
        heading: 'Dijagnostika: gde firma gubi novac i gde nosi rizik',
        lead: 'Pregled knjiga, ugovora i prijava, sa pisanim nalazom. Namenjeno firmi koja radi, ali ne zna gde stoji.',
        primaryCta: { label: 'Zakažite dijagnostiku', href: '#prijava' },
      }),
      steps({
        heading: 'Šta radimo',
        items: [
          {
            title: 'Dokumentacija',
            text: 'Bruto bilans, prijave, ugovori i izvodi za period koji dogovorimo.',
          },
          {
            title: 'Nalaz',
            text: 'Pisani nalaz sa nalazima po prioritetu, i sa onim što se može ispraviti odmah.',
          },
          {
            title: 'Plan',
            text: 'Šta se radi prvo, šta posle, i šta od toga mi možemo da preuzmemo.',
          },
        ],
      }),
      form({
        heading: 'Prijava za dijagnostiku',
        formKind: 'diagnostics',
        whatHappensNext: `Pregledamo šta ste poslali i pišemo Vam šta nam još treba i koliko traje. ${ANSWER_PROMISE}`,
      }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting/jedno-pitanje',
    title: 'Jedno pitanje',
    blocks: [
      hero({
        heading: 'Jedno pitanje, ceo odgovor',
        lead: 'Postavljate jedno poslovno ili poresko pitanje. Dobijate pisani odgovor sa podacima, metodom, izvorima i sa onim što bi ga oborilo.',
        primaryCta: { label: 'Postavite pitanje', href: '#pitanje' },
      }),
      features({
        heading: 'Kako da pitanje bude upotrebljivo',
        variant: 'list',
        items: [
          {
            title: 'Jedno pitanje, ne spisak',
            text: 'Deset pitanja daje deset mišljenja. Jedno pitanje daje odgovor na koji možete da se oslonite.',
          },
          {
            title: 'Sa podacima',
            text: 'Ako imate bruto bilans, ugovor ili izvod, priložite ih. Bez podataka odgovor je opšti.',
          },
          { title: 'Sa rokom', text: 'Kažite do kada Vam treba, da znamo da li možemo.' },
        ],
      }),
      form({
        heading: 'Vaše pitanje',
        formKind: 'one-question',
        whatHappensNext: `Potvrđujemo prijem i kažemo Vam rok za odgovor. ${ANSWER_PROMISE}`,
      }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting/misljenja',
    title: 'Mišljenja',
    seo: {
      description:
        'Anonimizovana mišljenja iz prakse: na čemu se zasnivaju odgovori i šta menjaju u radu firme.',
    },
    blocks: [
      hero({
        heading: 'Mišljenja iz prakse, anonimizovana',
        lead: 'Sažetak svakog mišljenja je otvoren, da bi se videlo o čemu je reč. Ceo tekst i primena su za pretplatnike baze znanja.',
        primaryCta: { label: 'Vidite bazu znanja', href: '/baza-znanja' },
      }),
      kbList({ heading: 'Najnovija mišljenja', limit: 12 }),
      prose({
        heading: 'Zašto su anonimizovana',
        paragraphs: [
          'Pitanje je klijentovo, a ne naše. Objavljujemo ono što je od opšte koristi, bez imena, brojeva i detalja po kojima bi se firma prepoznala.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'predaja-portfelja',
    title: 'Predaja portfelja',
    seo: {
      description:
        'Za knjigovođe koji se povlače: predaja klijenata uz zadržavanje odnosa i uz pisani dogovor.',
    },
    blocks: [
      hero({
        heading: 'Predaja portfelja, uz dogovor koji stoji na papiru',
        lead: 'Ako se povlačite iz posla, klijenti ne moraju da ostanu bez knjigovođe preko noći. Preuzimamo portfelj uz prelazni period i uz Vaše uslove.',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
      features({
        heading: 'Kako to radimo',
        items: [
          {
            title: 'Prelazni period',
            text: 'Vi ostajete u kontaktu koliko je potrebno, da klijenti ne osete prekid.',
          },
          {
            title: 'Pisani dogovor',
            text: 'Uslovi predaje, naknada i rokovi stoje u ugovoru, ne u obećanju.',
          },
          {
            title: 'Bez pritiska na klijente',
            text: 'Klijent odlučuje sam. Ako ne želi da pređe, dobija svoju dokumentaciju.',
          },
        ],
      }),
      prose({
        paragraphs: [
          placeholder('Uslovi i naknada za predaju portfelja, potvrditi sa Veljkom pre objave.'),
        ],
        variant: 'callout',
      }),
      cta({
        heading: 'Razgovor počinje pisanim pitanjem',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
        variant: 'boxed',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'kalkulatori',
    title: 'Kalkulatori',
    seo: {
      description:
        'Kalkulatori za neto i bruto zaradu, paušalni porez, PDV prag i troškove prve godine. Bez prijave i bez ostavljanja e-adrese.',
    },
    blocks: [
      hero({
        heading: 'Kalkulatori koji rade bez prijave',
        lead: 'Svaki kalkulator kaže za koju godinu važe parametri i na čemu se zasniva rezultat. Link sa Vašim unosima možete sačuvati ili poslati.',
        primaryCta: { label: 'Neto u bruto', href: '/kalkulatori/neto-bruto' },
      }),
      features({
        heading: 'Šta možete da izračunate',
        items: [
          {
            title: 'Neto i bruto zarada',
            text: 'Koliko poslodavca košta zarada i koliko ostaje zaposlenom.',
            icon: 'calculator',
          },
          {
            title: 'Paušalni porez',
            text: 'Procena mesečne obaveze po delatnosti i opštini.',
            icon: 'calculator',
          },
          {
            title: 'Troškovi prve godine',
            text: 'Šta zaista odlazi u prvoj godini rada.',
            icon: 'calculator',
          },
          {
            title: 'PDV prag',
            text: 'Kada će Vas prihod dovesti do praga, po trenutnom tempu.',
            icon: 'calculator',
          },
          {
            title: 'Isplati li se dopunski rad',
            text: 'Poređenje sa firmom i bez nje, na godišnjem nivou.',
            icon: 'calculator',
          },
        ],
      }),
      prose({
        heading: 'Rezultat je procena, rešenje je ono što važi',
        paragraphs: [
          'Kalkulatori računaju po važećim parametrima i po pretpostavkama koje su ispisane ispod rezultata. Ako Vaš slučaj ima nešto posebno, procena se razlikuje od rešenja Poreske uprave.',
        ],
        variant: 'callout',
      }),
      cta({
        heading: 'Ako brojevi pokazuju da treba nešto da se menja',
        text: 'Popunite upitnik i dobijate odgovor za svoj slučaj, a ne opštu procenu.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'dokumenti',
    title: 'Dokumenti',
    seo: {
      description:
        'Obrasci, ugovori i kontrolne liste za male firme. Deo je otvoren, deo je za registrovane korisnike.',
    },
    blocks: [
      hero({
        heading: 'Obrasci i šabloni koje stvarno koristimo',
        lead: 'Svaki dokument ima opis, godinu za koju važi i kratko objašnjenje šta se popunjava. Ništa nije zaključano bez razloga.',
        primaryCta: { label: 'Vidite spisak', href: '#spisak' },
      }),
      documentList({
        heading: 'Svi dokumenti',
        variant: 'cards',
        source: 'category',
        category: '',
        limit: 24,
      }),
      prose({
        heading: 'Zašto su neki dokumenti zaključani',
        paragraphs: [
          'Obrasci su otvoreni. Kontrolne liste i materijali koji nose našu praksu su za pretplatnike baze znanja, zato što je u njima posao, a ne obrazac.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'petak-pitanja',
    title: 'Petak pitanja',
    blocks: [
      hero({
        heading: 'Petak pitanja: jedno pitanje čitaoca, svake nedelje',
        lead: 'Pitanja se primaju do četvrtka u podne. U petak izlazi odgovor, sa osnovom na koji se poziva. Bez imena i bez prepoznatljivih detalja.',
        primaryCta: { label: 'Pošaljite pitanje', href: '#pitanje' },
      }),
      form({
        heading: 'Vaše pitanje za petak',
        formKind: 'friday-question',
        whatHappensNext:
          'Ako pitanje bude izabrano, odgovor izlazi u petak na ovoj strani, bez Vašeg imena. Potvrdu prijema dobijate na e-adresu.',
      }),
      postList({
        heading: 'Arhiva',
        intro: 'Prethodna pitanja i odgovori, sa datumom i godinom za koju važe.',
        variant: 'series',
        series: refs.series['www/petak-pitanja'],
        count: 12,
      }),
    ],
  },

  {
    site: 'www',
    slug: 'open-source',
    title: 'Open source',
    seo: {
      description:
        'Besplatni i otvoreni alati koje preporučujemo malim firmama, sa jasnom granicom šta radimo a šta ne.',
    },
    blocks: [
      hero({
        heading: 'Otvoreni alati koje preporučujemo',
        lead: 'Mala firma ne mora da plaća sve. Ovde su alati koje koristimo ili preporučujemo, sa onim za šta su dobri i gde im je granica.',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
      features({
        heading: 'Preporuke',
        items: [
          {
            title: placeholder('naziv alata'),
            text: placeholder('za šta služi i gde mu je granica'),
          },
          {
            title: placeholder('naziv alata'),
            text: placeholder('za šta služi i gde mu je granica'),
          },
          {
            title: placeholder('naziv alata'),
            text: placeholder('za šta služi i gde mu je granica'),
          },
        ],
      }),
      prose({
        heading: 'Uvodimo, ali ne održavamo',
        paragraphs: [
          'Možemo da pomognemo da se alat uvede i podesi. Održavanje, nadogradnje i rezervne kopije ostaju na Vama ili na nekom kome to jeste posao. To kažemo unaprijed, da ne bi bilo nesporazuma kada nešto prestane da radi.',
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'tim',
    title: 'Tim',
    blocks: [
      hero({
        heading: 'Ko stoji za odgovorima',
        lead: 'Ime, zvanje i licenca stoje uz svaki odgovor. Nema anonimne podrške.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
      team({
        heading: 'Tim',
        people: [refs.authors['veljko']].filter(Boolean) as (string | number)[],
      }),
      prose({
        paragraphs: [
          placeholder(
            'Imena, zvanja i brojevi licenci ostalih članova tima, potvrditi pre objave.',
          ),
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'cenovnik',
    title: 'Cenovnik',
    seo: {
      description:
        'Cene knjigovodstva, osnivanja i konsaltinga, na jednom mestu, sa spiskom šta ulazi i šta ne ulazi.',
    },
    blocks: [
      hero({
        heading: 'Cene, na jednom mestu',
        lead: 'Bez „kontaktirajte nas za cenu“. Gde cena zavisi od obima, piše od čega zavisi i kako se meri.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
      pricing({
        heading: 'Knjigovodstvo',
        note: 'Cene su mesečne i bez PDV-a. Zaostala dokumentacija i kontrole se obračunavaju posebno, uz ponudu unapred.',
        plans: [
          {
            name: 'Paušalac',
            price: placeholder('cena'),
            period: 'mesečno',
            cta: { label: 'Upitnik', href: '/upitnik' },
          },
          {
            name: 'Preduzetnik sa knjigama',
            price: placeholder('cena'),
            period: 'mesečno',
            mostChosen: true,
            cta: { label: 'Upitnik', href: '/upitnik' },
          },
          {
            name: 'd.o.o.',
            price: placeholder('cena'),
            period: 'mesečno',
            cta: { label: 'Upitnik', href: '/upitnik' },
          },
        ],
      }),
      pricing({
        heading: 'Osnivanje i konsalting',
        variant: 'comparison',
        plans: [
          { name: 'Osnivanje, preduzetnik', price: placeholder('cena'), period: 'jednokratno' },
          { name: 'Osnivanje, d.o.o.', price: placeholder('cena'), period: 'jednokratno' },
          { name: 'Jedno pitanje', price: placeholder('cena'), period: 'po pitanju' },
          { name: 'Dijagnostika', price: placeholder('cena'), period: 'po obimu' },
        ],
      }),
      faq({
        heading: 'O cenama',
        items: [
          {
            question: 'Da li cena može da se promeni?',
            answer:
              'Može, ako se obim posla promeni. Pišemo Vam i čekamo Vašu pisanu potvrdu pre nego što se bilo šta promeni.',
          },
          {
            question: 'Da li ima ugovorne obaveze na godinu?',
            answer: placeholder('potvrditi uslove raskida'),
          },
          { question: 'Kako se plaća?', answer: placeholder('način i rok plaćanja, potvrditi') },
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'kontakt',
    title: 'Kontakt',
    seo: {
      description:
        'Pišite nam na office@konfirs.com. Odgovaramo pisano, radnim danom u roku od 24 sata.',
    },
    blocks: [
      hero({
        heading: 'Pišite nam',
        lead: 'Sve ide pisano, na office@konfirs.com. Ako Vam treba ponuda, upitnik je brži put: iz njega vidimo obim posla i odgovor je konkretan.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'office@konfirs.com', href: 'mailto:office@konfirs.com' },
      }),
      prose({ heading: 'Zašto nema telefona', paragraphs: NO_PHONE }),
      form({
        heading: 'Ili napišite ovde',
        formKind: 'contact',
        whatHappensNext: ANSWER_PROMISE,
      }),
    ],
  },

  {
    site: 'www',
    slug: 'pravno/privatnost',
    title: 'Politika privatnosti',
    seo: { description: 'Koje podatke prikupljamo, zašto, koliko ih čuvamo i koja su Vaša prava.' },
    blocks: [
      proseWithHeadings({
        sections: [
          {
            paragraphs: [
              placeholder(
                'Ceo tekst politike privatnosti mora da pregleda i potvrdi Veljko pre objave. Ispod je struktura sa onim što je tačno po pitanju tehnike.',
              ),
            ],
          },
          {
            heading: 'Koje podatke prikupljamo',
            paragraphs: [
              'Podatke koje sami unesete u obrasce: ime, e-adresu, naziv firme, PIB i tekst Vašeg pitanja, kao i dokumente koje priložite. Telefon ne tražimo i nemamo polje za njega.',
              'Tehničke podatke o poseti u anonimnom obliku, bez kolačića za praćenje i bez profilisanja.',
            ],
          },
          {
            heading: 'Zašto ih prikupljamo',
            paragraphs: [
              'Da bismo odgovorili na Vaš upit, pripremili ponudu i vodili knjige ako postanemo Vaš knjigovođa. Bez ovih podataka ne možemo da odgovorimo.',
            ],
          },
          {
            heading: 'Koliko ih čuvamo',
            paragraphs: [placeholder('rokovi čuvanja po vrsti podatka, potvrditi')],
          },
          {
            heading: 'Vaša prava',
            paragraphs: [
              'Možete da zatražite kopiju svojih podataka, ispravku ili brisanje. Ako imate nalog, izvoz podataka i zahtev za brisanje su dostupni na stranici Vašeg naloga.',
            ],
          },
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'pravno/uslovi',
    title: 'Uslovi korišćenja',
    blocks: [
      proseWithHeadings({
        sections: [
          {
            paragraphs: [
              placeholder(
                'Ceo tekst uslova korišćenja mora da pregleda i potvrdi Veljko pre objave.',
              ),
            ],
          },
          {
            heading: 'Šta sajt jeste',
            paragraphs: [
              'Sadržaj na sajtu, uključujući kalkulatore i tekstove, je informativan. Ne predstavlja poreski ni pravni savet za Vaš konkretan slučaj i ne zamenjuje rešenje nadležnog organa.',
            ],
          },
          {
            heading: 'Saradnja',
            paragraphs: [
              'Obaveze nastaju iz pisane ponude koju prihvatite, a ne iz sadržaja na sajtu.',
            ],
          },
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'pravno/kolacici',
    title: 'Kolačići',
    blocks: [
      proseWithHeadings({
        sections: [
          {
            paragraphs: [
              'Ne koristimo kolačiće za praćenje i ne postavljamo ih za oglašavanje. Zato nema ni prozora za pristanak.',
            ],
          },
          {
            heading: 'Šta koristimo',
            paragraphs: [
              'Kolačić koji pamti da li čitate latinicom ili ćirilicom, i kolačić prijave, ako imate nalog. Oba su neophodna da bi sajt radio kako ste ga podesili.',
            ],
          },
          {
            heading: 'Merenje poseta',
            paragraphs: [
              'Posete merimo anonimno, bez kolačića i bez podataka po kojima bi se posetilac mogao prepoznati.',
            ],
          },
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'za-strance',
    title: 'Za strance',
    en: {
      slug: 'for-foreigners',
      title: 'For foreigners',
      blocks: [
        hero({
          heading: 'Accounting in Serbia, in writing, in English',
          lead: 'Company formation, bookkeeping and tax filings for foreign owners. Everything is written, so you always have the answer on record.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'Write to us', href: 'mailto:office@konfirs.com' },
        }),
        features({
          heading: 'What we do for foreign owners',
          items: [
            {
              title: 'Company formation',
              text: 'Entity choice, registration, tax status and the first invoice.',
              icon: 'check',
            },
            {
              title: 'Bookkeeping and filings',
              text: 'Monthly filings on time, with one price agreed in advance.',
              icon: 'calendar',
            },
            {
              title: 'Written answers',
              text: 'We answer in writing, on working days, within 24 hours.',
              icon: 'mail',
            },
          ],
        }),
        steps({
          heading: 'How we start',
          variant: 'numbered',
          items: [
            {
              title: 'Questionnaire',
              text: 'Five steps, about ten minutes. Attach a trial balance if you have one.',
            },
            {
              title: 'Review',
              text: 'We tell you what is there and what is missing, before we quote.',
            },
            { title: 'Offer', text: 'One price, with what is included and what is not.' },
          ],
        }),
        prose({
          heading: 'Why there is no telephone number',
          paragraphs: [
            'A tax answer deserves to be on record. A phone call leaves nothing behind. Everything goes in writing: your question and our answer.',
          ],
          variant: 'callout',
        }),
      ],
    },
    blocks: [
      hero({
        heading: 'Knjigovodstvo za strane vlasnike',
        lead: 'Osnivanje, knjige i prijave za firme sa stranim vlasnikom. Komunikacija ide na engleskom, pisano.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'English version', href: '/en/for-foreigners' },
      }),
      prose({
        paragraphs: [
          'Strani vlasnik najčešće ima tri pitanja: koji oblik firme, kako se izvlači profit i šta se plaća mesečno. Na sva tri odgovaramo pisano, sa brojevima.',
        ],
      }),
    ],
  },

  {
    site: 'www',
    slug: 'baza-znanja',
    title: 'Baza znanja',
    seo: {
      description:
        'Arhiva mišljenja, rešenja i prakse, sa objašnjenjem šta svaki unos menja u praksi. Sažeci su otvoreni.',
    },
    blocks: [
      hero({
        heading: 'Baza znanja: mišljenja i rešenja, sa primenom',
        lead: 'Svaki unos ima izvor, datum i objašnjenje šta menja u praksi. Sažetak je otvoren, tekst je za pretplatnike.',
        primaryCta: { label: 'Vidite pretplatu', href: '/nalog/pretplata' },
        secondaryCta: { label: 'Pretražite bazu', href: '/pretraga' },
      }),
      kbList({ heading: 'Najnoviji unosi', limit: 12 }),
      pricing({
        heading: 'Pretplata',
        intro: 'Otkazuje se u svakom trenutku. Bez automatskog obnavljanja bez Vaše potvrde.',
        plans: [
          {
            name: 'Mesečno',
            price: placeholder('cena'),
            period: 'mesečno',
            includes: ['Cela arhiva', 'Objašnjenje uz svaki unos', 'Dokumenti za pretplatnike'],
            cta: { label: 'Pretplatite se', href: '/nalog/pretplata' },
          },
          {
            name: 'Godišnje',
            price: placeholder('cena'),
            period: 'godišnje',
            includes: ['Sve iz mesečne pretplate', 'Jedna pro forma za celu godinu'],
            cta: { label: 'Pretplatite se', href: '/nalog/pretplata' },
            mostChosen: true,
          },
        ],
      }),
      stats({
        heading: 'Šta je unutra',
        items: [
          { value: placeholder('broj'), label: 'mišljenja i rešenja' },
          { value: placeholder('broj'), label: 'tema' },
          { value: placeholder('broj'), label: 'dokumenata za pretplatnike' },
        ],
      }),
    ],
  },

  {
    site: 'www',
    // The interactive chooser is a code route; until it exists this document
    // answers the same question with a comparison an editor can keep current.
    slug: 'pausal-ili-doo',
    title: 'Paušal ili d.o.o.',
    seo: {
      description:
        'Razlika između paušala, knjiga i d.o.o., u jednoj tabeli, sa onim na čemu se odluka zaista lomi.',
    },
    blocks: [
      hero({
        heading: 'Paušal, knjige ili d.o.o.?',
        lead: 'Odluka se lomi na troškovima i na odgovornosti, a ne na tome šta je uobičajeno. Ispod je razlika u jednoj tabeli.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Izračunajte paušal', href: '/kalkulatori/pausalni-porez' },
      }),
      comparison({
        heading: 'Razlika u jednoj tabeli',
        columns: [
          { label: 'Paušal', highlighted: false },
          { label: 'Preduzetnik sa knjigama' },
          { label: 'd.o.o.', highlighted: false },
        ],
        variant: 'multiColumn',
        rows: [
          {
            label: 'Porez se plaća na',
            cells: [
              { value: 'propisanu osnovicu' },
              { value: 'razliku prihoda i troškova' },
              { value: 'dobit firme' },
            ],
          },
          {
            label: 'Knjige',
            cells: [
              { value: 'ne vode se', tone: 'good' },
              { value: 'vode se' },
              { value: 'vode se, dvojno' },
            ],
          },
          {
            label: 'Odgovornost',
            cells: [
              { value: 'celom imovinom', tone: 'bad' },
              { value: 'celom imovinom', tone: 'bad' },
              { value: 'ograničena na kapital', tone: 'good' },
            ],
          },
          {
            label: 'Limit prihoda',
            cells: [{ value: placeholder('iznos') }, { value: 'nema' }, { value: 'nema' }],
          },
        ],
        note: placeholder('datum poslednje provere tabele'),
      }),
    ],
  },
];
