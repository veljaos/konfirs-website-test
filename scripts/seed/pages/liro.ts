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
  quietBanner,
  stepLine,
  valueCards,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * liro.konfirs.com: the product, on board 8.
 *
 * The home page is the board word for word: the hero, six modules, the
 * section that explains the accountant's half of it, the price list and the
 * closing panel. The name is "Liro Business Apps" everywhere it is written
 * out, never "Liro Apps" and never just "Liro" in a heading or in the nav.
 *
 * This is the only public price list on the platform, and until Veljko types
 * the figures in, every price field is simply empty and the page reads
 * "Na upit". A price list whose numbers are invented is worse than one that
 * admits it has none, and `[CENA]` was a note to ourselves that a visitor
 * should never have read.
 *
 * Liro Business Apps has its own login, inside the application. Nothing
 * here opens a session; the nav links out to it through LIRO_APP_URL, and
 * only when that is configured.
 */

const SUPPORT_PROMISE =
  'Podrška ide pisano, na office@konfirs.com, radnim danom u roku od 24 sata.';

/**
 * Every demo call to action is written as a link to `/demo`. What that link
 * really is depends on whether the public demo exists yet, and that is
 * decided in one place, `src/lib/liro.ts`, not here.
 */
const DEMO = '/demo';

/**
 * The written enquiry has a page of its own, in both languages, and is
 * where every demo button goes while there is no demo. It is linked
 * directly where the ask is the enquiry itself and not the demo.
 */
const ENQUIRY = '/upit';
const ENQUIRY_EN = '/en/enquiry';

/**
 * The one price list, on the home page and on /cenovnik. It is written once
 * so the two pages cannot drift apart. No price is written here: an empty
 * price field reads "Na upit" until Veljko types the real one in the admin.
 */
