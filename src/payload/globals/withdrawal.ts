import { COMPLAINT_MONTHS } from '@/lib/legal/values';
import type { Field, GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { adminOnly, editorOrAdmin } from '../access';
import { documentBlocks } from '../fields/document-blocks';
import { WORDS_HINT } from '../../lib/commerce/withdrawal/words';

const LAW = 'Zakon o zaštiti potrošača (SG RS 35/2026)';

const days = (name: string, label: string, value: number, description: string): Field => ({
  name,
  label,
  type: 'number',
  min: 1,
  max: 60,
  required: true,
  defaultValue: value,
  admin: { width: '33%', description },
});

const text = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'textarea',
  localized: true,
  admin: { description },
});

/**
 * What a private person is told and agrees to when they buy, and what
 * happens when they change their mind.
 *
 * Every sentence and every period is here, because the law is new and a
 * lawyer has yet to read it. An order keeps its own copy of what its buyer
 * read, so a change here never reaches back.
 */
export const Withdrawal: GlobalConfig = {
  slug: 'withdrawal',
  label: 'Kupovina i odustanak',
  hooks: { afterChange: [logGlobalChanges('withdrawal')] },
  admin: {
    group: 'Prodaja',
    description:
      'Šta fizičko lice pročita i označi kada kupuje, šta mu stigne imejlom i kako odustaje. Firma ovo pravo nema: za nju je poslednji tekst. Promena ovde ne menja ono što je već kupljeno.',
  },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'Rokovi',
      fields: [
        {
          type: 'row',
          fields: [
            days('days', 'Rok za odustanak, u danima', 14, `${LAW}, član 29.`),
            days(
              'months',
              'Produženje ako kupac nije obavešten, u mesecima',
              12,
              `${LAW}, član 30. stav 6.`,
            ),
            days(
              'returnDays',
              'Rok za povraćaj novca, u danima',
              14,
              `${LAW}, član 35. Teče od prijema izjave.`,
            ),
            {
              name: 'complaintMonths',
              label: 'Koliko se čuva reklamacija, u mesecima',
              type: 'number',
              min: COMPLAINT_MONTHS,
              max: 120,
              defaultValue: COMPLAINT_MONTHS,
              admin: {
                width: '33%',
                description: `${LAW}, član 63. stav 6: najmanje dve godine od prijema. Posle toga se rešena reklamacija briše sama.`,
              },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Pre plaćanja, za fizičko lice',
      fields: [
        text(
          'notice',
          'Obaveštenje o pravu na odustanak',
          `Stoji iznad dugmeta za kupovinu, na strani za odustanak i u ugovoru. Traži ga ${LAW}, član 27. ${WORDS_HINT}`,
        ),
        {
          name: 'button',
          label: 'Šta piše na dugmetu',
          type: 'text',
          localized: true,
          admin: {
            description: `Mora jasno da kaže da poručivanje znači i plaćanje: bez toga porudžbina kupca ne obavezuje (${LAW}, član 32. st. 5. i 6.).`,
          },
        },
        text(
          'consentContent',
          'Rečenica za digitalni sadržaj',
          'Kupac je označava sam, nikada nije unapred označena. Za obuku na kojoj je izabrano „Digitalni sadržaj”.',
        ),
        text(
          'consentService',
          'Rečenica za uslugu',
          'Za obuku na kojoj je izabrano „Usluga”, uživo ili snimljenu.',
        ),
        text(
          'consentSubscription',
          'Rečenica za pretplatu',
          'Za pretplatu na bazu znanja ili drugi paket koji traje.',
        ),
        text(
          'withoutConsent',
          'Šta piše ako rečenica nije označena',
          'Kupac bez nje može da kupi, a pristup se otvara kada rok istekne.',
        ),
      ],
    },
    {
      type: 'collapsible',
      label: 'Ugovor koji stiže imejlom, kao PDF',
      fields: [
        documentBlocks({
          name: 'contract',
          label: 'Ugovor, obaveštenje i potvrda saglasnosti',
          description: `Šalje se odmah posle kupovine, na srpskom. Dok ne ode, pristup se ne otvara. ${WORDS_HINT}`,
          localized: false,
        }),
        documentBlocks({
          name: 'form',
          label: 'Propisani obrazac za odustanak',
          description:
            'Pravilnik o obliku i sadržini obrasca za odustanak (SG RS 82/2026). Reči su propisane, pa ih menjajte samo ako se promeni pravilnik. Stoji na kraju ugovora i na strani za odustanak.',
          localized: false,
        }),
      ],
    },
    {
      type: 'collapsible',
      label: 'Kada kupac odustane',
      fields: [
        text(
          'pageLead',
          'Uvod na strani za odustanak',
          'Jedna ili dve rečenice iznad obrasca. Obaveštenje stoji ispod njih.',
        ),
        text(
          'receipt',
          'Potvrda prijema',
          `Šalje se odmah, uz tekst same izjave: traži je ${LAW}, član 29. ${WORDS_HINT}`,
        ),
        text(
          'returned',
          'Poruka kada je novac vraćen',
          'Šalje se kada na odustanku upišete dan povraćaja. Prazno, poruka se ne šalje.',
        ),
      ],
    },
    {
      type: 'collapsible',
      label: 'Za firmu',
      fields: [
        {
          name: 'companyDays',
          label: 'Besplatno otkazivanje, radnih dana pre početka',
          type: 'number',
          min: 0,
          max: 60,
          defaultValue: 5,
        },
        text(
          'companyTerms',
          'Uslovi za firmu',
          'Vidi ih samo kupac sa PIB-om, na strani za kupovinu. {{radnih_dana}} je broj iznad.',
        ),
      ],
    },
  ],
};
