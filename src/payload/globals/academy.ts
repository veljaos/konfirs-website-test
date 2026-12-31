import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { adminOnly, editorOrAdmin } from '../access';

/**
 * Akademija's own settings: the sentences that are a legal obligation, the
 * retention period for a watched test, and the certificate that is allowed to
 * sign a Potvrda.
 *
 * Everything here is empty until Veljko writes it, and two of these fields
 * are load-bearing rather than decorative:
 *
 *  - a proctored test cannot be published while the consent text or the
 *    retention period is empty (see hooks/academy-proctoring-guard);
 *  - the signing queue refuses a PDF signed by anybody but the certificate
 *    named here.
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
          name: 'proctoringArrangement',
          label: 'Drugi način polaganja',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Šta radi neko ko ne može da koristi kameru ili da podeli ekran, na primer zbog invaliditeta. Stoji na strani ispita i na strani obuke, pre plaćanja. Prazno, piše da nam se javi pisano i da tražimo drugi način.',
          },
        },
        {
          name: 'retentionDays',
          type: 'number',
          min: 1,
          max: 45,
          defaultValue: 45,
          admin: {
            description:
              'Koliko se najduže čuva snimak ispita, u danima. Snimak se briše čim predavač označi da nema zloupotrebe. Ako postoji sumnja, ostaje do odluke, a nikada duže od ovoga. Najviše 45.',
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
          name: 'senderEmail',
          type: 'text',
          defaultValue: 'office@konfirs.com',
          validate: (value: unknown) => {
            if (typeof value !== 'string' || !value.includes('@')) return 'Upišite imejl adresu.';
            const allowed = (process.env.MAIL_VERIFIED_DOMAINS ?? '')
              .split(',')
              .map((domain) => domain.trim().toLowerCase())
              .filter(Boolean);
            if (!allowed.length) return true;
            const domain = value.split('@').at(-1)?.toLowerCase() ?? '';
            return allowed.includes(domain)
              ? true
              : `Domen ${domain} nije potvrđen za slanje pošte. Potvrđeni: ${allowed.join(', ')}.`;
          },
          admin: {
            description:
              'Sa koje adrese stižu poruke Akademije. Sme biti samo adresa na domenu koji je pošiljalac potvrdio za slanje, da jedna greška u kucanju ne zaustavi svaku poruku.',
          },
        },
        {
          name: 'fiscalLine',
          type: 'textarea',
          defaultValue: 'Fiskalni račun šaljemo na ovu imejl adresu.',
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
          name: 'signingDays',
          label: 'Sertifikat potpisujemo za, radnih dana',
          type: 'number',
          min: 1,
          max: 30,
          defaultValue: 3,
          admin: {
            description:
              'Računa se od dana kada je ispit položen, bez vikenda i neradnih dana. Polaznik vidi taj datum, a podsetnik stoji u „Za uraditi”.',
          },
        },
        {
          name: 'signingNote',
          label: 'Kada potpisujemo sertifikat',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Rečenica koju polaznik pročita čim položi ispit. {{datum}} je dan do kada je sertifikat potpisan, {{radnih_dana}} broj iznad. Prazno, piše ista rečenica sa datumom.',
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