const prices = (onPricePage = false) =>
  priceList({
    // On the home page the eyebrow says which section this is. On
    // /cenovnik the page is called Cenovnik, the menu item is marked
    // Cenovnik, and a third "Cenovnik" above the plans is the word three
    // times on one screen. The plans also come first there, so the section
    // sits closer to the hero and clears a 900 px screen.
    ...(onPricePage ? { spacing: 'tight' as const } : { eyebrow: 'Cenovnik' }),
    heading: 'Tri paketa. Modul koji ne koristite ne plaćate.',
    intro:
      'Sve cene su mesečne, bez PDV-a. Cena zavisi od modula koje uključite, pa dok nije potvrđena stoji „Na upit” i dobijate je pisano.',
    plans: [
      {
        key: 'regular',
        name: 'Regular',
        per: 'RSD mesečno',
        description: 'Za firmu koja hoće fakture, plaćanja i dokumente na jednom mestu.',
        features: ['Fakture i plaćanja', 'Dokumenti i e-potpis', 'Knjigovođa besplatno'],
        cta: { label: 'Isprobajte demo', href: DEMO },
      },
      {
        key: 'pro',
        name: 'Pro',
        per: 'RSD mesečno',
        description: 'Kad se zapošljava, prodaje na kasi i prati mesec po brojevima.',
        features: ['Sve iz paketa Regular', 'Zarade i kasa', 'Izveštaji iz Konfirs Insights'],
        cta: { label: 'Isprobajte demo', href: DEMO },
        highlight: true,
        badge: 'Najčešći izbor',
      },
      {
        key: 'enterprise',
        name: 'Enterprise',
        per: 'po dogovoru',
        description: 'Više firmi, više lokacija, i veze sa programima koje već koristite.',
        features: ['Sve iz paketa Pro', 'Više firmi u jednom nalogu', 'Integracije i podrška'],
        cta: { label: 'Pošaljite upit', href: DEMO },
      },
    ],
    extras: {
      heading: 'Dodaci po paketima',
      items: [
        {
          key: 'korisnik',
          label: 'Dodatni korisnik',
          description: 'Još jedan nalog u firmi, sa svojim pravima i svojim tragom u evidenciji.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'available' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'zarade',
          label: 'Zarade',
          description: 'Obračun zarada, poreske prijave i uplatnice, sa odobrenjem u aplikaciji.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'kasa',
          label: 'Prodaja i kasa',
          description: 'Izdavanje računa na mestu prodaje i dnevni promet, povezani sa knjigama.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'izvestaji',
          label: 'Izveštaji iz Konfirs Insights',
          description: 'Mesečni izveštaj o poslovanju, sa objašnjenjem šta se promenilo i zašto.',
          availability: [
            { plan: 'regular', state: 'no' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'integracije',
          label: 'Integracije sa programima koje već koristite',
          description:
            'Veza sa Vašim programom za magacin, prodaju ili proizvodnju, bez prepisivanja.',
          availability: [
            { plan: 'regular', state: 'no' },
            { plan: 'pro', state: 'no' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
      ],
      note: 'Dodatke uključujete i isključujete kad hoćete.',
    },
    // The little tool under the table: pick a package, pick the modules,
    // say how many people, send that as the enquiry.
    configurator: true,
  });

/** The same price list in English, for the pages marked for Veljko's review. */
const pricesEn = () =>
  priceList({
    eyebrow: 'Pricing',
    heading: 'Three plans. You do not pay for a module you do not use.',
    intro:
      'All prices are monthly, without VAT. The price depends on the modules you switch on, so until it is confirmed it reads "On request" and you get it in writing.',
    plans: [
      {
        key: 'regular',
        name: 'Regular',
        per: 'RSD per month',
        description: 'For a company that wants invoices, payments and documents in one place.',
        features: [
          'Invoices and payments',
          'Documents and the e-signature',
          'Your accountant free',
        ],
        cta: { label: 'Try the demo', href: DEMO },
      },
      {
        key: 'pro',
        name: 'Pro',
        per: 'RSD per month',
        description: 'Once you hire staff, sell at a till and follow the month by its numbers.',
        features: [
          'Everything in Regular',
          'Payroll and the till',
          'Reports from Konfirs Insights',
        ],
        cta: { label: 'Try the demo', href: DEMO },
        highlight: true,
        badge: 'Most popular',
      },
      {
        key: 'enterprise',
        name: 'Enterprise',
        per: 'by agreement',
        description:
          'Several companies, several locations, and links to the programs you already run.',
        features: [
          'Everything in Pro',
          'Several companies in one account',
          'Integrations and support',
        ],
        cta: { label: 'Send an enquiry', href: DEMO },
      },
    ],
    extras: {
      heading: 'Add-ons by plan',
      items: [
        {
          key: 'korisnik',
          label: 'An extra user',
          description: 'One more account in the company, with its own rights and its own trail.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'available' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'zarade',
          label: 'Payroll',
          description: 'Payroll, tax filings and payment slips, approved in the application.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'kasa',
          label: 'Sales and the till',
          description:
            'Issuing receipts at the point of sale and the daily take, tied to the books.',
          availability: [
            { plan: 'regular', state: 'available' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'izvestaji',
          label: 'Reports from Konfirs Insights',
          description: 'A monthly report on the business, saying what changed and why.',
          availability: [
            { plan: 'regular', state: 'no' },
            { plan: 'pro', state: 'included' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
        {
          key: 'integracije',
          label: 'Links to the programs you already use',
          description: 'A link to your warehouse, sales or production system, with no retyping.',
          availability: [
            { plan: 'regular', state: 'no' },
            { plan: 'pro', state: 'no' },
            { plan: 'enterprise', state: 'included' },
          ],
        },
      ],
      note: 'You switch add-ons on and off whenever you like.',
    },
    configurator: true,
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
    en: {
      slug: 'home',
      title: 'Liro Business Apps',
      seo: {
        title: 'Liro Business Apps, the whole company in one place',
        description:
          'Invoices, payments, payroll, documents and the till, on your phone and on your computer. Connected to your bank and to your accountant.',
      },
      blocks: [
        heroBand({
          label: 'Liro Business Apps',
          heading: 'The whole company in one place.',
          lead: 'Invoices, payments, payroll, documents and the till, on your phone and on your computer. Connected to your bank and to your accountant. Simple from the first day, with nothing to learn.',
          primaryCta: { label: 'Try the demo', href: DEMO },
          secondaryCta: { label: 'See the price list', href: '/en/pricing' },
          reassurance:
            '[DEMO] The demo is a finished company with data in it: click anywhere, nothing is saved. Invoices come in from Excel in five minutes.',
          asset: 'HERO-L01',
        }),
        moduleSection({
          label: 'Invoices',
          heading: 'An invoice arrives. You approve it with one tap.',
          lead: 'Incoming invoices from the national e-invoicing system wait for you in the app, not in your mail. You write an outgoing one in a minute, with the customer taken from the business register.',
          bullets: [
            'Every e-invoice in one place',
            'Approval from your phone',
            'A reminder before an invoice is due',
          ],
          asset: 'EKRAN-L05',
          side: 'right',
          anchor: 'invoices',
        }),
        moduleSection({
          label: 'Payments',
          heading: 'Pay everything at once, from the app.',
          lead: 'Approved invoices gather themselves into a payment order. You send it to the bank with one click, and the statements come back on their own.',
          bullets: ['Connected to your bank', 'Batch payments', 'Statements arrive by themselves'],
          asset: 'EKRAN-L06',
          side: 'left',
          anchor: 'payments',
        }),
        moduleSection({
          label: 'Payroll',
          heading: 'The calculation is finished before you ask for it.',
          lead: 'Your accountant prepares it two days before the deadline. You read the numbers and confirm, and the payslips go out to the staff.',
          bullets: [
            'Ready before the deadline',
            'Payslips e-mailed to employees',
            'Registrations in one place',
          ],
          asset: 'EKRAN-L07',
          side: 'right',
          anchor: 'payroll',
        }),
        moduleSection({
          label: 'Documents and the electronic signature',
          heading: 'A decision, a contract, a certificate. Signed in a second.',
          lead: 'Templates for the documents a company writes again and again, with an electronic signature and an archive that does not go missing.',
          bullets: [
            'Templates for frequent documents',
            'Electronic signature',
            'A searchable archive',
          ],
          asset: 'EKRAN-L08',
          secondAsset: 'EKRAN-L12',
          side: 'left',
          anchor: 'documents',
        }),
        moduleSection({
          label: 'Liro Bridge',
          heading: 'A qualified signature from your own card.',
          lead: 'Liro Bridge is a small program on your computer that signs a document with the certificate on your card, without sending the key to anybody.',
          bullets: [
            'The card stays with you',
            'A signature under Serbian law',
            'Works on Windows and on Linux',
          ],
          asset: 'EKRAN-L11',
          side: 'right',
          anchor: 'signature',
        }),
        moduleSection({
          label: 'Sales and the till',
          heading: 'Even when fifty people come in at once.',
          lead: 'The till, the stock and the orders, built to work under pressure. On the first day, with nothing to learn.',
          bullets: ['A fiscal till', 'Stock as it stands', 'Shift work'],
          asset: 'EKRAN-L09',
          side: 'left',
          anchor: 'till',
        }),
        moduleSection({
          label: 'Reports',
          heading: 'Five numbers that say how it is going.',
          lead: 'Reports from Konfirs Insights arrive inside Liro Business Apps: margin, collection and cash, each with an explanation and one thing to do this month.',
          bullets: ['A monthly view', 'Against last month', 'One recommendation'],
          asset: 'EKRAN-L10',
          side: 'right',
          anchor: 'reports',
        }),
        assetSection({
          eyebrow: 'For accountants',
          heading: 'It works with your accountant, not instead of them.',
          intro:
            'Your accountant signs in with their own account and their own rights, and sees the same data you see. They do not have to change the program they keep the books in, and you do not have to send spreadsheets.',
          bullets: [
            'Access without sharing a password',
            'An export their program reads',
            'Fewer questions before a deadline',
          ],
          asset: 'LINIJA-L01',
          side: 'right',
          anchor: 'accountant',
        }),
        pricesEn(),
        ctaPanel({
          heading: 'Tell us what the company does.',
          lead: 'We answer in writing, with a proposal for what to switch on and what it costs.',
          cta: { label: 'Send an enquiry', href: ENQUIRY_EN },
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Liro Business Apps',
        heading: 'Cela firma na jednom mestu.',
        lead: 'Fakture, plaćanja, zarade, dokumenti i kasa, na telefonu i računaru. Povezano sa bankom i sa Vašim knjigovođom. Jednostavno od prvog dana, bez obuke.',
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
        secondaryCta: { label: 'Pogledajte cenovnik', href: '/cenovnik' },
        reassurance:
          '[DEMO] Demo je gotova firma sa podacima: kliknite svuda, ništa se ne čuva. Fakture iz Excela uvozite za 5 minuta.',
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
        label: 'Liro Bridge',
        heading: 'Kvalifikovani potpis sa Vaše kartice.',
        lead: 'Liro Bridge je mali program na Vašem računaru koji potpisuje dokument sertifikatom sa kartice, bez slanja ključa bilo kome.',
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

      // The clause that used to sit at the end of the add-ons note, where
      // it read as small print about another product. It is one of the
      // better reasons to read this page.
      quietBanner({
        text: 'Klijenti Konfirsovog računovodstva dobijaju Liro Business Apps kao deo usluge.',
        cta: { label: 'Konfirs Računovodstvo', href: 'https://konfirs.com/racunovodstvo' },
      }),

      ctaPanel({
        heading: 'Napišite nam čime se firma bavi.',
        lead: 'Odgovaramo pisano, sa predlogom šta biste uključili i koliko to košta.',
        cta: { label: 'Pošaljite upit', href: ENQUIRY },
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
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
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
        note: 'Svaki modul radi i odvojeno. Potpis karticom kroz Liro Bridge je gotov i radi na Windowsu i na Linuxu.',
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
            answer:
              'Broj dokumenata ne naplaćujemo i ne ograničavamo po planu. Ako Vam obim poraste toliko da traži svoj server, kažemo Vam to pisano, pre nego što postane problem.',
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
        'Jedna cena po firmi, dva korisnika uključena, knjigovođa besplatno. Tri plana: Regular, Pro i Enterprise.',
    },
    en: {
      slug: 'pricing',
      title: 'Pricing',
      seo: {
        title: 'Liro Business Apps pricing',
        description:
          'One price per company, two users included, your accountant free. Three plans: Regular, Pro and Enterprise.',
      },
      blocks: [
        heroBand({
          heading: 'Your accountant does not pay for access.',
          lead: 'One price per company, with two users. Your accountant has access at no charge, on every plan.',
        }),
        pricesEn(),
        faq({
          heading: 'Questions about the price',
          items: [
            {
              question: 'Is there a contractual commitment?',
              answer:
                'There is none. A subscription runs to the end of the period you paid for and ends there, with no notice. You can export your data after that too.',
            },
            {
              question: 'What happens to my data if I stop using Liro Business Apps?',
              answer:
                'You export it to Excel and CSV at any time, including after you cancel. There is no charge for the export.',
            },
            {
              question: 'Do I pay for my accountant as well?',
              answer:
                'No. Your accountant signs in with their own account and their access is not charged, however many of your companies they keep.',
            },
          ],
        }),
      ],
    },
    blocks: [
      // No eyebrow: the page is called Cenovnik and the section under it is
      // called Cenovnik, so the word stood on the screen three times. No
      // button either: the cards each carry one, and they are what somebody
      // came here to read.
      heroBand({
        heading: 'Knjigovođa ne plaća pristup.',
        lead: 'Jedna cena po firmi, sa dva korisnika. Knjigovođa pristupa bez naknade, u svakom planu.',
      }),
      prices(true),
      // The clause that used to sit at the end of the add-ons note, where
      // it read as small print about another product. It is one of the
      // better reasons to read this page.
      quietBanner({
        text: 'Klijenti Konfirsovog računovodstva dobijaju Liro Business Apps kao deo usluge.',
        cta: { label: 'Konfirs Računovodstvo', href: 'https://konfirs.com/racunovodstvo' },
      }),
      faq({
        heading: 'Česta pitanja o ceni',
        items: [
          {
            question: 'Da li ima ugovorne obaveze?',
            answer:
              'Nema. Pretplata traje do kraja plaćenog perioda i tu prestaje, bez otkaznog roka. Podatke izvozite i posle toga.',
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
    slug: 'radi-sa-vasim-knjigovodjom',
    title: 'Radi sa Vašim knjigovođom',
    blocks: [
      heroBand({
        label: 'Granica je namerna',
        heading: 'Radi sa Vašim knjigovođom, ne protiv njega.',
        lead: 'Knjigovođa dobija pristup istim podacima, sa svojim pravima. Ne mora da menja program koji koristi za knjige.',
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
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
          label: 'Vaš klijent je Vaš',
          href: '/za-knjigovodje/vas-klijent-je-vas',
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
            text: 'Uslove i naknadu dajemo pisano, na zahtev, pre nego što uvedete prvog klijenta.',
          },
        ],
      }),
      prose({
        heading: 'Uslovi, tačni brojevi',
        paragraphs: [
          placeholder(
            'Uslovi i naknada za partnere, koje Veljko potvrđuje pre nego što stanu na javnu stranicu umesto rečenice da ih dajemo na zahtev.',
          ),
        ],
        variant: 'callout',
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
    slug: 'za-knjigovodje/vas-klijent-je-vas',
    title: 'Vaš klijent je Vaš',
    seo: {
      description:
        'Politika prema knjigovodstvenim kancelarijama: klijent koga ste doveli ostaje Vaš klijent.',
    },
    blocks: [
      heroBand({
        label: 'Politika',
        heading: 'Vaš klijent je Vaš.',
        lead: 'Ova strana je obaveza, ne marketinška poruka. Zato je kratka i zato je napisana tako da se na nju možete pozvati.',
        primaryCta: { label: 'Prijavite se kao partner', href: '/partner' },
      }),
      prose({
        heading: 'Politika',
        paragraphs: [
          'Kada knjigovođa ili agencija uvede svoje klijente u Liro Business Apps, ti klijenti ostaju njegovi. Konfirs ih ne kontaktira, ne nudi im svoje knjigovodstvene usluge i ne koristi njihove podatke ni za šta osim za rad aplikacije.',
          'Ako se klijent sam obrati Konfirsu i pita za Liro Business Apps, upućujemo ga nazad njegovom knjigovođi.',
          'Ako klijent odluči da promeni knjigovođu, njegovi podaci su njegovi: izvozi ih u jednom kliku i nastavlja sa kim god želi.',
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
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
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
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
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
            cells: [{ value: 'već je plaćen', tone: 'good' }, { value: 'po paketu, na upit' }],
          },
          {
            label: 'Izvoz podataka',
            cells: [
              { value: 'podaci su već Vaši', tone: 'good' },
              { value: 'Excel i CSV u svakom trenutku', tone: 'good' },
            ],
          },
        ],
        note: 'Poređenje opisuje šta Liro Business Apps radi danas. Ako nađete red koji više ne stoji, pišite nam i ispravljamo ga.',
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
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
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
          'Uputstvo objavljujemo uz modul, kad modul izađe, a ne pre toga. Dok uputstva za neki modul nema, pošaljite pitanje pisano i odgovor dobijate istim putem.',
          placeholder(
            'Spisak uputstava po modulu ili link na spoljni priručnik, kad prvi modul izađe.',
          ),
          SUPPORT_PROMISE,
        ],
        variant: 'callout',
      }),
    ],
  },

  {
    site: 'liro',
    slug: 'demo',
    title: 'Demo',
    seo: {
      description:
        'Javni demo Liro Business Apps: gotova firma sa podacima, bez registracije i bez naloga.',
    },
    en: {
      slug: 'demo',
      title: 'Demo',
      seo: {
        title: 'The Liro Business Apps demo',
        description:
          'The public Liro Business Apps demo: a finished company with data in it, no registration and no account.',
      },
      blocks: [
        heroBand({
          label: 'Demo',
          heading: 'Click through the whole program, on a company that is already there.',
          lead: 'The demo is Liro Business Apps with the data of a made-up company, Dunavik Solutions d.o.o. No registration, no account, and nothing you do is saved.',
          primaryCta: { label: 'Try the demo', href: DEMO },
          secondaryCta: { label: 'Send an enquiry', href: ENQUIRY_EN },
          reassurance: 'If it is easier to ask, write to us and we answer in writing.',
        }),
        faq({
          heading: 'Before you start',
          items: [
            {
              question: 'Do I have to register for the demo?',
              answer:
                'No. The demo opens with a click, with no account and no e-mail address. The data in it are made up, and nothing you do in the demo is saved.',
            },
            {
              question: 'Can I try it on my own data?',
              answer:
                'There is no trial account. Once you decide, we open a real account and move your data across, and invoices from Excel come in in five minutes.',
            },
            {
              question: 'Where do I sign in once the account is open?',
              answer:
                'Liro Business Apps has its own sign-in, inside the application. You get the address together with your sign-in details.',
            },
          ],
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Demo',
        heading: 'Kliknite kroz ceo program, na gotovoj firmi.',
        lead: 'Demo je Liro Business Apps sa podacima izmišljene firme Dunavik Solutions d.o.o. Nema registracije, nema naloga, i ništa što uradite se ne čuva.',
        primaryCta: { label: 'Isprobajte demo', href: DEMO },
        secondaryCta: { label: 'Pošaljite upit', href: ENQUIRY },
        reassurance: 'Ako Vam je lakše da pitate, pišite nam i odgovaramo pisano.',
      }),
      faq({
        heading: 'Pre nego što počnete',
        items: [
          {
            question: 'Da li moram da se registrujem za demo?',
            answer:
              'Ne. Demo se otvara klikom, bez naloga i bez e-adrese. Podaci u njemu su izmišljeni, a ono što u demou uradite se ne čuva.',
          },
          {
            question: 'Mogu li da probam na svojim podacima?',
            answer:
              'Probni nalog ne postoji. Kad se odlučite, otvaramo pravi nalog i prenosimo Vaše podatke, a fakture iz Excela uvozimo za pet minuta.',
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
    slug: 'upit',
    title: 'Pošaljite upit',
    seo: {
      description:
        'Napišite čime se firma bavi i šta Vam treba. Odgovaramo pisano, sa predlogom šta biste uključili u Liro Business Apps.',
    },
    en: {
      slug: 'enquiry',
      title: 'Send an enquiry',
      seo: {
        title: 'Send an enquiry about Liro Business Apps',
        description:
          'Tell us what the company does and what you need. We answer in writing, with a proposal for what to switch on in Liro Business Apps.',
      },
      blocks: [
        heroBand({
          label: 'Liro Business Apps',
          heading: 'Tell us what the company does.',
          lead: 'We answer in writing, with a proposal for what to switch on and what it costs. No call, no meeting you have to find time for.',
          primaryCta: { label: 'Send an enquiry', href: '#upit' },
          secondaryCta: { label: 'See the pricing', href: '/en/pricing' },
        }),
        form({
          heading: 'Send an enquiry',
          intro:
            'Tell us what the company does and what your biggest problem is right now. We answer in writing, with a concrete proposal for what to switch on.',
          formKind: 'liro',
          anchor: 'upit',
          whatHappensNext:
            'We read the enquiry and write back. Support goes in writing, to office@konfirs.com, within 24 hours on working days.',
        }),
        faq({
          heading: 'Before you write',
          items: [
            {
              question: 'Can I try it on my own data?',
              answer:
                'There is no trial account. Once you decide, we open a real account and move your data across, and invoices from Excel come in in five minutes.',
            },
            {
              question: 'Where do I sign in once the account is open?',
              answer:
                'Liro Business Apps has its own sign-in, inside the application. You get the address together with your sign-in details.',
            },
            {
              question: 'Does my accountant have to use it too?',
              answer:
                'No. Liro Bridge hands the documents over in the format your accountant already works with, whoever that is.',
            },
          ],
        }),
      ],
    },
    blocks: [
      heroBand({
        label: 'Liro Business Apps',
        heading: 'Napišite nam čime se firma bavi.',
        lead: 'Odgovaramo pisano, sa predlogom šta biste uključili i koliko to košta, radnim danom u roku od 24 sata.',
        primaryCta: { label: 'Pošaljite upit', href: '#upit' },
        secondaryCta: { label: 'Pogledajte cenovnik', href: '/cenovnik' },
      }),
      form({
        heading: 'Pošaljite upit',
        intro:
          'Napišite čime se firma bavi i šta Vam je sada najveći problem. Odgovaramo pisano, sa konkretnim predlogom šta biste uključili.',
        formKind: 'liro',
        anchor: 'upit',
        whatHappensNext: `Čitamo upit i pišemo Vam odgovor. ${SUPPORT_PROMISE}`,
      }),
      faq({
        heading: 'Pre nego što napišete',
        items: [
          {
            question: 'Mogu li da probam na svojim podacima?',
            answer:
              'Probni nalog ne postoji. Kad se odlučite, otvaramo pravi nalog i prenosimo Vaše podatke, a fakture iz Excela uvozimo za pet minuta.',
          },
          {
            question: 'Gde se prijavljujem kad nalog bude otvoren?',
            answer:
              'Liro Business Apps ima svoju prijavu, u samoj aplikaciji. Adresu dobijate sa podacima za prijavu.',
          },
          {
            question: 'Mora li i moj knjigovođa da ga koristi?',
            answer:
              'Ne mora. Liro Bridge predaje dokumente u obliku u kom Vaš knjigovođa već radi, ko god to bio.',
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
          label: 'Vaš klijent je Vaš',
          href: '/za-knjigovodje/vas-klijent-je-vas',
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
