import type { Payload } from 'payload';
import { BUNDLED_PARAMETERS } from '../../src/lib/calculators/parameters';

/**
 * The chrome of each host, and the two data globals. Everything here is
 * editable in the admin afterwards; this is the first state, not the only
 * one.
 */
export async function seedSettings(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'siteSettings',
    overrideAccess: true,
    context: { skipRevalidate: true },
    data: {
      sites: [
        {
          site: 'www',
          tagline: 'Računovodstvo i administracija, sa aplikacijom uz uslugu',
          // Four links and one action, as the board has it. Liro is not in
          // the navigation: it has its own band on the home page.
          nav: [
            { label: 'Računovodstvo', href: '/racunovodstvo' },
            { label: 'Administracija', href: '/administracija' },
            { label: 'Konsalting', href: '/konsalting' },
            { label: 'Znanje', href: '/znanje' },
          ],
          footerColumns: [
            {
              heading: 'Usluge',
              links: [
                { label: 'Računovodstvo', href: '/racunovodstvo' },
                { label: 'Administracija', href: '/administracija' },
                { label: 'Osnivanje firme', href: '/osnivanje-firme' },
                { label: 'Konsalting', href: '/konsalting' },
                { label: 'Prelazak kod nas', href: '/prelazak' },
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
                { label: 'Baza znanja', href: '/baza-znanja' },
              ],
            },
          ],
          contact: {
            email: 'office@konfirs.com',
            companyName: 'Konfirs d.o.o. Beograd',
            address: 'Timočka 22, Vračar, Beograd',
            note: 'Ne držimo telefon. Sve ide pisano, da ostane zapisano i da odgovor bude proveren.',
          },
          social: [{ network: 'linkedin', url: 'https://www.linkedin.com/company/konfirs' }],
          // No announcement bar: the boards do not have one, and the page
          // opens with the heading, not with a strip above it.
          announcement: { enabled: false },
          primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        },
        {
          site: 'liro',
          tagline: 'Poslovne aplikacije koje rade sa Vašim knjigovođom',
          // Board 8: four items, and the two buttons on the right are the
          // Liro login (LIRO_APP_URL) and the trial.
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
                { label: 'Tvoj klijent je tvoj', href: '/za-knjigovodje/tvoj-klijent-je-tvoj' },
                { label: 'Nađi knjigovođu', href: '/nadji-knjigovodju' },
                { label: 'Prijava partnera', href: '/partner' },
              ],
            },
          ],
          contact: {
            email: 'office@konfirs.com',
            companyName: 'Konfirs d.o.o. Beograd',
            note: 'Podrška ide pisano, na e-adresu. Odgovaramo radnim danom u roku od 24 sata.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Probajte besplatno', href: '/probni' },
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
            email: 'office@konfirs.com',
            companyName: 'Konfirs d.o.o. Beograd',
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
            email: 'office@konfirs.com',
            companyName: 'Konfirs d.o.o. Beograd',
            note: 'Pošaljite bilans i dobijate izveštaj. Bez poziva i bez prezentacije.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Probni izveštaj', href: '/probni-izvestaj' },
        },
        {
          site: 'akademija',
          tagline: 'Kursevi za vlasnike i za knjigovođe, uskoro',
          // The academy is one page until the first course exists, so the
          // nav holds nothing that is not written yet.
          nav: [{ label: 'Blog', href: '/blog' }],
          footerColumns: [
            {
              heading: 'Akademija',
              links: [{ label: 'Javite mi kada počne', href: '/#prijava' }],
            },
            {
              heading: 'Konfirs',
              links: [
                { label: 'Računovodstvo', href: 'https://konfirs.com' },
                { label: 'Liro Business Apps', href: 'https://liro.konfirs.com' },
              ],
            },
          ],
          contact: {
            email: 'office@konfirs.com',
            companyName: 'Konfirs d.o.o. Beograd',
            note: 'Prijava i sva komunikacija idu pisano, na e-adresu.',
          },
          announcement: { enabled: false },
          primaryCta: { label: 'Javite mi kada počne', href: '/#prijava' },
        },
      ],
    },
  });

  await payload.updateGlobal({
    slug: 'calculatorParameters',
    overrideAccess: true,
    context: { skipRevalidate: true },
    data: {
      years: BUNDLED_PARAMETERS.map((row) => ({
        year: row.year,
        validFrom: new Date(Date.UTC(row.year, 0, 1)).toISOString(),
        confirmed: row.confirmed,
        salary: {
          minimumGross: row.salary.minimumBase,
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
          municipalityGroups: row.flatTax.municipalityGroups.map((group) => ({
            group: group.group,
            coefficient: group.coefficient,
            municipalities: '',
          })),
          activityCoefficients: row.flatTax.activities.map((activity) => ({
            code: activity.code,
            label: activity.label,
            coefficient: activity.startingBase,
          })),
        },
        formation: {
          aprFeeDoo: row.formation.aprFeeDoo,
          aprFeeEntrepreneur: row.formation.aprFeeEntrepreneur,
          sealAndBank: row.formation.sealAndBank,
          minimumCapital: row.formation.minimumCapital,
        },
      })),
    },
  });

  await payload.updateGlobal({
    slug: 'deadlines',
    overrideAccess: true,
    context: { skipRevalidate: true },
    data: {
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
          formName: 'PPPDV',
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
  });
}
