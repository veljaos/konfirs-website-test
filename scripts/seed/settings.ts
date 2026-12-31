import { SEVERANCE_VIEWS } from './severance-views';
import { activity } from '../migrate/round-thirteen-facts';
import type { Payload } from 'payload';
import { BUNDLED_PARAMETERS } from '../../src/lib/calculators/parameters';
import { BUNDLED_STATUTORY } from '../../src/lib/calculators/statutory';
import { BUNDLED_HOLIDAYS } from '../../src/lib/deadlines';
import { seedLegal } from './legal';
import { seedReminders, seedWithdrawal } from './withdrawal';
import { hasRows, isoDay, placeholder, seedGlobal, upsert } from './helpers';
import { dayWindow } from '@/lib/time/day';

/**
 * The chrome of each host, and the two data globals. Everything here is
 * editable in the admin afterwards; this is the first state, not the only
 * one.
 */
/**
 * The company, as it is printed: Veljko's own answers, not a stand-in. The
 * account number is on every invoice the company issues, so it belongs in
 * the repository; nothing here is a secret.
 */
const COMPANY = {
  email: 'office@konfirs.com',
  companyName: 'Konfirs d.o.o. Beograd',
  address: 'Timočka 22, 11118 Beograd',
  pib: '114457216',
  mb: '22026429',
} as const;

