import { placeholder } from '../helpers';
import {
  assetSection,
  calculator,
  ctaPanel,
  documentList,
  factorList,
  faq,
  form,
  heroBand,
  kbList,
  peopleSection,
  postList,
  productBand,
  proof,
  prose,
  proseWithHeadings,
  stats,
  stepLine,
  timelineCards,
  valueCards,
} from '../blocks';
import { siteOrigin } from '@/lib/site';
import type { PageBuilder } from './types';

/**
 * konfirs.com: the accounting practice. Every page here exists to cause one
 * behaviour, and the primary action on each is the questionnaire unless the
 * page is about something else entirely.
 *
 * The copy of the home page and of Računovodstvo is the copy on the design
 * boards, word for word. The rest is written for the shape of the page, in
 * Serbian, in the formal register. Nothing in it promises a price, a
 * deadline or a number that has not been confirmed.
 *
 * There is no price list here and no page that carries one: Konfirs prices
 * each client after the questionnaire, and the only public price list on the
 * platform is Liro Business Apps.
 */

const ANSWER_PROMISE = 'Odgovaramo pisano, na Vašu e-adresu, radnim danom u roku od 24 sata.';

const NO_PHONE = [
  'Nemamo telefon i to je odluka, ne nedostatak.',
  'Poresko pitanje zaslužuje odgovor koji može da se sačuva, pošalje dalje i pročita ponovo kroz godinu. Telefonski razgovor ne ostavlja ništa od toga. Zato se sve piše: Vaše pitanje i naš odgovor.',
];

/** The Liro site, so a link out of konfirs.com works in development too. */
const LIRO = siteOrigin('liro');

