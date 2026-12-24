import { DRAFT_NOTE, LIKVIDACIJA } from '../drafts';
import { VELJKO, signedByConsultant } from '@/lib/people';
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
  historyLine,
  companyFacts,
  teamSection,
  kbList,
  library,
  postList,
  processLine,
  programList,
  productBand,
  proof,
  prose,
  proseWithHeadings,
  quietBanner,
  servicePricesBlock,
  stepLine,
  timelineCards,
  touchDemo,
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

const ANSWER_PROMISE = 'Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.';

/**
 * The note on a page whose process copy was written to carry it until
 * Veljko writes his own. It is a sidebar field in the admin and reaches no
 * visitor: the text on the page is usable, it simply has not been confirmed
 * by the person who signs it.
 */
const REVIEW_PROCESS =
  'Tok posla po nedeljama i rečenica o ceni su napisani uz ovu rundu. Pročitati i potvrditi pre nego što se smatraju gotovim.';

/** The Liro site, so a link out of konfirs.com works in development too. */
const LIRO = siteOrigin('liro');

/**
 * The history on O nama: the four drawings, in the order it happened. The
 * years, the titles and the sentences are Veljko's, and an entry is not
 * shown until its year and title are written.
 */
export const ABOUT_HISTORY = {
  sr: historyLine({
    eyebrow: 'Otkad',
    heading: 'Kako smo stigli dovde.',
    intro: 'Godine i ono što se u njima desilo.',
    entries: ['SLIKA-O02', 'SLIKA-O03', 'SLIKA-O04', 'SLIKA-O05'].map((asset) => ({
      when: placeholder('godina'),
      title: placeholder('šta se te godine desilo'),
      text: placeholder('dve rečenice o tome'),
      asset,
    })),
  }),
  en: historyLine({
    eyebrow: 'Since when',
    heading: 'How we got here.',
    intro: 'The years, and what happened in them.',
    entries: ['SLIKA-O02', 'SLIKA-O03', 'SLIKA-O04', 'SLIKA-O05'].map((asset) => ({
      when: placeholder('the year'),
      title: placeholder('what happened that year'),
      text: placeholder('two sentences about it'),
      asset,
    })),
  }),
};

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
    en: {
      slug: 'home',
      title: 'Accounting with the app included',
      seo: {
        title: 'Konfirs, accounting for companies',
        description:
          'We keep the books, the payroll and the filings. The service comes with Liro Business Apps, where you approve an invoice with one tap.',
      },
      blocks: [
        heroBand({
          label: 'Accounting for companies',
          heading: 'Your books are in order. And you can see it at any time.',
          lead: 'We keep the books, the payroll and the filings. The service comes with Liro Business Apps, where you approve each invoice with one tap. We do the rest.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'How we work', href: '/en/accounting' },
          reassurance:
            'Three minutes, with a trial balance if you have one. We answer in writing, to your email address, on working days within 24 hours.',
          composition: 'balance',
          compositionAlt:
            'A supplier invoice card from Liro Business Apps lands on a trial balance, with a green check',
        }),
        valueCards({
          heading: 'Why Konfirs',
          columns: '3',
          items: [
            {
              asset: 'EKRAN-W01',
              title: 'Liro Business Apps comes free with the service',
              text: 'Phone, tablet, computer. Approve an invoice with one tap and pay from the app, which is connected to your bank.',
            },
            {
              asset: 'EKRAN-W02',
              title: 'An office that is open at any hour',
              text: 'Documents, deadlines and the status of every item, whenever you need them. No waiting for an answer to know where you stand.',
            },
            {
              asset: 'LINIJA-W01',
              title: 'We handle the move ourselves',
              text: 'We contact your current accountant. Nothing is deleted until you say so.',
            },
          ],
        }),
        productBand({
          heading: 'The whole company in one place.',
          lead: 'Invoices, payments, payroll and documents, on your phone and on your computer. Free for Konfirs clients, with the service. It also works with your own accountant.',
          cta: { label: 'See Liro Business Apps', href: LIRO },
          asset: 'EKRAN-L02',
        }),
        assetSection({
          eyebrow: 'Who keeps your books',
          heading: 'One company, one accountant who knows its numbers.',
          intro:
            'You are not writing to a shared inbox and not explaining yourself from the beginning every time. Your company has its own licensed accountant, and the answer comes in writing, on working days within 24 hours.',
          bullets: [
            'One accountant for your company, not a queue',
            'Answers in writing, so they can be kept and checked',
            'Expert texts are signed by a licensed accountant, with the membership number',
          ],
          asset: 'FOTO-01',
          side: 'left',
        }),
        ctaPanel({
          heading: 'Send a trial balance, get an offer within 24 hours.',
          lead: 'No obligation. We answer in writing, to your email address, on working days within 24 hours.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Računovodstvo za privredna društva',
        heading: 'Vaše knjige su uredne. I to vidite u svakom trenutku.',
        lead: 'Vodimo računovodstvo, zarade i prijave. Uz uslugu dobijate Liro Business Apps, aplikaciju u kojoj svaku fakturu odobrite jednim dodirom. Sve ostalo radimo mi.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Kako radimo', href: '/racunovodstvo' },
        reassurance: `Tri minuta, uz bruto bilans ako ga imate. ${ANSWER_PROMISE}`,
        composition: 'balance',
        compositionAlt:
          'Kartica ulazne fakture iz Liro Business Apps stiže na bruto bilans, sa zelenom kvačicom',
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
      assetSection({
        eyebrow: 'Ko vodi Vaše knjige',
        heading: 'Jedna firma, jedan računovođa koji zna njene brojeve.',
        intro:
          'Ne pišete u zajedničko sanduče i ne objašnjavate svaki put ispočetka. Vaša firma ima svog ovlašćenog računovođu, a odgovor dobijate pisano, radnim danom u roku od 24 sata.',
        bullets: [
          'Jedan računovođa za Vašu firmu, ne red čekanja',
          'Odgovor pisano, da može da se sačuva i proveri',
          'Stručne tekstove potpisuje ovlašćeni računovođa, sa članskim brojem',
        ],
        asset: 'FOTO-01',
        side: 'left',
      }),
      postList({
        // The home page: a bento rather than three equal cards, which read
        // as a list a visitor scrolls past.
        layout: 'bento',
        heading: 'Iz bloga',
        intro: 'Tekstovi sa datumom, autorom i godinom za koju važe.',
        count: 3,
      }),
      ctaPanel({
        heading: 'Pošaljite bruto bilans, dobijte ponudu za 24 sata.',
        lead: 'Bez obaveze. Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.',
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
    en: {
      slug: 'accounting',
      title: 'Accounting',
      seo: {
        title: 'Accounting for companies in Serbia',
        description:
          'Accounting for companies: books, VAT, payroll and the annual accounts, with Liro Business Apps included. The offer is made for the volume of work.',
      },
      blocks: [
        heroBand({
          label: 'Accounting',
          heading: 'Accounting for companies, with the app included.',
          lead: 'We keep the books, the VAT, the payroll and the annual accounts. In Liro Business Apps you approve an invoice and pay it; everything else is there to look at whenever you want.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'What one month looks like', href: '#month' },
        }),
        timelineCards({
          anchor: 'month',
          eyebrow: 'One month with Konfirs',
          heading: 'You tap twice. The rest is ours.',
          items: [
            {
              asset: 'EKRAN-W03',
              when: 'Every day',
              who: 'You',
              tone: 'you',
              title: 'An invoice arrives',
              text: 'You see it on your phone, in Liro Business Apps, and approve it with one tap. You pay from the app.',
            },
            {
              asset: 'DOK-W01',
              when: 'Through the month',
              who: 'Konfirs',
              title: 'We post everything',
              text: 'Invoices, bank statements and the cash book are posted without you asking or sending.',
            },
            {
              asset: 'EKRAN-W04',
              when: 'By the 15th',
              who: 'Konfirs',
              title: 'VAT and filings',
              text: 'The filings are ready and submitted before the deadline. You see the status in Liro Business Apps.',
            },
            {
              asset: 'EKRAN-W05',
              when: 'Before payday',
              who: 'You',
              tone: 'you',
              title: 'You confirm the payroll',
              text: 'The calculation is finished two days early. You only confirm it in Liro Business Apps.',
            },
          ],
        }),
        factorList({
          eyebrow: 'An offer made for you',
          heading: 'Every company is different, and so is every offer.',
          intro:
            'After the questionnaire an accountant reads your trial balance and sends a written offer, on working days within 24 hours. For any work outside the regular bookkeeping you get the scope and the price in writing before it starts.',
          cta: { label: 'Ask for an offer', href: '/en/upitnik' },
          listHeading: 'What we look at when we make an offer',
          items: [
            {
              title: 'Volume of documents',
              text: 'How many invoices, statements and orders go through the books each month.',
            },
            {
              title: 'Employees',
              text: 'How many, their shifts, travel orders and sick leave.',
            },
            {
              title: 'Complexity',
              text: 'Imports and exports, several activities, a warehouse, related parties.',
            },
          ],
        }),
        faq({
          heading: 'Frequent questions',
          items: [
            {
              question: 'Can we move in the middle of the year?',
              answer:
                'Yes, and it is the usual case. We take over the position as at the day of the move and arrange the handover with your previous accountant.',
            },
            {
              question: 'Do I have to use Liro Business Apps?',
              answer:
                'No. It comes free with the service, but we keep the books just as well if you send the documents by email.',
            },
            {
              question: 'How do I reach you with a question?',
              answer:
                'You write to your own accountant, from Liro Business Apps or by email. We answer in writing, on working days within 24 hours, so every answer stays on record.',
            },
            {
              question: 'How is the price set?',
              answer:
                'By the volume of documents, the number of employees and the complexity of the business. You get the price in writing before we start, and it does not change without your written agreement.',
            },
            {
              question: 'How does either side end the engagement?',
              answer:
                'With 30 days\u2019 notice, on both sides. In those 30 days we hand over every document and all the data, in a form your next accountant can read, and we charge nothing for the handover.',
            },
          ],
        }),
        ctaPanel({
          heading: 'Send a trial balance, get an offer within 24 hours.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Računovodstvo',
        heading: 'Računovodstvo za privredna društva, sa aplikacijom uz uslugu.',
        lead: 'Vodimo knjige, PDV, zarade i završni račun. Vi u Liro Business Apps samo odobrite fakturu i platite, a sve ostalo vidite kad god poželite.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Kako izgleda jedan mesec', href: '#mesec' },
      }),
      // Four screenshots used to stand here, under a heading promising
      // that a whole month is two taps. A picture of a button is not a
      // button: the visitor presses them.
      touchDemo({
        anchor: 'mesec',
        eyebrow: 'Jedan mesec sa Konfirsom',
        heading: 'Vi dodirnete dva puta. Sve ostalo je naše.',
        intro:
          'Odobrite fakturu i potvrdite plate, pa pogledajte šta se promenilo u bruto bilansu. Knjiženje je naš posao, Vi vidite rezultat.',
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
              'Ne morate. Liro Business Apps ide uz uslugu i besplatan je, ali knjige vodimo i ako dokumentaciju šaljete na imejl adresu.',
          },
          {
            question: 'Kako Vas kontaktiram kad imam pitanje?',
            answer: `Pišete svom računovođi, iz Liro Business Apps ili na imejl adresu. ${ANSWER_PROMISE}`,
          },
          {
            question: 'Kako se formira cena?',
            answer:
              'Po obimu dokumenata, broju zaposlenih i složenosti poslovanja. Cenu dobijate pisano, pre nego što počnemo, i ne menja se bez Vaše pisane potvrde.',
          },
          {
            question: 'Radite li sa preduzetnicima?',
            answer:
              'Da, posebnom uslugom u kojoj sve radimo umesto Vas. Nije isto što i vođenje knjiga privrednom društvu, pa ima svoju stranu.',
            link: { label: 'Za preduzetnike', href: '/za-preduzetnike' },
          },
          {
            question: 'Kako se raskida saradnja?',
            answer:
              'Otkazni rok je 30 dana, sa obe strane. U tom roku predajemo svu dokumentaciju i podatke, u obliku koji novi knjigovođa čita, i za predaju ne naplaćujemo ništa.',
          },
        ],
      }),
      quietBanner({
        text: 'Poslovi pored redovnog knjigovodstva imaju svoju cenu, i ona je napisana.',
        cta: { label: 'Dodatne usluge i cene', href: '/cenovnik' },
      }),
      proof({
        heading: 'Šta kažu klijenti',
        testimonials: [refs.testimonials['www']].filter(Boolean) as (string | number)[],
      }),
      ctaPanel({
        heading: 'Pošaljite bruto bilans, dobijte ponudu za 24 sata.',
        lead: 'Bez obaveze. Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
  },

  {
    site: 'www',
    slug: 'programi',
    title: 'Programi',
    seo: {
      title: 'Programi koje objavljuje Konfirs',
      description:
        'Liro Bridge, Liro Folio i ono što dođe posle njih. Uz svaki fajl stoji njegov SHA-256 otisak, pa možete proveriti da ste preuzeli baš naš.',
    },
    blocks: [
      heroBand({
        label: 'Programi',
        heading: 'Programi koje objavljujemo.',
        lead: 'Uz svaki fajl stoji njegov SHA-256 otisak, pa možete da proverite da ste preuzeli baš onaj koji smo objavili. Starije verzije ostaju dostupne.',
      }),
      programList({ heading: 'Svi programi', anchor: 'spisak' }),
    ],
    en: {
      slug: 'software',
      title: 'Software',
      seo: {
        title: 'Software published by Konfirs',
        description:
          'Liro Bridge, Liro Folio and whatever comes after them. Every file carries its SHA-256, so you can check you downloaded ours.',
      },
      blocks: [
        heroBand({
          label: 'Software',
          heading: 'The programs we publish.',
          lead: 'Every file carries its SHA-256 checksum, so you can check that you downloaded the one we published. Older versions stay available.',
        }),
        programList({ heading: 'All programs', anchor: 'spisak' }),
      ],
    },
  },

  {
    site: 'www',
    slug: 'likvidacija',
    title: 'Likvidacija privrednog društva',
    seo: {
      title: 'Likvidacija privrednog društva',
      description:
        'Zatvaranje firme koja više ne posluje, od odluke do brisanja iz registra. Konfirs vodi postupak, Vi potpisujete ono što morate da potpišete.',
    },
    hold: true,
    note: DRAFT_NOTE,
    blocks: [
      heroBand({
        label: 'Likvidacija',
        heading: 'Zatvaranje firme, uredno i do kraja.',
        lead: 'Firma koja više ne posluje ne prestaje sama od sebe: dok god postoji, postoje i prijave, i rokovi, i odgovornost. Likvidacija je način da se zatvori kako treba, a ne da se ostavi.',
        primaryCta: { label: 'Pošaljite upit za likvidaciju', href: '#upit' },
        secondaryCta: { label: 'Kako teče postupak', href: '#postupak' },
        reassurance: 'Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.',
      }),
      processLine({
        eyebrow: 'Postupak',
        heading: 'Od odluke do brisanja iz registra.',
        anchor: 'postupak',
        intro: LIKVIDACIJA.intro,
        steps: [
          {
            when: LIKVIDACIJA.steps[0].when,
            title: 'Odluka o pokretanju likvidacije',
            weDo: LIKVIDACIJA.steps[0].weDo,
          },
          {
            when: LIKVIDACIJA.steps[1].when,
            title: 'Registracija i oglas poveriocima',
            weDo: LIKVIDACIJA.steps[1].weDo,
          },
          {
            when: LIKVIDACIJA.steps[2].when,
            title: 'Popis, poreski bilans i prijave',
            weDo: LIKVIDACIJA.steps[2].weDo,
          },
          {
            when: LIKVIDACIJA.steps[3].when,
            title: 'Izveštaj likvidacionog upravnika i deoba',
            weDo: LIKVIDACIJA.steps[3].weDo,
          },
          {
            when: LIKVIDACIJA.steps[4].when,
            title: 'Brisanje iz registra',
            weDo: LIKVIDACIJA.steps[4].weDo,
          },
        ],
        cost: 'Na upit',
        note: LIKVIDACIJA.note,
      }),
      valueCards({
        eyebrow: 'Šta nam treba od Vas',
        heading: 'Spisak papira i podataka.',
        columns: '3',
        items: [
          {
            title: 'Osnivačka dokumentacija',
            text: LIKVIDACIJA.papers[0],
          },
          {
            title: 'Knjige i izvodi',
            text: LIKVIDACIJA.papers[1],
          },
          {
            title: 'Ugovori i obaveze',
            text: LIKVIDACIJA.papers[2],
          },
        ],
        note: LIKVIDACIJA.papersNote,
      }),
      prose({
        heading: 'Kada likvidacija nije pravi put',
        paragraphs: [LIKVIDACIJA.wrongRoad],
        variant: 'callout',
      }),
      faq({
        heading: 'Česta pitanja',
        spacing: 'tight',
        items: [
          {
            question: 'Koliko traje likvidacija?',
            answer: LIKVIDACIJA.answers[0],
          },
          {
            question: 'Mogu li da zatvorim firmu ako imam dugovanja?',
            answer: LIKVIDACIJA.answers[1],
          },
          {
            question: 'Šta biva sa zaposlenima?',
            answer: LIKVIDACIJA.answers[2],
          },
          {
            question: 'Šta posle brisanja iz registra?',
            answer: LIKVIDACIJA.answers[3],
          },
        ],
      }),
      form({
        heading: 'Pošaljite upit za likvidaciju',
        intro:
          'Četiri pitanja o firmi i, ako imate, poslednji bruto bilans. Na osnovu toga kažemo da li je likvidacija pravi put i šta sledi.',
        formKind: 'likvidacija',
        anchor: 'upit',
        whatHappensNext:
          'Čitamo šta ste poslali i odgovaramo pisano, radnim danom u roku od 24 sata. Ako likvidacija nije pravi put, to Vam kažemo pre svega ostalog.',
      }),
    ],
  },

  {
    site: 'www',
    slug: 'za-preduzetnike',
    title: 'Za preduzetnike',
    seo: {
      title: 'Za preduzetnike, paušalce i one sa knjigama',
      description:
        'Usluga u kojoj Konfirs radi sve umesto Vas: prijave, rokovi, limit i papiri. Vi samo odobrite u Liro Business Apps.',
    },
    blocks: [
      heroBand({
        label: 'Za preduzetnike',
        heading: 'Za preduzetnike koji ne žele da misle o knjigovodstvu.',
        lead: 'Ne vodimo Vam knjige pa da Vas onda tražimo kad nešto treba. Radimo sve umesto Vas, a Vi u Liro Business Apps odobrite ono što samo Vi možete da odobrite.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik?entity=preduzetnik' },
        secondaryCta: { label: 'Paušal ili knjige', href: '/pausal-ili-doo' },
        reassurance: 'Sve ide pisano, a odgovor dobijate radnim danom u roku od 24 sata.',
      }),
      // Tighter than the default rhythm, on every section of this page and
      // of Predaja kancelarije. Both read as a page with four sentences on
      // it spread over two screens; the content is there, the air was what
      // made it look thin.
      valueCards({
        eyebrow: 'Podela posla',
        heading: 'Mi radimo. Vi samo odobrite u Liro Business Apps.',
        intro:
          'Ovo je cela podela, bez sitnih slova. Sve sa leve strane je naš posao i naša odgovornost.',
        columns: '2',
        spacing: 'tight',
        items: [
          {
            title: 'Mi radimo',
            text: 'Knjigu prihoda ili poslovne knjige, poreske prijave i doprinose, rokove i uplatnice, praćenje limita, prijave i odjave radnika, putne naloge, dopise Poreskoj upravi, i komunikaciju sa Vašim starim knjigovođom pri prelasku.',
          },
          {
            title: 'Vi radite',
            text: 'Otvorite Liro Business Apps kad Vam javi i odobrite ono što samo Vi možete: fakturu, plaćanje, obračun. To je sve. Ako ništa ne treba, ne javljamo se.',
          },
        ],
      }),
      stepLine({
        eyebrow: 'Kako počinjemo',
        heading: 'Tri koraka, i preuzimamo.',
        spacing: 'tight',
        items: [
          {
            title: 'Upitnik',
            text: 'Upišete PIB ili matični broj i čime se bavite. Traje oko tri minuta, i sa telefona.',
          },
          {
            title: 'Pisana ponuda',
            text: 'Radnim danom u roku od 24 sata pišemo šta preuzimamo i koliko to košta kod Vas.',
          },
          {
            title: 'Prelazak preuzimamo mi',
            text: 'Javljamo se starom knjigovođi, preuzimamo papire i otvaramo Vam Liro Business Apps.',
          },
        ],
      }),
      faq({
        eyebrow: 'Česta pitanja',
        heading: 'Ono što preduzetnici pitaju pre nego što pređu.',
        spacing: 'tight',
        items: [
          {
            question: 'Paušal ili knjige, šta je za mene?',
            answer:
              'Zavisi od prihoda, delatnosti i troškova koje imate. Na strani Paušal ili knjige stoji račun na Vašim brojevima, a u ponudi Vam pišemo šta bismo mi uzeli i zašto.',
          },
          {
            question: 'Šta ako pređem limit?',
            answer:
              'Limit pratimo mi i javljamo pre nego što se pređe, a ne posle. U Liro Business Apps vidite koliko ste prihodovali i kojim tempom idete do kraja godine.',
          },
          {
            question: 'Kako izgleda prelazak sa sadašnjeg knjigovođe?',
            answer:
              'Tražimo od Vas jedno ovlašćenje, pa se mi javljamo prethodnom knjigovođi, preuzimamo knjige i prijave i proveravamo šta je predato. Ako nešto nedostaje, pišemo Vam šta smo našli.',
          },
          {
            question: 'Koliko to košta?',
            answer:
              'Cenovnik ne postoji, jer se preduzetnici jako razlikuju po broju faktura i po tome da li imaju zaposlene. Cenu pišemo u ponudi, pošto vidimo čime se bavite i koliki je obim.',
          },
        ],
      }),
      processLine({
        eyebrow: 'Nedelju po nedelju',
        heading: 'Od upitnika do meseca u kom više ne mislite o rokovima.',
        intro:
          'Preuzimanje preduzetnika traje nekoliko nedelja i gotovo ceo posao u njima je naš. Ovo je redosled.',
        steps: [
          {
            when: 'Nedelja 1',
            title: 'Upitnik i ponuda',
            youGive: 'PIB ili matični broj, čime se bavite i koliko faktura mesečno izdajete.',
            weDo: 'Pišemo šta preuzimamo i koliko to košta kod Vas, radnim danom u roku od 24 sata. U ponudi stoji i da li je za Vas bolji paušal ili knjige.',
          },
          {
            when: 'Nedelja 1 do 2',
            title: 'Ovlašćenje',
            youGive: 'Potpis na ugovor i na ovlašćenje za poresku upravu, elektronski.',
            weDo: 'Prijavljujemo se kao Vaš punomoćnik i otvaramo Vam nalog u Liro Business Apps. Od tog trenutka prijave gledamo mi.',
          },
          {
            when: 'Nedelja 2 do 3',
            title: 'Preuzimanje od prethodnog knjigovođe',
            weDo: 'Javljamo se prethodnom knjigovođi, preuzimamo knjigu prihoda ili poslovne knjige i predate prijave, i proveravamo šta nedostaje. Ako nešto fali, pišemo Vam šta smo našli.',
          },
          {
            when: 'Prvi mesec',
            title: 'Prva prijava i prvi obračun',
            youGive: 'Odobrenje u Liro Business Apps kad Vam javi: fakturu, plaćanje, obračun.',
            weDo: 'Vodimo knjige, predajemo prijavu, pripremamo uplatnice i pratimo limit. Javljamo se samo kada nešto treba da odobrite.',
          },
          {
            when: 'Dalje',
            title: 'Limit i rokovi su naša briga',
            weDo: 'Pratimo limit za paušal i za PDV i javljamo pre nego što se pređe, a ne posle. Prijave i odjave radnika, putne naloge i dopise radimo kad zatrebaju, bez dodatnog pitanja.',
          },
        ],
        cost: 'Cenovnik ne postoji: preduzetnici se jako razlikuju po broju faktura i po tome da li imaju zaposlene. Cenu pišemo u ponudi, pošto vidimo obim, i ona se ne menja dok se obim ne promeni. Preuzimanje od prethodnog knjigovođe ne naplaćujemo.',
      }),
      ctaPanel({
        heading: 'Popunite upitnik i prestanite da mislite o ovome.',
        lead: 'Tri minuta, i sa telefona. Ponudu dobijate pisano, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik?entity=preduzetnik' },
      }),
    ],
    reviewNote: REVIEW_PROCESS,
  },

  {
    site: 'www',
    slug: 'administracija',
    title: 'Administracija',
    seo: {
      description:
        'Osnivanje firme, registracije i prijave, kadrovska evidencija i papirologija koja ide uz poslovanje. Sve pisano, sa rokom koji se zna.',
    },
    en: {
      slug: 'administration',
      title: 'Administration and company formation',
      seo: {
        title: 'Administration and starting a company',
        description:
          'Company formation, registrations and filings, employment records and the paperwork a business carries. All in writing, with a date you can count on.',
      },
      blocks: [
        heroBand({
          label: 'Administration',
          heading: 'The paperwork a company carries, without you queueing for it.',
          lead: 'Company formation, changes at the business register, employee registrations, employment records and the decisions a company has to hold. We do the work, you sign.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          reassurance:
            'We answer in writing, to your email address, on working days within 24 hours.',
        }),
        valueCards({
          heading: 'What we do',
          columns: '3',
          items: [
            {
              title: 'Formation and changes',
              text: 'The founding act, registration at the business register, the tax number and the tax status. Later changes to the data and the activity.',
            },
            {
              title: 'Employees',
              text: 'Registrations and deregistrations, contracts, leave decisions and the records an inspection asks for.',
            },
            {
              title: 'Decisions and acts',
              text: 'The decisions a company has to hold, prepared for signature, each with what it is for.',
            },
          ],
        }),
        assetSection({
          eyebrow: 'Company formation',
          heading: 'From the choice of form to the registration decision.',
          intro:
            'The form and the tax status decide what you pay for years. So we talk about what you are planning first, and register afterwards.',
          asset: 'DOK-W02',
          side: 'right',
          bullets: [
            'The choice of form, with the numbers for your case',
            'The founding act, the decisions and the filings',
            'Registration at the business register and the tax status',
            'Opening the bank account and the first outgoing document',
          ],
        }),
        faq({
          heading: 'Frequent questions',
          items: [
            {
              question: 'How long does forming a company take?',
              answer:
                'It depends on the register and on whether the papers are complete. Tell us what you are planning and you get, in writing, how long your case takes in our experience and what usually holds it up. We tell you the day the application went in and the day the decision arrives.',
            },
            {
              question: 'Can I form a company without coming here?',
              answer:
                'It depends on what you can sign with. Tell us where you are and whether you hold a qualified electronic certificate, and we will write back with the shortest route and exactly what you have to sign.',
            },
          ],
        }),
        ctaPanel({
          heading: 'Tell us what you need, and get the date and the price in writing.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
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
          {
            question: 'Koliko traje osnivanje?',
            answer:
              'Rok zavisi od APR-a i od toga da li je dokumentacija potpuna. Kad nam kažete šta planirate, dobijate pisano koliko po našem iskustvu traje Vaš slučaj i šta ga najčešće zadržava. Dan podnošenja prijave i rešenje javljamo Vam istog dana kad se dese.',
          },
          {
            question: 'Mogu li da osnujem firmu bez dolaska?',
            answer:
              'Zavisi od toga čime možete da potpišete. Recite nam gde se nalazite i da li imate kvalifikovani elektronski sertifikat, pa Vam pisano kažemo koji je put najkraći i šta tačno treba da potpišete.',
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
        intro: 'Gde se tema nastavlja na drugom mestu, kartica vodi pravo tamo.',
        columns: '3',
        items: [
          {
            title: 'Oblik i poreski status',
            text: 'Paušal, knjige ili d.o.o., sa projekcijom za Vaše brojeve.',
            link: { label: 'Paušal ili d.o.o.', href: '/pausal-ili-doo' },
          },
          {
            title: 'Zapošljavanje',
            text: 'Šta zaposleni zaista košta i kakve obaveze nosi.',
            link: { label: 'Kalkulator zarade', href: '/kalkulatori/neto-bruto' },
          },
          {
            title: 'PDV',
            text: 'Kada ulazite u sistem i šta se tada menja u fakturisanju.',
            link: { label: 'Kalkulator praga za PDV', href: '/kalkulatori/pdv-prag' },
          },
          {
            title: 'Zalihe, raspored i cena',
            text: 'Pitanja na koja odgovara model, a ne propis: koliko držati, koga rasporediti, po kojoj ceni.',
            link: { label: 'Konfirs Intelligence', href: 'https://intelligence.konfirs.com' },
          },
          {
            title: 'Izveštaji i poređenje sa granom',
            text: 'Gde Vaša firma stoji u odnosu na granu, po podacima koji se objavljuju.',
            link: { label: 'Konfirs Insights', href: 'https://insights.konfirs.com' },
          },
          {
            title: 'Mišljenja iz prakse',
            text: 'Rešenja i tumačenja, sa objašnjenjem šta menjaju u radu.',
            link: { label: 'Baza znanja', href: '/baza-znanja' },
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
        heading:
          'Za pitanja iz propisa pišemo mišljenje. Za pitanja koja se rešavaju brojevima, tu je Konfirs Intelligence.',
        intro:
          'Raspored ljudi, nivo zaliha, cena i elastičnost, isplativost ulaganja kroz scenarije: to su pitanja koja se rešavaju modelom, a ne propisom. Tamo je i usluga u kojoj posao finansijskog direktora radimo mi.',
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
            text: 'Pisani izveštaj sa nalazima po prioritetu, i sa onim što se može ispraviti odmah.',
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
      prose({
        heading: 'Ko potpisuje odgovor',
        paragraphs: [
          `Odgovor potpisuje ${signedByConsultant}. Isti čovek je i ovlašćeni računovođa, članski broj ${VELJKO.membership}, pa iza odgovora stoji i knjigovodstvena strana, a ne samo mišljenje.`,
        ],
        variant: 'callout',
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
        'Blog, kalkulatori, gotovi dokumenti i baza znanja. Otvoreno koliko god može, bez ostavljanja imejl adrese.',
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
        note: 'Kursevi, obuke i seminari su na Konfirs Akademiji.',
      }),
      postList({
        layout: 'bento',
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
          { title: 'Registracija u APR-u', text: 'Prijava, PIB i prijava poreskog statusa.' },
          { title: 'Banka i prvi račun', text: 'Otvaranje računa i prvi izlazni dokument.' },
        ],
      }),
      calculator({
        heading: 'Koliko košta prva godina',
        intro:
          'Osnivanje je najmanji trošak. Kalkulator pokazuje i ono što se ponavlja svakog meseca, pa odmah vidite na šta računate do kraja prve godine.',
        calculator: refs.calculators['troskovi-prve-godine'] as string | number,
        variant: 'feature',
        questions: [
          {
            question: 'Šta je u ovom računu, a šta nije?',
            answer:
              'U računu su naknada APR-a, osnovni kapital kod d.o.o., doprinosi ili paušalni porez za mesece do kraja godine i knjigovodstvena naknada ako je unesete. Nije u njemu ništa što zavisi od posla: zakup, oprema, roba, putovanja, niti porez na dobit koji se računa tek na kraju godine.',
          },
          {
            question: 'Zašto iznos nije isti ako firmu otvorim u julu?',
            answer:
              'Jednokratni troškovi su isti, a mesečni se računaju samo za mesece do kraja godine. Zato kalkulator traži mesec osnivanja i broji od njega.',
          },
          {
            question: 'Da li su brojevi potvrđeni?',
            answer:
              'Iznad rezultata piše za koju godinu važe parametri. Dok godina nije potvrđena, stoji oznaka „nepotvrđeno” i broj treba čitati kao procenu.',
            link: { label: 'Poreski parametri po godinama', href: '/kalkulatori' },
          },
        ],
      }),
      processLine({
        eyebrow: 'Nedelju po nedelju',
        heading: 'Šta se dešava od prvog razgovora do prvog izlaznog dokumenta.',
        intro:
          'Registracija je jedan dan u APR-u, a osnivanje je nekoliko nedelja oko tog dana. Ovo je redosled koji radimo.',
        steps: [
          {
            when: 'Nedelja 1',
            title: 'Oblik i poreski status',
            youGive:
              'Šta planirate da radite, za koga, koliki prihod očekujete i da li ćete imati zaposlene.',
            weDo: 'Računamo paušal, knjige i d.o.o. na Vašim brojevima i pišemo šta bismo uzeli i zašto. Oblik se bira jednom, a plaća se godinama.',
          },
          {
            when: 'Nedelja 1 do 2',
            title: 'Dokumentacija za registraciju',
            youGive:
              'Podatke osnivača, naziv firme koji želite, adresu sedišta i pretežnu delatnost.',
            weDo: 'Pripremamo osnivački akt, odluke i registracionu prijavu, i šaljemo Vam ih na potpis sa objašnjenjem čemu svaki dokument služi.',
          },
          {
            when: 'Nedelja 2',
            title: 'Registracija u APR-u',
            youGive: 'Potpis, elektronski ili kod javnog beležnika.',
            weDo: 'Podnosimo prijavu i javljamo Vam dan podnošenja. Kad rešenje stigne, javljamo i njega, istog dana.',
          },
          {
            when: 'Nedelja 2 do 3',
            title: 'Poreski status i banka',
            youGive: 'Izbor banke i potpis na karton deponovanih potpisa.',
            weDo: 'Prijavljujemo poreski status i, za paušal, podnosimo zahtev za paušalno oporezivanje u roku. Pripremamo šta banka traži za otvaranje računa.',
          },
          {
            when: 'Prvi mesec',
            title: 'Prvi izlazni dokument',
            youGive: 'Odobrenje prve fakture u Liro Business Apps.',
            weDo: 'Otvaramo Vam Liro Business Apps, postavljamo podatke firme i izdajemo prvu fakturu zajedno sa Vama. Od tog meseca rokovi su naša briga.',
          },
        ],
        cost: 'Naknade APR-a i osnovni kapital su propisani i stoje u kalkulatoru iznad. Naš rad na osnivanju dajemo po ponudi, pisano i pre nego što se počne, i zavisi od toga da li se potpisuje elektronski ili kod beležnika.',
      }),
      // Not a shelf of files to download.
      //
      // A person who is founding a company does not want six cards with a
      // download arrow on them; they want to know which papers the firm
      // needs and to be handed one. So the block says what each document is
      // for, and one button leads to the generator, which fills it in with
      // their own company at the top.
      factorList({
        eyebrow: 'Papiri',
        heading: 'Šta nova firma potpisuje u prvih mesec dana.',
        intro:
          'Ovo su dokumenti koje svaka nova firma donosi na početku. Svaki od njih pravite ovde, sa svojim zaglavljem, i preuzimate kao PDF.',
        listHeading: 'Potrebno je',
        items: [
          {
            title: 'Odluka o osnivanju',
            text: 'Prvi dokument firme. Nosi osnivače, delatnost, sedište i osnovni kapital.',
          },
          {
            title: 'Odluka o imenovanju direktora',
            text: 'Ko zastupa firmu i od kog dana. Traži je i banka pri otvaranju računa.',
          },
          {
            title: 'Ugovor o radu ili o pravima direktora',
            text: 'Zavisi od toga da li je direktor u radnom odnosu. Oba imamo.',
          },
          {
            title: 'Odluka o popisu',
            text: 'Na kraju prve godine. Određuje komisiju i rok za popis.',
          },
        ],
        cta: { label: 'Napravite dokument', href: '/dokumenti' },
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Koliko traje osnivanje?',
            answer:
              'Rok zavisi od APR-a i od toga da li je dokumentacija potpuna. Kad nam kažete šta planirate, dobijate pisano koliko po našem iskustvu traje Vaš slučaj i šta ga najčešće zadržava. Dan podnošenja prijave i rešenje javljamo Vam istog dana kad se dese.',
          },
          {
            question: 'Mogu li da osnujem firmu bez dolaska?',
            answer:
              'Zavisi od toga čime možete da potpišete. Recite nam gde se nalazite i da li imate kvalifikovani elektronski sertifikat, pa Vam pisano kažemo koji je put najkraći i šta tačno treba da potpišete.',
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
    reviewNote: REVIEW_PROCESS,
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
        lead: 'Pošaljite bruto bilans i poslednje prijave. Pregledamo ih besplatno, kažemo Vam u kakvom su stanju knjige, i tek onda pričamo o saradnji.',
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
      processLine({
        eyebrow: 'Nedelju po nedelju',
        heading: 'Kako prelazak teče, od prvog dokumenta do prve naše prijave.',
        intro:
          'Prelazak nije jedan dan nego nekoliko nedelja, i najveći deo posla u njima radimo mi. Ovo je redosled koji radi u praksi.',
        steps: [
          {
            when: 'Nedelja 1',
            title: 'Pregled knjiga',
            youGive:
              'Bruto bilans za tekuću godinu, poslednje prijave (PPP-PD i PP PDV) i poslednji završni račun.',
            weDo: 'Čitamo dokumentaciju i pišemo nalaz: da li su knjige ažurne, da li se stanja poklapaju sa prijavama i šta bi na kontroli bilo problem. Pregled je besplatan.',
          },
          {
            when: 'Nedelja 2',
            title: 'Ponuda i odluka',
            youGive: 'Odgovor na nalaz i odluku da li idemo dalje.',
            weDo: 'Dajemo jednu cenu, sa spiskom šta ulazi i šta ne ulazi, i rok do kog ponuda važi. Ako je knjigama potrebna ispravka pre preuzimanja, to stoji posebno.',
          },
          {
            when: 'Nedelja 2 do 3',
            title: 'Ovlašćenje i najava',
            youGive:
              'Potpis na ugovor i na ovlašćenje za poresku upravu. Potpisuje se elektronski.',
            weDo: 'Prijavljujemo se kao Vaš punomoćnik i pišemo prethodnom knjigovođi. Vi ne morate da budete u sredini tog razgovora.',
          },
          {
            when: 'Nedelja 3 do 4',
            title: 'Preuzimanje dokumentacije',
            weDo: 'Preuzimamo analitiku, kartice, osnovna sredstva, ugovore i ulazne fakture, i upisujemo ih u naše knjige. Ono što nedostaje tražimo pisano, po spisku.',
          },
          {
            when: 'Prvi mesec',
            title: 'Prva prijava iz naših knjiga',
            youGive: 'Dokumenta za tekući mesec, u Liro Business Apps ili imejlom.',
            weDo: 'Predajemo prvu prijavu iz naših knjiga i javljamo Vam šta je predato i kada. Od tog meseca rokovi su naša briga.',
          },
        ],
        cost: 'Pregled knjiga je besplatan. Preuzimanje dokumentacije ulazi u mesečnu naknadu i ne naplaćuje se posebno. Ispravka ranijih perioda, ako je potrebna, ide po ponudi, pisano i pre nego što se počne.',
      }),
      form({
        anchor: 'pregled',
        heading: 'Pošaljite knjige na pregled',
        intro:
          'Bruto bilans je najvažniji dokument. Sa njim je nalaz konkretan, bez njega je procena.',
        formKind: 'prelazak',
        whatHappensNext: `Pregledamo dokumentaciju i pišemo Vam nalaz. ${ANSWER_PROMISE}`,
      }),
    ],
    reviewNote: REVIEW_PROCESS,
  },

  {
    site: 'www',
    // The word „portfelj” is not one accountants use about their own
    // clients, and a page that opens with it reads as though it were
    // written by somebody outside the trade. It is an office, and those are
    // clients. The old address answers with a permanent redirect.
    slug: 'predaja-kancelarije',
    title: 'Predaja knjigovodstvene kancelarije',
    seo: {
      description:
        'Za knjigovođe koji se povlače: predaja klijenata uz zadržavanje odnosa i uz pisani dogovor.',
    },
    blocks: [
      heroBand({
        label: 'Za knjigovođe',
        heading: 'Predaja knjigovodstvene kancelarije, bez prekida za Vaše klijente.',
        lead: 'Ako se povlačite iz posla, Vaši klijenti ne moraju da ostanu bez knjigovođe preko noći. Preuzimamo kancelariju uz prelazni period i uz Vaše uslove.',
        primaryCta: { label: 'Pišite nam', href: '/kontakt' },
      }),
      factorList({
        eyebrow: 'Šta preuzimamo',
        heading: 'Ovo prelazi na nas, i ništa od toga ne pada na klijenta.',
        listHeading: 'Preuzimamo',
        items: [
          {
            title: 'Klijente, sa njihovim odnosom',
            text: 'Svaki klijent zadržava jednog računovođu koji ga vodi i koji odgovara pisano. Niko ne ulazi u red i ne objašnjava svoju firmu ispočetka.',
          },
          {
            title: 'Knjige i dokumentaciju',
            text: 'Glavnu knjigu, analitike, osnovna sredstva, zarade i poreske evidencije. Stanja proveravamo pre nego što ih preuzmemo i svaki nalaz Vam javimo pisano.',
          },
          {
            title: 'Rokove i prijave',
            text: 'Od dana preuzimanja rokove vodimo mi. Nijedna prijava ne čeka na to da se dogovor završi.',
          },
          {
            title: 'Pristupe i ovlašćenja',
            text: 'Portal Poreske uprave, SEF, banke i ostalo, po klijentu, onim redosledom koji ste odobrili.',
          },
        ],
      }),
      valueCards({
        heading: 'Kako to radimo',
        columns: '3',
        spacing: 'tight',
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
      processLine({
        eyebrow: 'Nedelju po nedelju',
        heading: 'Kako predaja teče, bez dana u kom klijent ostane bez knjigovođe.',
        intro:
          'Predaja kancelarije je posao od nekoliko nedelja, a klijenti za to vreme ne smeju ništa da osete. Ovo je redosled po kom radimo.',
        steps: [
          {
            when: 'Nedelja 1',
            title: 'Razgovor i obim',
            youGive:
              'Broj klijenata, njihov oblik i delatnost, obim dokumentacije mesečno i to kada želite da se povučete.',
            weDo: 'Čitamo šta ste poslali i kažemo pisano šta možemo da preuzmemo i u kom roku. Sve što razmenimo ostaje poverljivo, i pre nego što se bilo šta dogovori.',
          },
          {
            when: 'Nedelja 2',
            title: 'Uslovi, pisano',
            youGive: 'Odgovor na predlog uslova.',
            weDo: 'Dajemo uslove predaje, naknadu i prelazni period, u jednom dokumentu. Ništa od toga ne ostaje na obećanju.',
          },
          {
            when: 'Nedelja 2 do 3',
            title: 'Pismo klijentima',
            youGive: 'Potpis na pismo kojim svoje klijente obaveštavate i preporučujete nas.',
            weDo: 'Pišemo nacrt pisma i spisak pitanja koja klijenti najčešće postave, da odgovor bude isti kome god se obrate. Nijedan klijent nije kontaktiran pre Vašeg potpisa.',
          },
          {
            when: 'Nedelja 3 do 6',
            title: 'Preuzimanje, klijent po klijent',
            youGive: 'Dokumentaciju i pristup knjigama, po dogovorenom redosledu.',
            weDo: 'Preuzimamo knjige klijenta po klijenta, proveravamo stanja i javljamo Vam svaki nalaz. Klijent koji ne želi da pređe dobija svoju dokumentaciju i ide gde hoće.',
          },
          {
            when: 'Prelazni period',
            title: 'Vi ostajete u kontaktu',
            youGive: 'Odgovor na pitanje koje samo Vi znate, koliko je dogovoreno.',
            weDo: 'Vodimo rokove i prijave, a Vas pitamo samo ono što se iz dokumentacije ne vidi. Posle prelaznog perioda prestajete da budete potrebni.',
          },
        ],
        cost: 'Naknadu za predaju kancelarije dogovaramo pisano, po ponudi, i ona zavisi od broja klijenata i dužine prelaznog perioda. Klijentima se ništa ne naplaćuje za prelazak.',
      }),
      valueCards({
        eyebrow: 'Šta klijent dobija',
        heading: 'Klijent ne gubi ništa, i dobija ono što dosad nije imao.',
        columns: '3',
        spacing: 'tight',
        items: [
          {
            title: 'Svog računovođu',
            text: 'Jedna osoba koja vodi njegovu firmu i odgovara pisano, radnim danom u roku od 24 sata.',
          },
          {
            title: 'Svoje knjige, u aplikaciji',
            text: 'Fakture, izvode, zarade i rokove vidi u Liro Business Apps, bez traženja i bez čekanja.',
          },
          {
            title: 'Pravo da ode',
            text: 'Ako ne želi da pređe, dobija svoju dokumentaciju i ide gde hoće. To stoji u pismu koje potpisujete.',
          },
        ],
      }),
      stepLine({
        eyebrow: 'Šta nam treba od Vas',
        heading: 'Četiri stvari, i nijedna nije hitna.',
        spacing: 'tight',
        items: [
          {
            title: 'Spisak klijenata',
            text: 'Oblik, delatnost i obim dokumentacije mesečno. Bez imena, ako tako želite na početku.',
          },
          {
            title: 'Datum kada se povlačite',
            text: 'Po njemu računamo prelazni period unazad.',
          },
          {
            title: 'Potpis na pismo klijentima',
            text: 'Nijedan klijent nije kontaktiran pre toga.',
          },
          {
            title: 'Dokumentacija i pristupi',
            text: 'Po dogovorenom redosledu, klijent po klijent, ne sve odjednom.',
          },
        ],
      }),
      prose({
        heading: 'Uslovi',
        paragraphs: [
          'Uslove i naknadu za predaju kancelarije dajemo pisano, na zahtev. Tako stoje na papiru pre nego što se bilo šta dogovori, i tako ih možete pokazati nekome kome verujete.',
          placeholder(
            'Tačni uslovi i naknada za predaju kancelarije, koje Veljko potvrđuje pre nego što se upišu umesto ove rečenice.',
          ),
        ],
        variant: 'callout',
      }),
      faq({
        heading: 'Česta pitanja',
        spacing: 'tight',
        items: [
          {
            question: 'Da li moji klijenti moraju da pređu?',
            answer:
              'Ne. Klijent odlučuje sam. Ako ne želi, dobija svoju dokumentaciju uredno i bez naknade, i nastavlja sa kim hoće.',
          },
          {
            question: 'Koliko traje prelazni period?',
            answer:
              'Onoliko koliko se dogovorimo, i upisuje se u ugovor. U praksi je to nekoliko nedelja do nekoliko meseci, zavisno od broja klijenata i od toga koliko toga se iz dokumentacije ne vidi.',
          },
          {
            question: 'Šta ako neki klijent ima zaostatak u knjigama?',
            answer:
              'Zatečeno stanje proveravamo pre preuzimanja i nalaz Vam dajemo pisano. Zaostatak nije prepreka, ali se zna ko ga sređuje i po kojoj ceni, pre nego što se počne.',
          },
          {
            question: 'Da li klijenti plaćaju više posle prelaska?',
            answer:
              'Cenu za svakog klijenta određujemo posle upitnika, kao i za svaku drugu firmu. Za sam prelazak se klijentu ne naplaćuje ništa.',
          },
          {
            question: 'Ostajem li ja u kontaktu sa klijentima?',
            answer:
              'Koliko je dogovoreno. U prelaznom periodu pitamo Vas samo ono što se iz dokumentacije ne vidi, a posle toga prestajete da budete potrebni.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Razgovor počinje pisanim pitanjem',
        cta: { label: 'Pišite nam', href: '/kontakt' },
      }),
    ],
    reviewNote: REVIEW_PROCESS,
  },

  {
    site: 'www',
    slug: 'kalkulatori',
    title: 'Kalkulatori',
    seo: {
      description:
        'Kalkulatori za neto i bruto zaradu, paušalni porez, PDV prag i troškove prve godine. Bez prijave i bez ostavljanja imejl adrese.',
    },
    blocks: [
      heroBand({
        label: 'Znanje',
        heading: 'Kalkulatori koji rade bez prijave.',
        lead: 'Svaki kalkulator kaže za koju godinu važe parametri i na čemu se zasniva rezultat. Link sa Vašim unosima možete sačuvati ili poslati.',
        primaryCta: { label: 'Neto u bruto', href: '/kalkulatori/neto-bruto' },
      }),
      library({
        of: 'calculators',
        anchor: 'spisak',
        heading: 'Svi kalkulatori',
        intro: 'Svaki kaže na šta odgovara i šta treba da pripremite pre nego što počnete.',
        popularHeading: 'Najčešće korišćeno',
        searchPlaceholder: 'Na primer: koliko ostaje od bruto plate',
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
      library({
        of: 'documents',
        anchor: 'spisak',
        heading: 'Svi dokumenti',
        intro:
          'Deo se preuzima gotov, deo Liro Folio sastavlja za Vas pošto popunite nekoliko polja.',
        popularHeading: 'Najčešće traženo',
        searchPlaceholder: 'Na primer: odluka o godišnjem odmoru',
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
          'Ako pitanje bude izabrano, odgovor izlazi u petak na ovoj strani, bez Vašeg imena. Potvrdu prijema dobijate na imejl adresu.',
      }),
      postList({
        heading: 'Arhiva',
        intro: 'Prethodna pitanja i odgovori, sa datumom i godinom za koju važe.',
        variant: 'series',
        series: refs.series['www/petak-pitanja'],
        count: 12,
      }),
      prose({
        heading: 'Ko potpisuje odgovor',
        paragraphs: [`Svaki odgovor potpisuje ${signedByConsultant}.`],
        variant: 'callout',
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
        lead: 'Mala firma ne mora da plaća sve. Preporuku alata dajemo pisano, za Vaš slučaj: čemu služi, gde mu je granica i šta Vas čeka kad firma poraste.',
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
        heading: 'Kako do preporuke',
        paragraphs: [
          'Spisak alata ne objavljujemo dok ne stoji iza njega naše iskustvo sa svakim od njih. Dotle pitajte: opišite čime se firma bavi i šta Vam treba, pa dobijate predlog pisano, sa onim gde alat prestaje da bude dovoljan.',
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
    slug: 'o-nama',
    title: 'O nama',
    seo: {
      description:
        'Ko vodi Konfirs, od kada, i po čemu. Imena, zvanja, podaci o firmi i način na koji radimo.',
    },
    en: {
      slug: 'about',
      title: 'About us',
      seo: {
        description:
          'Who runs Konfirs, since when, and on what. Names, titles, company data and how we work.',
      },
      blocks: [
        heroBand({
          label: 'About us',
          heading: 'The people behind your numbers.',
          lead: 'Konfirs keeps the books of companies and entrepreneurs in Serbia, and builds the applications its own clients use. Everything we say is written down, so it can be kept, forwarded and read again.',
          primaryCta: { label: 'Send an enquiry', href: '/en/kontakt' },
          secondaryCta: { label: 'How we work', href: '#how-we-work' },
          asset: 'SLIKA-O01',
        }),
        ABOUT_HISTORY.en,
        teamSection({
          eyebrow: 'The people',
          heading: 'Who does the work.',
          people: [
            {
              name: 'Veljko Stanojević',
              role: 'business consultant, licensed accountant',
              bio: placeholder('Veljko writes his own two to four sentences.'),
              titleMeans: placeholder('What a licensed accountant is, in plain words.'),
            },
            {
              name: 'Ljiljana Odžić',
              role: 'head accountant, licensed accountant',
              bio: placeholder('Two to four sentences, written by Veljko.'),
              titleMeans: placeholder('What a head accountant does, in plain words.'),
            },
            {
              name: 'Smilja Orlović',
              role: 'bookkeeper',
              bio: placeholder('Two to four sentences, written by Veljko.'),
              titleMeans: placeholder('What a bookkeeper does, in plain words.'),
            },
          ],
        }),
        companyFacts({
          eyebrow: 'For the record',
          heading: 'The company, in public.',
          intro:
            'The same numbers the pro forma carries, read from the same place. Copy any of them with one tap.',
          note: 'The same details are on every pro forma and invoice you receive.',
        }),
        valueCards({
          eyebrow: 'How we work',
          heading: 'Four rules that hold for every client.',
          columns: '2',
          spacing: 'tight',
          anchor: 'how-we-work',
          items: [
            {
              title: 'An answer in writing, within 24 hours',
              text: 'On working days, to your email address. An answer can be kept, forwarded and read again a year later.',
            },
            {
              title: 'A quote before the work',
              text: 'Anything beyond the regular bookkeeping gets a written quote before it starts. No surprises at the end of the month.',
            },
            {
              title: 'One accountant for your company',
              text: 'You do not write to a shared inbox, and you do not explain everything from the beginning each time.',
            },
            {
              title: 'Your data is yours',
              text: 'Export it whenever you like, and when you stop being a client. There is no charge for the export.',
            },
          ],
        }),
        ctaPanel({
          heading: 'A question starts in writing',
          lead: 'Fill in the questionnaire or write to us. You get an answer on working days, within 24 hours.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'O nama',
        heading: 'Ljudi iza Vaših brojeva.',
        lead: 'Konfirs vodi knjige firmama i preduzetnicima u Srbiji, i pravi aplikacije koje ti isti klijenti koriste. Sve što kažemo stoji napisano, da može da se sačuva, prosledi i pročita ponovo.',
        primaryCta: { label: 'Pošaljite upit', href: '/kontakt' },
        // The page says how we work, further down. Intelligence has a page
        // of that name; konfirs.com does not, and this button used to point
        // at it on this host, where it answered 404.
        secondaryCta: { label: 'Kako radimo', href: '#kako-radimo' },
        reassurance: ANSWER_PROMISE,
        asset: 'SLIKA-O01',
      }),
      ABOUT_HISTORY.sr,
      teamSection({
        eyebrow: 'Ljudi',
        heading: 'Ko radi posao.',
        intro:
          'Tri osobe, sa imenom i zvanjem. Uz svako zvanje stoji i šta ono znači, jer se iz naziva ne vidi.',
        people: [
          {
            name: 'Veljko Stanojević',
            role: 'poslovni konsultant, ovlašćeni računovođa',
            bio: placeholder('Veljkove dve do četiri rečenice o sebi.'),
            titleMeans: placeholder(
              'šta je ovlašćeni računovođa, običnim rečima, i šta taj broj znači',
            ),
          },
          {
            name: 'Ljiljana Odžić',
            role: 'glavni računovođa, ovlašćeni računovođa',
            bio: placeholder('dve do četiri rečenice, koje piše Veljko'),
            titleMeans: placeholder('šta radi glavni računovođa, običnim rečima'),
          },
          {
            name: 'Smilja Orlović',
            role: 'knjigovođa',
            bio: placeholder('dve do četiri rečenice, koje piše Veljko'),
            titleMeans: placeholder('šta radi knjigovođa, običnim rečima'),
          },
        ],
      }),
      prose({
        heading: 'Knjigovođa, računovođa, ovlašćeni računovođa',
        paragraphs: [
          placeholder(
            'objašnjenje razlike između knjigovođe, računovođe i ovlašćenog računovođe, običnim rečima, koje piše Veljko',
          ),
        ],
        variant: 'callout',
      }),
      companyFacts({
        eyebrow: 'Radi provere',
        heading: 'Podaci o firmi, javno.',
        intro:
          'Isti podaci koje nosi i predračun, pročitani sa istog mesta. Svaki broj kopirate jednim dodirom.',
        note: 'Isti podaci stoje na svakom predračunu i računu koji dobijete.',
      }),
      valueCards({
        eyebrow: 'Kako radimo',
        heading: 'Četiri pravila koja važe za svakog klijenta.',
        columns: '2',
        spacing: 'tight',
        anchor: 'kako-radimo',
        items: [
          {
            title: 'Odgovor pisano, u roku od 24 sata',
            text: 'Radnim danom, na Vašu imejl adresu. Odgovor može da se sačuva, prosledi i pročita ponovo kroz godinu.',
          },
          {
            title: 'Ponuda pre posla',
            text: 'Sve izvan redovnog knjigovodstva dobija pisanu ponudu pre nego što se počne. Bez iznenađenja na kraju meseca.',
          },
          {
            title: 'Jedan računovođa za Vašu firmu',
            text: 'Ne pišete u zajedničko sanduče i ne objašnjavate svaki put ispočetka.',
          },
          {
            title: 'Vaši podaci su Vaši',
            text: 'Izvozite ih kad hoćete, i kada prestanete da budete klijent. Izvoz se ne naplaćuje.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Pitanje počinje pisano',
        lead: 'Popunite upitnik ili nam pišite. Odgovor dobijate radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    reviewNote: REVIEW_PROCESS,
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
      form({
        heading: 'Ili napišite ovde',
        formKind: 'contact',
        whatHappensNext: ANSWER_PROMISE,
      }),
    ],
  },

  {
    site: 'www',
    // Round 7c: the name a reader of the law would look for, at the
    // address that matches it. The old address answers with a permanent
    // redirect, which lives in RETIRED_PATHS.
    slug: 'pravno/obrada-podataka-o-licnosti',
    title: 'Obrada podataka o ličnosti',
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
              'Podatke koje sami unesete u obrasce: ime, imejl adresu, naziv firme, PIB i tekst Vašeg pitanja, kao i dokumente koje priložite.',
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
            paragraphs: [
              'Podatke čuvamo dok traje saradnja, a posle nje onoliko koliko nalažu poreski i računovodstveni propisi za tu vrstu dokumenta. Upite koji ne postanu saradnja brišemo kad prestanu da nam trebaju za odgovor.',
              'Tačne rokove po vrsti podatka dajemo pisano, na zahtev, na office@konfirs.com.',
            ],
          },
          {
            heading: 'Rokovi čuvanja po vrsti podatka',
            paragraphs: [
              placeholder(
                'Tabela rokova čuvanja po vrsti podatka, koju Veljko potvrđuje pre nego što stane na javnu stranicu umesto rečenice da rokove dajemo na zahtev.',
              ),
            ],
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
    title: 'Uslovi korišćenja usluga',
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
          {
            heading: 'Trajanje i otkaz',
            paragraphs: [
              'Pretplate traju do kraja plaćenog perioda i tu prestaju. Nema otkaznog roka i nema automatskog produženja koje ne potvrdite.',
              'Knjigovodstvo ima otkazni rok od 30 dana. U tom roku predajemo svu dokumentaciju i podatke, bez naknade za predaju.',
            ],
          },
        ],
      }),
    ],
  },

  {
    site: 'www',
    // The IT page is a service page of its own now, not one of the twenty
    // industry pages: most of the questions that reach us are from people
    // working in IT, and they are not the same questions a bakery asks.
    // The old address answers with a permanent redirect.
    slug: 'racunovodstvo-za-it',
    title: 'Računovodstvo za IT',
    seo: {
      description:
        'Za IT firme i frilensere koji rade za strane klijente: paušal ili knjige, test samostalnosti, PDV na usluge strancu, kurs na dan naplate.',
    },
    blocks: [
      heroBand({
        label: 'Za IT',
        heading: 'Računovodstvo za IT firme i frilensere.',
        lead: 'Prihod iz inostranstva, test samostalnosti, paušal ili knjige, i PDV koji se ne plaća ali ulazi u prag. Ovo su pitanja koja nam IT ljudi postavljaju najčešće, sa odgovorima na jednom mestu.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Paušal ili knjige', href: '/pausal-ili-doo' },
        reassurance: ANSWER_PROMISE,
      }),
      valueCards({
        eyebrow: 'Za koga je',
        heading: 'Dve vrste klijenata, ista pitanja.',
        columns: '2',
        spacing: 'tight',
        items: [
          {
            title: 'IT firme (d.o.o.)',
            text: 'Sa zaposlenima ili sa saradnicima, sa prihodom iz inostranstva i često bez PDV-a u Srbiji.',
          },
          {
            title: 'Frilenseri i preduzetnici',
            text: 'Paušalci i preduzetnici sa knjigama koji rade za jednog ili više naručilaca iz inostranstva.',
          },
        ],
      }),
      factorList({
        eyebrow: 'Paušal ili knjige',
        heading: 'Granica nije u delatnosti nego u brojevima.',
        intro:
          'Paušal je jeftiniji dok su troškovi mali i dok je prihod ispod limita. Čim bilo šta od toga prestane da važi, knjige su jeftinije.',
        listHeading: 'Šta se gleda',
        items: [
          {
            title: 'Prihod u poslednjih dvanaest meseci',
            text: 'I tempo kojim ide do kraja godine.',
          },
          { title: 'Troškovi koji se priznaju', text: 'Oprema, licence, putovanja, saradnici.' },
          {
            title: 'Da li imate zaposlene',
            text: 'Paušalac sa zaposlenima retko ostaje jeftiniji.',
          },
        ],
        cta: { label: 'Otvorite poređenje', href: '/pausal-ili-doo' },
      }),
      factorList({
        eyebrow: 'Test samostalnosti',
        heading: 'Jedan naručilac iz inostranstva nije sam po sebi problem.',
        intro:
          'Test gleda stvarni odnos, ne naziv ugovora: radno vreme, opremu, mesto rada i broj nalogodavaca. Štiklirajte kriterijume i vidite gde stojite pre nego što potpišete.',
        listHeading: 'Pre potpisa',
        items: [
          {
            title: 'Pročitajte ugovor sa ovim na umu',
            text: 'Posle se menja mnogo teže nego pre.',
          },
          {
            title: 'Pitajte nas pisano',
            text: 'Ako Vam nešto nije jasno, pišemo odgovor koji možete da sačuvate.',
          },
        ],
        cta: { label: 'Otvorite kalkulator', href: '/kalkulatori/test-samostalnosti' },
      }),
      factorList({
        eyebrow: 'Strani klijenti i PDV',
        heading: 'Usluga strancu najčešće nije predmet PDV-a u Srbiji.',
        intro:
          'Mesto prometa za usluge pravnom licu iz inostranstva je po pravilu tamo gde je primalac. PDV se onda ne obračunava, ali promet ulazi u prag za ulazak u sistem.',
        listHeading: 'Dva pravila koja se mešaju',
        items: [
          {
            title: 'PDV se ne obračunava',
            text: 'Za usluge pravnom licu izvan Srbije, po pravilu o mestu prometa.',
          },
          {
            title: 'Prag se ipak puni',
            text: 'Ceo promet ulazi u prag za PDV, uključujući i onaj na koji se PDV ne plaća.',
          },
        ],
        cta: { label: 'Kada ulazim u PDV', href: '/kalkulatori/pdv-prag' },
      }),
      factorList({
        eyebrow: 'Platforme i strana valuta',
        heading: 'Kurs je onaj sa dana kada je novac stigao.',
        intro:
          'Prihod se priznaje po srednjem kursu na dan naplate, a ne na dan fakture. Za uplate preko platformi gleda se dan kada novac legne na Vaš račun.',
        listHeading: 'Šta nam treba',
        items: [
          {
            title: 'Izvod sa deviznog računa',
            text: 'Ili izveštaj platforme, sa datumima uplata.',
          },
          { title: 'Faktura ili ugovor', text: 'Ono na osnovu čega je plaćeno.' },
        ],
        cta: { label: 'Kursna lista', href: '/srednji-kurs' },
      }),
      stepLine({
        eyebrow: 'Dokumentacija',
        heading: 'Šta nam šaljete, i koliko često.',
        spacing: 'tight',
        items: [
          { title: 'Izlazne fakture', text: 'Kako ih izdate, tako ih i vidimo u aplikaciji.' },
          { title: 'Izvodi', text: 'Dinarski i devizni, mesečno.' },
          { title: 'Ulazni računi', text: 'Licence, oprema, usluge saradnika.' },
          { title: 'Ugovori', text: 'Sa naručiocima i sa saradnicima, kada se potpišu.' },
        ],
      }),
      faq({
        eyebrow: 'Česta pitanja',
        heading: 'Ono što IT ljudi pitaju.',
        spacing: 'tight',
        items: [
          {
            question: 'Radim za jednu firmu iz inostranstva, da li je to problem?',
            answer:
              'Nije samo po sebi. Gleda se stvarni odnos po devet kriterijuma, a ne broj naručilaca. Štiklirajte ih u kalkulatoru i videćete gde stojite.',
            link: { label: 'Test samostalnosti', href: '/kalkulatori/test-samostalnosti' },
          },
          {
            question: 'Plaća li se PDV na uslugu stranoj firmi?',
            answer:
              'Po pravilu ne, jer je mesto prometa tamo gde je primalac. Ali taj promet ulazi u prag od osam miliona, pa se u sistem ulazi i bez ijednog dinara obračunatog PDV-a.',
          },
          {
            question: 'Po kom kursu se knjiži uplata sa platforme?',
            answer:
              'Po srednjem kursu Narodne banke Srbije na dan kada je novac legao na Vaš račun. Ne na dan fakture i ne na dan kada je platforma obračunala isplatu.',
            link: { label: 'Kursna lista', href: '/srednji-kurs' },
          },
          {
            question: 'Koliko košta knjigovodstvo za frilensera?',
            answer:
              'Cenu pišemo u ponudi, pošto vidimo obim: broj faktura mesečno, da li ima zaposlenih i da li ste u sistemu PDV-a. Poslovi pored redovnog knjigovodstva imaju napisanu cenu u cenovniku.',
            link: { label: 'Popunite upitnik', href: '/upitnik' },
          },
        ],
      }),
      ctaPanel({
        heading: 'Pošaljite nam brojeve, dobijate ponudu za 24 sata.',
        lead: 'Prihod, broj faktura i da li imate zaposlene. To je dovoljno za ponudu.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    reviewNote: REVIEW_PROCESS,
  },

  {
    site: 'www',
    slug: 'cenovnik',
    title: 'Cenovnik dodatnih usluga',
    seo: {
      description:
        'Cene dodatnih usluga: registracije, prijave, uverenja i poslovi izvan redovnog knjigovodstva. Mesečno knjigovodstvo se nudi posle upitnika.',
    },
    en: {
      slug: 'price-list',
      title: 'Additional services and prices',
      seo: {
        description:
          'Prices for the work beside monthly bookkeeping: registrations, filings, certificates. Monthly bookkeeping is quoted after the questionnaire.',
      },
      blocks: [
        heroBand({
          label: 'Prices',
          heading: 'What the work beside the books costs.',
          lead: 'Monthly bookkeeping is quoted per company, after the questionnaire. Everything else has a price, and it is here.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
        servicePricesBlock({
          heading: 'Additional services',
          notes: [placeholder('the notes above the table, written by Veljko')],
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Cene',
        heading: 'Šta košta posao pored knjiga.',
        lead: 'Mesečno knjigovodstvo se nudi po firmi, posle upitnika: zavisi od broja dokumenata i od toga ima li zaposlenih. Sve ostalo ima cenu i ona je ovde.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Računovodstvo', href: '/racunovodstvo' },
        reassurance: ANSWER_PROMISE,
      }),
      servicePricesBlock({
        heading: 'Dodatne usluge',
        notes: [
          placeholder('napomena 1 iznad tabele, koju piše Veljko'),
          placeholder('napomena 2 iznad tabele, koju piše Veljko'),
        ],
      }),
      ctaPanel({
        heading: 'Za mesečno knjigovodstvo nam javite obim',
        lead: 'Popunite upitnik i dobijate pisanu ponudu, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    reviewNote: REVIEW_PROCESS,
  },

  {
    site: 'www',
    // The one legal page a reader is pointed at before anything else: what
    // the company undertakes, what it does not, and under which terms. It
    // is empty on purpose and cannot be published until Veljko has written
    // it, because a page of general terms somebody else drafted is worse
    // than no page at all.
    slug: 'pravno/opsta-pravila-poslovanja',
    title: 'Opšta pravila poslovanja',
    seo: {
      description:
        'Pod kojim uslovima radimo: šta preuzimamo, šta ne, kako se ugovara, naplaćuje i prekida.',
    },
    en: {
      slug: 'legal/general-terms-of-business',
      title: 'General terms of business',
      blocks: [
        proseWithHeadings({
          sections: [
            {
              paragraphs: [
                placeholder(
                  'The whole text is written and confirmed by Veljko before it is published.',
                ),
              ],
            },
          ],
        }),
      ],
    },
    blocks: [
      proseWithHeadings({
        sections: [
          {
            paragraphs: [
              placeholder(
                'Ceo tekst opštih pravila poslovanja piše i potvrđuje Veljko pre objave. Dok nije napisan, strana ne sme da se objavi.',
              ),
            ],
          },
          {
            heading: 'Na šta se pravila odnose',
            paragraphs: [placeholder('na koje usluge se pravila odnose i od kog dana važe')],
          },
          {
            heading: 'Kako se ugovara',
            paragraphs: [placeholder('kako nastaje ugovor i šta se smatra prihvatanjem ponude')],
          },
          {
            heading: 'Naplata',
            paragraphs: [
              placeholder('kada se izdaje račun, u kom roku se plaća i šta sledi ako se ne plati'),
            ],
          },
          {
            heading: 'Prekid',
            paragraphs: [
              'Pretplate prestaju sa krajem plaćenog perioda, bez otkaznog roka. Za knjigovodstvo važi otkazni rok od 30 dana.',
            ],
          },
          {
            heading: 'Odgovornost',
            paragraphs: [placeholder('granice odgovornosti, onako kako ih Veljko postavlja')],
          },
        ],
      }),
    ],
    reviewNote: 'Pravna strana: ne objavljuje se dok Veljko ne napiše i ne potvrdi ceo tekst.',
    hold: true,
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
    // A guide, not a service page. The services for foreign owners live on
    // /poslovanje-u-srbiji-za-strance; this is where somebody who has just
    // arrived finds out what the state expects of them, with every link
    // going to the institution's own page and nothing said beyond what the
    // source says.
    slug: 'za-strance',
    title: 'Vodič za strance',
    seo: {
      description:
        'Boravak, dozvole, poreska rezidentnost, brojevi i dokumenta, račun u banci i osnivanje firme. Svaka veza vodi na zvanični izvor.',
    },
    en: {
      slug: 'guide-for-foreigners',
      title: 'Guide for foreigners',
      seo: {
        description:
          'Residence, permits, tax residence, registration numbers, a bank account and founding a company. Every link goes to an official source.',
      },
      blocks: [
        heroBand({
          label: 'Guide',
          heading: 'What Serbia expects of you, with the source beside it.',
          lead: 'Residence and permits, tax residence, the numbers and documents you will be asked for, a bank account and founding a company. Every link goes to the institution itself.',
          primaryCta: {
            label: 'Our services for foreign owners',
            href: '/en/poslovanje-u-srbiji-za-strance',
          },
        }),
        faq({
          heading: 'The guide',
          items: [
            {
              question: 'Residence, permits, tax residence and the rest',
              answer: placeholder(
                'each section is written by Veljko, from the official sources only',
              ),
            },
          ],
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Vodič',
        heading: 'Šta država traži od Vas, sa izvorom pored svake rečenice.',
        lead: 'Boravak i dozvole, poreska rezidentnost, brojevi i dokumenta, račun u banci i osnivanje firme. Svaka veza vodi na stranicu same institucije, a ništa ovde ne tvrdi više od onoga što izvor kaže.',
        primaryCta: { label: 'Naše usluge za strance', href: '/poslovanje-u-srbiji-za-strance' },
        secondaryCta: { label: 'English', href: '/en/guide-for-foreigners' },
        reassurance: ANSWER_PROMISE,
      }),
      faq({
        heading: 'Vodič',
        intro: 'Svaka tema se otvara na klik, a veza ispod nje vodi na zvanični izvor.',
        anchor: 'vodic',
        items: [
          {
            question: 'Prijava i odjava boravka stranca',
            answer: placeholder(
              'ko prijavljuje, u kom roku, gde i šta treba poneti, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.mup.gov.rs/' },
          },
          {
            question: 'Boravišna i radna dozvola',
            answer: placeholder(
              'vrste dozvola, uslovi i redosled koraka, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.mup.gov.rs/' },
          },
          {
            question: 'Poreska rezidentnost i osnovna poreska pravila',
            answer: placeholder(
              'kada je stranac poreski rezident Srbije i šta to menja, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.purs.gov.rs/' },
          },
          {
            question: 'Evidencioni brojevi i dokumenta koja strancu trebaju',
            answer: placeholder(
              'koji brojevi postoje, ko ih dodeljuje i čemu služe, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.purs.gov.rs/' },
          },
          {
            question: 'Otvaranje bankovnog računa',
            answer: placeholder(
              'šta banke traže od stranca i od firme sa stranim vlasnikom, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://nbs.rs/' },
          },
          {
            question: 'Osnivanje firme',
            answer: placeholder(
              'koraci, rokovi i naknade pri osnivanju, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.apr.gov.rs/' },
          },
          {
            question: 'Koji propisi se primenjuju',
            answer: placeholder(
              'nazivi zakona i veze ka zvaničnim tekstovima, napisano Veljkovim rečima i samo po zvaničnom izvoru',
            ),
            link: { label: 'Zvanični izvor', href: 'https://www.pravno-informacioni-sistem.rs/' },
          },
        ],
      }),
      valueCards({
        eyebrow: 'Gde se šta prijavljuje',
        heading: 'Institucije i njihove zvanične stranice.',
        intro:
          'Svaka veza vodi na stranicu same institucije. Kada se stranica promeni, menja se ovde, a ne prepričava.',
        columns: '2',
        spacing: 'tight',
        anchor: 'institucije',
        items: [
          {
            title: 'Ministarstvo unutrašnjih poslova',
            text: 'Prijava boravka, boravišna i radna dozvola.',
            link: { label: 'mup.gov.rs', href: 'https://www.mup.gov.rs/' },
          },
          {
            title: 'Poreska uprava',
            text: 'Poreska rezidentnost, evidencioni brojevi, prijave.',
            link: { label: 'purs.gov.rs', href: 'https://www.purs.gov.rs/' },
          },
          {
            title: 'Agencija za privredne registre',
            text: 'Osnivanje firme i registar privrednih subjekata.',
            link: { label: 'apr.gov.rs', href: 'https://www.apr.gov.rs/' },
          },
          {
            title: 'Narodna banka Srbije',
            text: 'Devizno poslovanje, kursna lista i računi u banci.',
            link: { label: 'nbs.rs', href: 'https://nbs.rs/' },
          },
          {
            title: 'Pravno-informacioni sistem',
            text: 'Zvanični tekstovi zakona i podzakonskih akata.',
            link: {
              label: 'pravno-informacioni-sistem.rs',
              href: 'https://www.pravno-informacioni-sistem.rs/',
            },
          },
          {
            title: 'Portal eUprava',
            text: 'Elektronske usluge države i spisak nadležnosti.',
            link: { label: 'euprava.gov.rs', href: 'https://euprava.gov.rs/' },
          },
        ],
      }),
      postList({
        heading: 'Istraživanja i analize',
        intro: 'Tekstovi označeni temom „za strance”.',
        count: 3,
      }),
      ctaPanel({
        heading: 'Treba Vam neko da to odradi umesto Vas?',
        lead: 'Osnivanje, knjige i prijave za firme sa stranim vlasnikom. Sve ide pisano, na engleskom.',
        cta: { label: 'Naše usluge za strance', href: '/poslovanje-u-srbiji-za-strance' },
      }),
    ],
    reviewNote:
      'Vodič: ne objavljuje se dok Veljko ne napiše svaki odeljak, i ništa u njemu ne sme da tvrdi više od zvaničnog izvora.',
    hold: true,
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
      ctaPanel({
        heading: 'Pretplata na bazu znanja',
        lead: 'Otkazuje se u svakom trenutku. Bez automatskog obnavljanja bez Vaše potvrde.',
        cta: { label: 'Vidite pretplatu', href: '/nalog/pretplata' },
      }),
    ],
  },
];