export async function seedSettings(payload: Payload): Promise<void> {
  await seedGlobal(
    payload,
    'siteSettings',
    {
      sites: [
        {
          site: 'www',
          tagline: 'Računovodstvo i administracija, sa aplikacijom',
          // Four links and one action, as the board has it. Liro is not in
          // the navigation: it has its own band on the home page.
          nav: [
            { label: 'Računovodstvo', href: '/racunovodstvo' },
            { label: 'Administracija', href: '/administracija' },
            { label: 'Konsalting', href: '/konsalting' },
            {
              label: 'Znanje',
              href: '/znanje',
              // The blog and everything Znanje gathers sit under it in the
              // header, so a reader inside a text still sees where they are.
              covers: '/blog,/baza-znanja,/recnik,/dokumenti,/kalkulatori',
            },
          ],
          footerColumns: [
            {
              heading: 'Usluge',
              links: [
                { label: 'Računovodstvo', href: '/racunovodstvo' },
                { label: 'Za preduzetnike', href: '/za-preduzetnike' },
                { label: 'Administracija', href: '/administracija' },
                { label: 'Osnivanje firme', href: '/osnivanje-firme' },
                { label: 'Likvidacija', href: '/likvidacija' },
                { label: 'Za strance', href: '/poslovanje-u-srbiji-za-strance' },
                { label: 'Konsalting', href: '/konsalting' },
                { label: 'Prelazak kod nas', href: '/prelazak' },
                { label: 'Predaja kancelarije', href: '/predaja-kancelarije' },
                { label: 'Saradnja', href: '/saradnja' },
                { label: 'Cenovnik dodatnih usluga', href: '/cenovnik' },
              ],
            },
            {
              heading: 'Znanje',
              links: [
                { label: 'Blog', href: '/blog' },
                { label: 'Kalkulatori', href: '/kalkulatori' },
                { label: 'Dokumenti', href: '/dokumenti' },
                { label: 'Kalendar rokova', href: '/kalendar-rokova' },
                { label: 'Srednji kurs', href: '/srednji-kurs' },
                { label: 'Šifarnici', href: '/sifarnici' },
                { label: 'Programi', href: '/programi' },
                { label: 'Baza znanja', href: '/baza-znanja' },
              ],
            },
          ],
          contact: {
            ...COMPANY,
            note: 'Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.',
          },
          // No announcement bar: the boards do not have one, and the page
          // opens with the heading, not with a strip above it.
          announcement: { enabled: false },
          primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        },
        {
          site: 'liro',
          tagline: 'Poslovne aplikacije koje rade sa Vašim knjigovođom',
          // Board 8: four items, and the two buttons on the right are the
          // Liro login (LIRO_APP_URL) and the demo.
          nav: [
            { label: 'Moduli', href: '/moduli' },
            { label: 'Cenovnik', href: '/cenovnik' },
            { label: 'Za knjigovođe', href: '/za-knjigovodje' },
            { label: 'Dokumentacija', href: '/dokumentacija' },
          ],
          footerColumns: [
            {
              heading: 'Proizvod',
              links: [
                { label: 'Moduli', href: '/moduli' },
                { label: 'Cenovnik', href: '/cenovnik' },
                { label: 'Uvoz iz Excela', href: '/uvoz-iz-excela' },
                { label: 'Dokumentacija', href: '/dokumentacija' },
                { label: 'Changelog', href: '/changelog' },
              ],
            },
            {
              heading: 'Za knjigovođe',
              links: [
                { label: 'Partnerski program', href: '/za-knjigovodje' },
                { label: 'Vaš klijent je Vaš', href: '/za-knjigovodje/vas-klijent-je-vas' },
                { label: 'Nađi knjigovođu', href: '/nadji-knjigovodju' },
                { label: 'Prijava partnera', href: '/partner' },
              ],
            },
          ],
          contact: {
            ...COMPANY,
            note: 'Podrška ide pisano, na imejl adresu. Odgovaramo radnim danom u roku od 24 sata.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Isprobajte demo', href: '/demo' },
        },
        {
          site: 'intelligence',
          tagline: 'Operaciona istraživanja i statistika za poslovne odluke',
          nav: [
            { label: 'Finansijski direktor', href: '/finansijski-direktor' },
            { label: 'Metode', href: '/metode' },
            { label: 'Kako radimo', href: '/kako-radimo' },
            { label: 'Studije', href: '/studije' },
            { label: 'Cena', href: '/cena' },
          ],
          footerColumns: [
            {
              heading: 'Usluge',
              links: [
                { label: 'Finansijski direktor', href: '/finansijski-direktor' },
                { label: 'Jedno pitanje', href: '/jedno-pitanje' },
                { label: 'Metode', href: '/metode' },
                { label: 'Kako radimo', href: '/kako-radimo' },
                { label: 'Cena', href: '/cena' },
              ],
            },
            {
              heading: 'Čitanje',
              links: [
                { label: 'Studije slučaja', href: '/studije' },
                { label: 'Arhiva pitanja', href: '/arhiva-pitanja' },
                { label: 'Blog', href: '/blog' },
              ],
            },
            {
              heading: 'Konfirs',
              links: [
                { label: 'Računovodstvo', href: 'https://konfirs.com/racunovodstvo' },
                { label: 'Konfirs Insights', href: 'https://insights.konfirs.com' },
              ],
            },
          ],
          contact: {
            ...COMPANY,
            note: 'Pitanje se postavlja pisano, zajedno sa podacima. Tako odgovor ima osnov.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        },
        {
          site: 'insights',
          tagline: 'Izveštaji koje vlasnik razume',
          // Board 9: three links and the trial button.
          nav: [
            { label: 'Primeri izveštaja', href: '/primeri-izvestaja' },
            { label: 'Rečnik', href: '/recnik' },
            { label: 'Cena', href: '/cenovnik' },
          ],
          footerColumns: [
            {
              heading: 'Usluga',
              links: [
                { label: 'Probni izveštaj', href: '/probni-izvestaj' },
                { label: 'Primeri izveštaja', href: '/primeri-izvestaja' },
              ],
            },
            {
              heading: 'Da se razumemo',
              links: [
                { label: 'Kako čitati bilans', href: '/kako-citati-bilans' },
                { label: 'Rečnik pojmova', href: '/recnik' },
              ],
            },
          ],
          contact: {
            ...COMPANY,
            note: 'Pošaljite bilans i dobijate izveštaj, pisano, u roku od 48 časova.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
        },
        {
          site: 'akademija',
          tagline: 'Kursevi za vlasnike i za knjigovođe',
          // "Obuke" is a link and not the header's filled button. A filled
          // button in the header competes with the page's own primary
          // action on every single page, and the catalogue is navigation,
          // not a call to action.
          nav: [
            { label: 'Obuke', href: '/kursevi' },
            { label: 'Provera dokumenta', href: '/provera' },
            { label: 'Blog', href: '/blog' },
          ],
          footerColumns: [
            {
              heading: 'Akademija',
              links: [
                { label: 'Obuke', href: '/kursevi' },
                { label: 'Provera dokumenta', href: '/provera' },
                { label: 'Česta pitanja', href: '/#pitanja' },
                { label: 'Moje obuke', href: '/nalog/obuke' },
                { label: 'Javite mi kada bude novih obuka', href: '/#prijava' },
                { label: 'Odustanak od kupovine', href: '/odustanak' },
              ],
            },
          ],
          contact: {
            ...COMPANY,
            note: 'Prijavu i odgovore šaljemo na Vašu imejl adresu, radnim danom u roku od 24 sata.',
          },
          announcement: { enabled: false },
          // No filled button in the header. The page's own action is the
          // one that should be filled.
          // An empty group, not null: Payload walks into a group field
          // before it validates, and a null there throws before anything is
          // written. Empty means no label and no address, which every reader
          // of this setting already treats as "no button".
          primaryCta: {},
        },
      ],
    },
    (current) => hasRows(current.sites),
  );

  await seedGlobal(
    payload,
    'billing',
    {
      companyName: COMPANY.companyName,
      pib: COMPANY.pib,
      mb: COMPANY.mb,
      address: 'Timočka 22',
      city: '11118 Beograd',
      activityCode: '6920',
      activityName: 'Računovodstvene, knjigovodstvene i revizorske delatnosti; poresko savetovanje',
      vatRegistered: true,
      bankName: 'Erste Bank a.d. Novi Sad',
      // Bank code 340. Eighteen digits with the dashes in: the IPS QR code
      // strips them itself.
      bankAccount: '340-0001000152520-11',
      paymentCode: '221',
      validDays: 15,
      purpose: 'Pretplata po predračunu',
      signatory: 'Veljko Stanojević, direktor',
    },
    // `companyName` has a default, so it is filled on an untouched global.
    // The account number is the one field nobody can guess from a schema.
    (current) => Boolean(current.bankAccount),
  );
  await activity(payload);

  await seedGlobal(
    payload,
    'calculatorParameters',
    {
      years: BUNDLED_PARAMETERS.map((row) => ({
        year: row.year,
        validFrom: new Date(Date.UTC(row.year, 0, 1)).toISOString(),
        confirmed: row.confirmed,
        salary: {
          minimumBase: row.salary.minimumBase,
          maximumBase: row.salary.maximumBase,
          taxFreeAmount: row.salary.taxFreeAmount,
          incomeTaxRate: row.salary.incomeTaxRate,
          pensionEmployee: row.salary.pensionEmployee,
          pensionEmployer: row.salary.pensionEmployer,
          healthEmployee: row.salary.healthEmployee,
          healthEmployer: row.salary.healthEmployer,
          unemploymentEmployee: row.salary.unemploymentEmployee,
        },
        vat: {
          registrationThreshold: row.vat.registrationThreshold,
          standardRate: row.vat.standardRate,
          reducedRate: row.vat.reducedRate,
        },
        flatTax: {
          revenueLimit: row.flatTax.revenueLimit,
          activities: row.flatTax.activities.map((activity) => ({
            code: activity.code,
            label: activity.label,
            coefficient: activity.startingBase,
          })),
        },
        formation: {
          aprFeeDoo: row.formation.aprFeeDoo,
          aprFeeEntrepreneur: row.formation.aprFeeEntrepreneur,
          minimumCapital: row.formation.minimumCapital,
        },
      })),
    },
    (current) => hasRows(current.years),
  );

  await seedStatutoryFigures(payload);

  await seedGlobal(
    payload,
    'deadlines',
    {
      items: [
        {
          title: 'PPP-PD za zarade isplaćene prethodnog meseca',
          description:
            'Prijava se predaje pre isplate. Ako u mesecu nije bilo isplate, prijave nema.',
          profiles: ['employer', 'doo'],
          recurrence: 'monthly',
          dayOfMonth: 5,
          authority: 'Poreska uprava',
          formName: 'PPP-PD',
        },
        {
          title: 'Paušalni porez i doprinosi',
          description: 'Tri uplatnice, po rešenju. Iznos se ne menja tokom godine.',
          profiles: ['pausalac'],
          recurrence: 'monthly',
          dayOfMonth: 15,
          authority: 'Poreska uprava',
        },
        {
          title: 'PDV prijava i uplata',
          description: 'Za mesečne obveznike, za prethodni mesec.',
          profiles: ['vat'],
          recurrence: 'monthly',
          dayOfMonth: 15,
          authority: 'Poreska uprava',
          formName: 'PP PDV',
        },
        {
          title: 'Akontacija poreza na dobit',
          description: 'Mesečna akontacija po poreskoj prijavi za prethodnu godinu.',
          profiles: ['doo'],
          recurrence: 'monthly',
          dayOfMonth: 15,
          authority: 'Poreska uprava',
        },
        {
          title: 'Doprinosi preduzetnika koji vodi knjige',
          description: 'Akontacija doprinosa na osnovicu iz rešenja.',
          profiles: ['preduzetnik-knjige'],
          recurrence: 'monthly',
          dayOfMonth: 15,
          authority: 'Poreska uprava',
        },
        {
          title: 'Godišnji finansijski izveštaj za APR',
          description: 'Redovan godišnji izveštaj za prethodnu poslovnu godinu.',
          profiles: ['doo'],
          recurrence: 'yearly',
          dayOfMonth: 30,
          month: 6,
          authority: 'APR',
        },
        {
          title: 'Poreska prijava za porez na dobit',
          description: 'Prijava sa poreskim bilansom, za prethodnu godinu.',
          profiles: ['doo'],
          recurrence: 'yearly',
          dayOfMonth: 29,
          month: 6,
          authority: 'Poreska uprava',
          formName: 'PDP',
        },
        {
          title: 'Poreska prijava preduzetnika',
          description: 'Prijava za prihode od samostalne delatnosti za prethodnu godinu.',
          profiles: ['preduzetnik-knjige'],
          recurrence: 'yearly',
          dayOfMonth: 15,
          month: 4,
          authority: 'Poreska uprava',
          formName: 'PPDG-1S',
        },
        {
          title: 'Godišnji porez na dohodak građana',
          description: 'Za fizička lica sa prihodom preko propisanog iznosa.',
          profiles: ['pausalac', 'preduzetnik-knjige', 'doo'],
          recurrence: 'yearly',
          dayOfMonth: 15,
          month: 5,
          authority: 'Poreska uprava',
          formName: 'PPDG-2R',
        },
        {
          title: 'Popis na kraju godine',
          description: 'Zalihe, osnovna sredstva i obaveze, sa odlukom o popisu.',
          profiles: ['doo', 'preduzetnik-knjige'],
          recurrence: 'yearly',
          dayOfMonth: 31,
          month: 12,
        },
      ],
    },
    (current) => hasRows(current.items),
  );

  // The account the Akademija is paid into. It is a row rather than a field
  // because an account changes, and a document keeps the one it was issued
  // with.
  await upsert(
    payload,
    'bankAccounts',
    { number: { equals: '340-0001000152520-11' } },
    {
      number: '340-0001000152520-11',
      bank: 'Erste Bank a.d. Novi Sad',
      inUseFrom: isoDay(2026, 1, 1),
      forAcademy: true,
      statementMapping: {
        delimiter: ';',
        date: 'Datum',
        amount: 'Iznos',
        payerName: 'Nalogodavac',
        payerAccount: 'Racun',
        model: 'Model',
        reference: 'Poziv na broj',
        purpose: 'Svrha',
        decimalComma: true,
      },
    },
  );

  await seedWithdrawal(payload);
  await seedLegal(payload);
  await seedReminders(payload);

  await seedGlobal(
    payload,
    'academy',
    {
      // Veljko's own words are what a learner must read before a watched
      // test, so what is seeded here is marked as a placeholder and the
      // publish guard keeps a watched test a draft until it is replaced.
      proctoringConsent: placeholder(
        'tekst pristanka za nadzirani ispit: šta se snima, zašto, ko to gleda i koliko dugo se čuva',
      ),
      proctoringPrivacy: placeholder('obaveštenje o obradi podataka za nadzirani ispit'),
      signatureName: 'Veljko Stanojević',
      signatureTitle: 'ovlašćeni računovođa',
      senderEmail: COMPANY.email,
      place: 'Beograd',
      lecturer: 'Veljko Stanojević, ovlašćeni računovođa',
      numberPrefix: 'KA',
      retentionDays: 45,
      signingDays: 3,
    },
    (current) => Boolean(current.signatureName),
  );

  // Neradni dani. One row per day, so a new year is typed into the admin and
  // nothing is deployed. The same list is bundled with the code as a safety
  // net for a database that cannot be reached.
  for (const holiday of BUNDLED_HOLIDAYS) {
    // Found by the window of instants that mean this day, not by one exact
    // instant: a date field is a timestamp, and the row was written by
    // whatever machine wrote it. Looking for UTC midnight alone found
    // nothing on a server in Belgrade, and the insert then hit the unique
    // index, so seeding twice failed.
    const window = dayWindow(holiday.date);
    await upsert(
      payload,
      'holidays',
      {
        and: [
          { date: { greater_than_equal: window.from } },
          { date: { less_than_equal: window.to } },
        ],
      },
      { date: holiday.date, name: holiday.name },
    );
  }
}

/** The reference rate and the average salary, on a database that has neither. */
export async function seedStatutoryFigures(payload: Payload): Promise<void> {
  const { referenceRates, averageWages, meetings, ...rest } = BUNDLED_STATUTORY;
  await seedGlobal(
    payload,
    'statutoryFigures',
    {
      ...rest,
      referenceRates,
      meetings,
      averageWages: averageWages.map(({ publishedIn, month, ...one }) => ({
        ...one,
        month: `${month}-01`,
        source: publishedIn,
      })),
      severanceViews: SEVERANCE_VIEWS,
    },
    (current) => hasRows(current.referenceRates) || hasRows(current.averageWages),
  );
}