export const wwwPages: PageBuilder = (refs) => [
  {
    site: 'www',
    slug: 'pocetna',
    title: 'Računovodstvo sa aplikacijom uz uslugu',
    seo: {
      title: 'Konfirs, računovodstvo za privredna društva',
      description:
        'Vodimo računovodstvo, zarade i prijave. Uz uslugu dobijate Liro Business Apps, aplikaciju u kojoj fakturu odobrite jednim dodirom.',
    },
    blocks: [
      heroBand({
        label: 'Računovodstvo za privredna društva',
        heading: 'Vaše knjige su uredne. I to vidite u svakom trenutku.',
        lead: 'Vodimo računovodstvo, zarade i prijave. Uz uslugu dobijate Liro Business Apps, aplikaciju u kojoj svaku fakturu odobrite jednim dodirom. Sve ostalo radimo mi.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Kako radimo', href: '/racunovodstvo' },
        reassurance: `Tri minuta, uz bruto bilans ako ga imate. ${ANSWER_PROMISE}`,
        asset: 'HERO-01',
      }),
      valueCards({
        heading: 'Zašto Konfirs',
        columns: '3',
        items: [
          {
            asset: 'EKRAN-W01',
            title: 'Liro Business Apps je besplatan uz uslugu',
            text: 'Telefon, tablet, računar. Fakturu odobrite jednim dodirom i platite iz aplikacije, povezane sa bankom.',
          },
          {
            asset: 'EKRAN-W02',
            title: 'Kancelarija otvorena 24/7',
            text: 'Dokumenti, rokovi i status svake stavke, kad god Vama treba. Bez čekanja na odgovor da biste znali gde ste.',
          },
          {
            asset: 'LINIJA-W01',
            title: 'Prelazak preuzimamo mi',
            text: 'Starog knjigovođu kontaktiramo mi. Ništa se ne briše dok Vi ne potvrdite.',
          },
        ],
      }),
      productBand({
        heading: 'Cela firma na jednom mestu.',
        lead: 'Fakture, plaćanja, zarade i dokumenti, na telefonu i računaru. Klijentima Konfirsa uz uslugu, besplatno. Može i sa Vašim knjigovođom.',
        cta: { label: 'Upoznajte Liro Business Apps', href: LIRO },
        asset: 'EKRAN-L02',
      }),
      peopleSection({
        eyebrow: 'Ko vodi Vaše knjige',
        heading: 'Ovlašćeni računovođe, sa imenom i licencom.',
        intro:
          'Svaka firma ima svog računovođu koji zna njene brojeve. Pišete jednoj osobi, a odgovor dobijate pisano, radnim danom u roku od 24 sata.',
        asset: 'FOTO-01',
        people: [
          {
            key: 'glavni',
            name: placeholder('IME PREZIME'),
            role: 'Glavni računovođa, ovlašćeni računovođa',
          },
          { key: 'knjigovodja', name: placeholder('IME PREZIME'), role: 'Knjigovođa' },
        ],
      }),
      postList({
        heading: 'Iz bloga',
        intro: 'Tekstovi sa datumom, autorom i godinom za koju važe.',
        count: 3,
      }),
      ctaPanel({
        heading: 'Pošaljite bruto bilans, dobijte ponudu za 24 sata.',
        lead: 'Bez poziva i bez obaveze. Odgovaramo pisano, na Vašu e-adresu.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'racunovodstvo',
    title: 'Računovodstvo',
    seo: {
      description:
        'Računovodstvo za privredna društva: knjige, PDV, zarade i završni račun, sa aplikacijom Liro Business Apps uz uslugu. Ponuda se pravi po obimu posla.',
    },
    blocks: [
      heroBand({
        label: 'Računovodstvo',
        heading: 'Računovodstvo za privredna društva, sa aplikacijom uz uslugu.',
        lead: 'Vodimo knjige, PDV, zarade i završni račun. Vi u Liro Business Apps samo odobrite fakturu i platite, a sve ostalo vidite kad god poželite.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Kako izgleda jedan mesec', href: '#mesec' },
      }),
      timelineCards({
        anchor: 'mesec',
        eyebrow: 'Jedan mesec sa Konfirsom',
        heading: 'Vi dodirnete dva puta. Sve ostalo je naše.',
        items: [
          {
            asset: 'EKRAN-W03',
            when: 'Svaki dan',
            who: 'Vi',
            tone: 'you',
            title: 'Stigne faktura',
            text: 'Vidite je na telefonu, u Liro Business Apps, i odobrite jednim dodirom. Platite iz aplikacije.',
          },
          {
            asset: 'DOK-W01',
            when: 'Tokom meseca',
            who: 'Konfirs',
            title: 'Knjižimo sve',
            text: 'Fakture, izvode i blagajnu knjižimo bez Vašeg traženja i slanja.',
          },
          {
            asset: 'EKRAN-W04',
            when: 'Do 15.',
            who: 'Konfirs',
            title: 'PDV i prijave',
            text: 'Prijave su spremne i predate pre roka. Status vidite u Liro Business Apps.',
          },
          {
            asset: 'EKRAN-W05',
            when: 'Pred isplatu',
            who: 'Vi',
            tone: 'you',
            title: 'Potvrdite plate',
            text: 'Obračun je gotov dva dana ranije. Vi ga samo potvrdite u Liro Business Apps.',
          },
        ],
      }),
      factorList({
        eyebrow: 'Ponuda po meri',
        heading: 'Svaka firma je drugačija, pa je i ponuda.',
        intro:
          'Posle upitnika računovođa pregleda Vaš bruto bilans i šalje pisanu ponudu, radnim danom u roku od 24 sata. Za svaki posao van redovnog vođenja knjiga ponudu sa obimom i cenom dobijate pre početka.',
        cta: { label: 'Zatražite ponudu', href: '/upitnik' },
        listHeading: 'Šta gledamo kad pravimo ponudu',
        items: [
          {
            title: 'Obim dokumenata',
            text: 'Koliko faktura, izvoda i naloga mesečno prolazi kroz knjige.',
          },
          { title: 'Zaposleni', text: 'Broj zaposlenih, smene, putni nalozi i bolovanja.' },
          { title: 'Složenost', text: 'Uvoz i izvoz, više delatnosti, magacin, povezana lica.' },
        ],
      }),
      stepLine({
        eyebrow: 'Kako počinjemo',
        heading: 'Od upitnika do prvog meseca, bez Vašeg truda.',
        items: [
          {
            title: 'Upitnik i bruto bilans',
            text: 'Tri minuta. Uz bruto bilans dobijate tačnu ponudu, bez nagađanja.',
          },
          {
            title: 'Pisana ponuda u 24 sata',
            text: 'Paket, cena i šta je uključeno. Ugovor potpisujete elektronski.',
          },
          {
            title: 'Preuzimanje i nalog u Liro Business Apps',
            text: 'Starog knjigovođu kontaktiramo mi. Ništa se ne briše dok Vi ne potvrdite.',
          },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Može li prelazak usred godine?',
            answer:
              'Može, to je uobičajeno. Preuzimamo stanje od dana prelaska i dogovaramo predaju sa prethodnim knjigovođom.',
          },
          {
            question: 'Da li moram da koristim Liro Business Apps?',
            answer:
              'Ne morate. Liro Business Apps ide uz uslugu i besplatan je, ali knjige vodimo i ako dokumentaciju šaljete na e-adresu.',
          },
          {
            question: 'Kako Vas kontaktiram kad imam pitanje?',
            answer: `Pišete svom računovođi, iz Liro Business Apps ili na e-adresu. ${ANSWER_PROMISE} Telefon nemamo, da bi svaki odgovor ostao zapisan.`,
          },
          {
            question: 'Kako se formira cena?',
            answer:
              'Po obimu dokumenata, broju zaposlenih i složenosti poslovanja. Cenu dobijate pisano, pre nego što počnemo, i ne menja se bez Vaše pisane potvrde.',
          },
          {
            question: 'Radite li sa preduzetnicima?',
            answer: placeholder('potvrditi: da li se primaju preduzetnici i pod kojim uslovima'),
          },
        ],
      }),
      proof({
        heading: 'Šta kažu klijenti',
        testimonials: [refs.testimonials['www']].filter(Boolean) as (string | number)[],
      }),
      ctaPanel({
        heading: 'Pošaljite bruto bilans, dobijte ponudu za 24 sata.',
        lead: 'Bez poziva i bez obaveze. Odgovaramo pisano, na Vašu e-adresu.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'administracija',
    title: 'Administracija',
    seo: {
      description:
        'Osnivanje firme, registracije i prijave, kadrovska evidencija i papirologija koja ide uz poslovanje. Sve pisano, sa rokom koji se zna.',
    },
    blocks: [
      heroBand({
        label: 'Administracija',
        heading: 'Papirologija koja ide uz firmu, bez Vašeg trčanja po šalterima.',
        lead: 'Osnivanje firme, promene u APR-u, prijave i odjave zaposlenih, kadrovska evidencija i odluke koje firma mora da ima. Radimo mi, Vi potpisujete.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Paušal ili d.o.o.?', href: '/pausal-ili-doo' },
        reassurance: ANSWER_PROMISE,
      }),
      valueCards({
        heading: 'Šta radimo',
        columns: '3',
        items: [
          {
            title: 'Osnivanje i promene',
            text: 'Osnivački akt, registracija u APR-u, PIB i poreski status. Promene podataka i delatnosti kasnije.',
          },
          {
            title: 'Zaposleni',
            text: 'Prijave i odjave, ugovori, rešenja o odmoru i evidencija koju inspekcija traži.',
          },
          {
            title: 'Odluke i akti',
            text: 'Odluke koje firma mora da ima, pripremljene za potpis, sa objašnjenjem čemu služe.',
          },
        ],
      }),
      assetSection({
        eyebrow: 'Osnivanje firme',
        heading: 'Od odluke o obliku do rešenja iz APR-a.',
        intro:
          'Oblik i poreski status određuju šta plaćate godinama. Zato prvo razgovaramo o tome šta planirate, a tek onda registrujemo.',
        asset: 'DOK-W02',
        side: 'right',
        bullets: [
          'Izbor oblika, sa brojevima za Vaš slučaj',
          'Osnivački akt, odluke i prijave',
          'Registracija u APR-u i prijava poreskog statusa',
          'Otvaranje računa i prvi izlazni dokument',
        ],
        cta: { label: 'Vidite ceo postupak', href: '/osnivanje-firme' },
      }),
      calculator({
        heading: 'Koliko košta prva godina',
        intro:
          'Osnivanje je najmanji trošak. Kalkulator pokazuje i ono što se ponavlja svakog meseca.',
        calculator: refs.calculators['troskovi-prve-godine'] as string | number,
        variant: 'linked',
      }),
      assetSection({
        eyebrow: 'Kako radimo',
        heading: 'Svaki posao ima rok i pisanu potvrdu.',
        intro:
          'Kažemo šta nam treba od Vas, do kada, i šta se dešava posle. Ako nešto ne stigne na vreme, javljamo pre roka, a ne posle njega.',
        asset: 'FOTO-03',
        side: 'left',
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
      ctaPanel({
        heading: 'Recite šta Vam treba, dobijate rok i cenu pisano.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting',
    title: 'Konsalting',
    seo: {
      description:
        'Konsalting za srednje i velike firme. Svaki posao dobija pisanu ponudu sa obimom i cenom pre nego što se počne.',
    },
    blocks: [
      heroBand({
        label: 'Konsalting',
        heading: 'Jedna odluka, razrađena sa brojevima.',
        lead: 'Oblik firme, zapošljavanje, ulazak u PDV, poreski tretman posla koji tek počinje. Odgovor dobijate pisano, sa izvorima i sa onim što bi ga moglo oboriti.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/konsalting/jedno-pitanje' },
        secondaryCta: { label: 'Dijagnostika', href: '/konsalting/dijagnostika' },
        reassurance: 'Za srednje i velike firme. Svaki posao dobija ponudu pre početka.',
      }),
      assetSection({
        eyebrow: 'Kako izgleda odgovor',
        heading: 'Zaključak na vrhu, izvori ispod.',
        intro:
          'Mišljenje počinje odgovorom, a ne uvodom. Ispod stoje podaci na kojima se zasniva, propis na koji se poziva i ono što bi zaključak promenilo.',
        asset: 'DOK-W03',
        side: 'right',
        bullets: [
          'Pisana ponuda sa obimom i cenom pre nego što počnemo',
          'Zaključak, pa obrazloženje, pa izvori',
          'Šta bi oborilo zaključak, napisano u istom dokumentu',
        ],
      }),
      valueCards({
        heading: 'Teme na kojima radimo',
        columns: '2',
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
      kbList({
        heading: 'Iz baze znanja',
        intro:
          'Mišljenja i rešenja, sa objašnjenjem šta menjaju u praksi. Sažetak je otvoren, tekst je za pretplatnike.',
        limit: 4,
      }),
      assetSection({
        eyebrow: 'Kada je pitanje računsko',
        heading: 'Oblik firme je pitanje propisa. Zaliha i raspored su pitanje računa.',
        intro:
          'Za odluke koje se rešavaju modelom, a ne propisom, postoji Konfirs Intelligence: raspored ljudi, nivo zaliha, cena i elastičnost, isplativost ulaganja kroz scenarije. Tamo je i usluga u kojoj posao finansijskog direktora radimo mi.',
        bullets: [
          'Operaciona istraživanja, statistika i simulacija',
          'Model ostaje Vaš i može ponovo da se pusti',
          'Finansijski direktor, mesečno i pisano',
        ],
        cta: { label: 'Konfirs Intelligence', href: 'https://intelligence.konfirs.com' },
        side: 'left',
      }),
      ctaPanel({
        heading: 'Postavite pitanje',
        lead: 'Jedno pitanje, sa podacima koje imate. Odgovor je pisan i ima izvore.',
        cta: { label: 'Postavite jedno pitanje', href: '/konsalting/jedno-pitanje' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'konsalting/dijagnostika',
    title: 'Dijagnostika',
    blocks: [
      heroBand({
        label: 'Konsalting',
        heading: 'Dijagnostika: gde firma gubi novac i gde nosi rizik.',
        lead: 'Pregled knjiga, ugovora i prijava, sa pisanim nalazom. Namenjeno firmi koja radi, ali ne zna gde stoji.',
        primaryCta: { label: 'Zatražite dijagnostiku', href: '#prijava' },
      }),
      stepLine({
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
        anchor: 'prijava',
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
      heroBand({
        label: 'Konsalting',
        heading: 'Jedno pitanje, ceo odgovor.',
        lead: 'Postavljate jedno poslovno ili poresko pitanje. Dobijate pisani odgovor sa podacima, metodom, izvorima i sa onim što bi ga oborilo.',
        primaryCta: { label: 'Postavite pitanje', href: '#pitanje' },
      }),
      valueCards({
        heading: 'Kako da pitanje bude upotrebljivo',
        columns: '3',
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
        anchor: 'pitanje',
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
      heroBand({
        label: 'Konsalting',
        heading: 'Mišljenja iz prakse, anonimizovana.',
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
    slug: 'znanje',
    title: 'Znanje',
    seo: {
      description:
        'Blog, kalkulatori, gotovi dokumenti i baza znanja. Otvoreno koliko god može, bez ostavljanja e-adrese.',
    },
    blocks: [
      heroBand({
        label: 'Znanje',
        heading: 'Ono što znamo stoji napisano, i pre nego što postanete klijent.',
        lead: 'Tekstovi sa datumom i godinom za koju važe, kalkulatori koji rade bez prijave, gotovi dokumenti za preuzimanje i arhiva mišljenja.',
        primaryCta: { label: 'Otvorite kalkulatore', href: '/kalkulatori' },
        secondaryCta: { label: 'Pročitajte blog', href: '/blog' },
      }),
      valueCards({
        heading: 'Šta ima ovde',
        columns: '4',
        items: [
          { title: 'Blog', text: 'Tekstovi sa datumom, autorom i godinom za koju važe.' },
          {
            title: 'Kalkulatori',
            text: 'Zarada, paušalni porez, PDV prag i troškovi prve godine. Bez prijave.',
          },
          {
            title: 'Dokumenti',
            text: 'Odluke, ugovori i kontrolne liste, spremni za popunjavanje.',
          },
          {
            title: 'Baza znanja',
            text: 'Mišljenja i rešenja, sa objašnjenjem šta menjaju u praksi.',
          },
        ],
        note: 'Kursevi i obuke idu na Konfirs akademiju, kada bude spremna.',
      }),
      postList({
        heading: 'Najnovije sa bloga',
        count: 3,
      }),
      documentList({
        heading: 'Dokumenti za preuzimanje',
        variant: 'cards',
        chooseBy: 'category',
        category: '',
        limit: 6,
      }),
      assetSection({
        eyebrow: 'Kako nastaju',
        heading: 'Pišemo ono što radimo svakog dana.',
        intro:
          'Svaki tekst i svaki dokument nastaje iz posla, a ne iz ključnih reči. Zato uz svaki stoji datum, godina za koju važi i ime osobe koja ga potpisuje.',
        asset: 'FOTO-03',
        side: 'right',
      }),
      ctaPanel({
        heading: 'Ako brojevi pokazuju da nešto treba da se menja',
        lead: 'Popunite upitnik i dobijate odgovor za svoj slučaj, a ne opštu procenu.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'osnivanje-firme',
    title: 'Osnivanje firme',
    seo: {
      description:
        'Od odluke o obliku do PIB-a i prvog računa. Rokovi, spisak šta Vam treba i ponuda pre početka.',
    },
    blocks: [
      heroBand({
        label: 'Administracija',
        heading: 'Osnivanje firme, od odluke do prvog računa.',
        lead: 'Oblik i poreski status određuju šta plaćate godinama. Zato prvo razgovaramo o tome šta planirate, a onda registrujemo.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Paušal ili d.o.o.?', href: '/pausal-ili-doo' },
      }),
      stepLine({
        heading: 'Kako to izgleda',
        items: [
          {
            title: 'Odluka o obliku',
            text: 'Paušal, preduzetnik sa knjigama ili d.o.o., sa brojevima za Vaš slučaj.',
          },
          {
            title: 'Dokumentacija',
            text: 'Pripremimo osnivački akt, odluke i prijave. Vi potpisujete.',
          },
          { title: 'Registracija u APR', text: 'Prijava, PIB i prijava poreskog statusa.' },
          { title: 'Banka i prvi račun', text: 'Otvaranje računa i prvi izlazni dokument.' },
        ],
      }),
      calculator({
        heading: 'Koliko košta prva godina',
        intro:
          'Osnivanje je najmanji trošak. Kalkulator pokazuje i ono što se ponavlja svakog meseca.',
        calculator: refs.calculators['troskovi-prve-godine'] as string | number,
      }),
      documentList({
        heading: 'Dokumenti koji Vam trebaju',
        chooseBy: 'category',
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
            question: 'Šta posle registracije?',
            answer:
              'Prijava poreskog statusa, otvaranje računa i prvi izlazni dokument. Sve to radimo zajedno sa Vama, po spisku koji dobijate unapred.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Recite šta planirate, dobijate oblik i rok pisano.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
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
      heroBand({
        label: 'Prelazak',
        heading: 'Prelazak kod nas, bez prekida u rokovima.',
        lead: 'Pošaljite bruto bilans i zadnje prijave. Pregledamo ih besplatno, kažemo Vam u kakvom su stanju knjige, i tek onda pričamo o saradnji.',
        primaryCta: { label: 'Pošaljite knjige na pregled', href: '#pregled' },
        secondaryCta: { label: 'Kako radimo', href: '/racunovodstvo' },
      }),
      valueCards({
        heading: 'Šta pregled pokazuje',
        columns: '3',
        items: [
          {
            title: 'Stanje knjiga',
            text: 'Da li su knjige ažurne i da li se stanja poklapaju sa prijavama.',
          },
          {
            title: 'Rizike',
            text: 'Šta bi na kontroli bilo problem i šta se može ispraviti unapred.',
          },
          {
            title: 'Obim posla',
            text: 'Koliko dokumenata mesečno zaista ima, pa da ponuda bude tačna.',
          },
        ],
      }),
      stepLine({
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
        ],
      }),
      form({
        anchor: 'pregled',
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
    slug: 'predaja-portfelja',
    title: 'Predaja portfelja',
    seo: {
      description:
        'Za knjigovođe koji se povlače: predaja klijenata uz zadržavanje odnosa i uz pisani dogovor.',
    },
    blocks: [
      heroBand({
        label: 'Za knjigovođe',
        heading: 'Predaja portfelja, uz dogovor koji stoji na papiru.',
        lead: 'Ako se povlačite iz posla, klijenti ne moraju da ostanu bez knjigovođe preko noći. Preuzimamo portfelj uz prelazni period i uz Vaše uslove.',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
      valueCards({
        heading: 'Kako to radimo',
        columns: '3',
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
      ctaPanel({
        heading: 'Razgovor počinje pisanim pitanjem',
        cta: { label: 'Pišite nam', href: '/kontakt' },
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
      heroBand({
        label: 'Znanje',
        heading: 'Kalkulatori koji rade bez prijave.',
        lead: 'Svaki kalkulator kaže za koju godinu važe parametri i na čemu se zasniva rezultat. Link sa Vašim unosima možete sačuvati ili poslati.',
        primaryCta: { label: 'Neto u bruto', href: '/kalkulatori/neto-bruto' },
      }),
      valueCards({
        heading: 'Šta možete da izračunate',
        columns: '3',
        items: [
          {
            title: 'Neto i bruto zarada',
            text: 'Koliko poslodavca košta zarada i koliko ostaje zaposlenom.',
          },
          { title: 'Paušalni porez', text: 'Procena mesečne obaveze po delatnosti i opštini.' },
          { title: 'Troškovi prve godine', text: 'Šta zaista odlazi u prvoj godini rada.' },
        ],
      }),
      prose({
        heading: 'Rezultat je procena, rešenje je ono što važi',
        paragraphs: [
          'Kalkulatori računaju po važećim parametrima i po pretpostavkama koje su ispisane ispod rezultata. Ako Vaš slučaj ima nešto posebno, procena se razlikuje od rešenja Poreske uprave.',
        ],
        variant: 'callout',
      }),
      ctaPanel({
        heading: 'Ako brojevi pokazuju da treba nešto da se menja',
        lead: 'Popunite upitnik i dobijate odgovor za svoj slučaj, a ne opštu procenu.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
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
      heroBand({
        label: 'Znanje',
        heading: 'Obrasci i šabloni koje stvarno koristimo.',
        lead: 'Svaki dokument ima opis, godinu za koju važi i kratko objašnjenje šta se popunjava. Ništa nije zaključano bez razloga.',
        primaryCta: { label: 'Vidite spisak', href: '#spisak' },
      }),
      documentList({
        anchor: 'spisak',
        heading: 'Svi dokumenti',
        variant: 'cards',
        chooseBy: 'category',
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
      heroBand({
        label: 'Znanje',
        heading: 'Petak pitanja: jedno pitanje čitaoca, svake nedelje.',
        lead: 'Pitanja se primaju do četvrtka u podne. U petak izlazi odgovor, sa osnovom na koji se poziva. Bez imena i bez prepoznatljivih detalja.',
        primaryCta: { label: 'Pošaljite pitanje', href: '#pitanje' },
      }),
      form({
        anchor: 'pitanje',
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
      heroBand({
        label: 'Znanje',
        heading: 'Otvoreni alati koje preporučujemo.',
        lead: 'Mala firma ne mora da plaća sve. Ovde su alati koje koristimo ili preporučujemo, sa onim za šta su dobri i gde im je granica.',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
      valueCards({
        heading: 'Preporuke',
        columns: '3',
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
          'Možemo da pomognemo da se alat uvede i podesi. Održavanje, nadogradnje i rezervne kopije ostaju na Vama ili na nekom kome to jeste posao. To kažemo unapred, da ne bi bilo nesporazuma kada nešto prestane da radi.',
        ],
        variant: 'callout',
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
      heroBand({
        heading: 'Pišite nam.',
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
        heroBand({
          label: 'For foreign owners',
          heading: 'Accounting in Serbia, in writing, in English.',
          lead: 'Company formation, bookkeeping and tax filings for foreign owners. Everything is written, so you always have the answer on record.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'Write to us', href: 'mailto:office@konfirs.com' },
        }),
        valueCards({
          heading: 'What we do for foreign owners',
          columns: '3',
          items: [
            {
              title: 'Company formation',
              text: 'Entity choice, registration, tax status and the first invoice.',
            },
            {
              title: 'Bookkeeping and filings',
              text: 'Monthly filings on time, with one price agreed in advance.',
            },
            {
              title: 'Written answers',
              text: 'We answer in writing, on working days, within 24 hours.',
            },
          ],
        }),
        stepLine({
          heading: 'How we start',
          items: [
            {
              title: 'Questionnaire',
              text: 'Three minutes. Attach a trial balance if you have one.',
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
      heroBand({
        label: 'Za strane vlasnike',
        heading: 'Računovodstvo za strane vlasnike.',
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
      heroBand({
        label: 'Znanje',
        heading: 'Baza znanja: mišljenja i rešenja, sa primenom.',
        lead: 'Svaki unos ima izvor, datum i objašnjenje šta menja u praksi. Sažetak je otvoren, tekst je za pretplatnike.',
        primaryCta: { label: 'Vidite pretplatu', href: '/nalog/pretplata' },
        secondaryCta: { label: 'Pretražite bazu', href: '/pretraga' },
      }),
      kbList({ heading: 'Najnoviji unosi', limit: 12 }),
      stats({
        heading: 'Šta je unutra',
        items: [
          { value: placeholder('broj'), label: 'mišljenja i rešenja' },
          { value: placeholder('broj'), label: 'tema' },
          { value: placeholder('broj'), label: 'dokumenata za pretplatnike' },
        ],
      }),
      ctaPanel({
        heading: 'Pretplata na bazu znanja',
        lead: 'Otkazuje se u svakom trenutku. Bez automatskog obnavljanja bez Vaše potvrde.',
        cta: { label: 'Vidite pretplatu', href: '/nalog/pretplata' },
      }),
    ],
  },
];
