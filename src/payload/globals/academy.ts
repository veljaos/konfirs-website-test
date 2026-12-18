import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { adminOnly, editorOrAdmin } from '../access';

/**
 * Akademija's own settings: the sentences that are a legal obligation, the
 * retention period for a watched test, and the certificate that is allowed to
 * sign a Potvrda.
 *
 * Everything here is empty until Veljko writes it, and three of these fields
 * are load-bearing rather than decorative:
 *
 *  - a proctored test cannot be published while the consent text or the
 *    retention period is empty (see hooks/academy-proctoring-guard);
 *  - the signing queue refuses a PDF signed by anybody but the certificate
 *    named here;
 *  - the refund and withdrawal text is shown on the checkout, and while it is
 *    empty the page says the terms are given in writing on request rather
 *    than inventing them.
 */
export const Academy: GlobalConfig = {
  slug: 'academy',
  label: 'Akademija',
  hooks: { afterChange: [logGlobalChanges('academy')] },
  admin: { group: 'Akademija' },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'Tekstovi koji su zakonska obaveza',
      fields: [
        {
          name: 'proctoringConsent',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Šta se snima, zašto i koliko dugo, običnim rečima. Test nivoa 1 ili 2 ne može da se objavi dok je ovo prazno. Stoji [PLACEHOLDER] dok Veljko ne napiše tekst.',
          },
        },
        {
          name: 'proctoringPrivacy',
          type: 'textarea',
          localized: true,
          admin: { description: 'Pasus za obaveštenje o privatnosti, o nadziranim testovima.' },
        },
        {
          name: 'refundTerms',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Povraćaj novca i pravo na odustanak. Stoji na strani za plaćanje. Prazno, strana kaže da se uslovi daju pisano na zahtev.',
          },
        },
        {
          name: 'retentionDays',
          type: 'number',
          min: 1,
          max: 3650,
          admin: {
            description:
              'Koliko dana se čuva snimak kamere ili ekrana. Nema podrazumevane vrednosti: obećanje koje niko nije dao nije obećanje koje držimo. Test nivoa 1 ili 2 ne može da se objavi dok je ovo prazno.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Ko sme da potpiše potvrdu',
      fields: [
        {
          name: 'signersNote',
          type: 'ui',
          admin: {
            components: { Field: '@/payload/components/signers-note#SignersNote' },
          },
        },
        {
          name: 'signatureName',
          type: 'text',
          defaultValue: 'Veljko Stanojević',
          admin: { description: 'Ime koje se štampa ispod linije za potpis.' },
        },
        {
          name: 'signatureTitle',
          type: 'text',
          defaultValue: 'ovlašćeni računovođa',
          admin: { description: 'Zvanje koje se štampa ispod imena.' },
        },
        {
          name: 'membershipNumber',
          type: 'text',
          defaultValue: '008461',
          admin: { description: 'Štampa se u okviru o autoru i na dokumentu.' },
        },
        {
          name: 'senderEmail',
          type: 'text',
          defaultValue: 'office@konfirs.com',
          validate: (value: unknown) => {
            if (typeof value !== 'string' || !value.includes('@')) return 'An e-mail address.';
            const allowed = (process.env.MAIL_VERIFIED_DOMAINS ?? '')
              .split(',')
              .map((domain) => domain.trim().toLowerCase())
              .filter(Boolean);
            if (!allowed.length) return true;
            const domain = value.split('@').at(-1)?.toLowerCase() ?? '';
            return allowed.includes(domain)
              ? true
              : `The mail provider has not verified ${domain}. Verified: ${allowed.join(', ')}.`;
          },
          admin: {
            description:
              'Sa koje adrese stižu poruke Akademije. Sme biti samo adresa na domenu koji je pošiljalac potvrdio za slanje, da jedna greška u kucanju ne zaustavi svaku poruku.',
          },
        },
        {
          name: 'fiscalLine',
          type: 'textarea',
          defaultValue: 'Fiskalni račun šaljemo na ovu e-adresu.',
          admin: {
            description:
              'Stoji u poruci o primljenoj uplati, i to samo kupcu bez PIB-a: fizičko lice dobija fiskalni račun, a ne fakturu. Kada ESIR bude povezan, ovde se upiše šta tačno stiže i kada.',
          },
        },
        {
          name: 'place',
          type: 'text',
          defaultValue: 'Beograd',
          admin: {
            description:
              'Gde se obuka održava. Štampa se na svakom dokumentu, na jeziku tog dokumenta.',
          },
        },
        {
          name: 'lecturer',
          type: 'text',
          defaultValue: 'Veljko Stanojević, ovlašćeni računovođa',
          admin: { description: 'Ko je predavao, onako kako to ispisuje tabela na potvrdi.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Brojevi i linkovi',
      fields: [
        {
          name: 'numberPrefix',
          type: 'text',
          defaultValue: 'KA',
          admin: { description: 'Slova kojima počinje broj dokumenta: KA-C86A-K842-06FX-4VTR.' },
        },
        {
          name: 'potvrdaNumbered',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description:
              'Uključeno, potvrda nosi svoj broj i QR kod ka strani za proveru, kao i sertifikat, pa poslodavac ili banka mogu sami da provere da je naša. Isključeno, potvrda je običan dopis sa datumom.',
          },
        },
        {
          name: 'signatureBox',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Isključeno, potvrda nema prazan okvir za potpis nego jednu rečenicu da je dokument potpisan elektronski i gde se proverava. Uključite ga samo ako potpisujete alatom koji u taj okvir crta potpis, kao Liro Bridge. eUprava u vidljivi okvir štampa ime iz sertifikata, u kome stoji Vaš JMBG, pa Vi potpisujete bez vidljivog potpisa.',
          },
        },
        {
          name: 'signingNote',
          label: 'Kada potpisujemo sertifikat',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Jedna rečenica koju polaznik pročita čim položi ispit: za koliko vremena potpisujete sertifikat. Prazno ili sa [PLACEHOLDER], polazniku se ne obećava rok, nego samo piše da sertifikat potpisujete i šaljete e-poštom.',
          },
        },
        {
          name: 'linkedinOrganisationId',
          type: 'text',
          admin: {
            description:
              'Konfirsov LinkedIn id firme, da bi „Dodajte na LinkedIn” vezao sertifikat za pravu firmu. Prazno, link i dalje radi.',
          },
        },
      ],
    },
  ],
};
