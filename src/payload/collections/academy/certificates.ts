import type { CollectionConfig } from 'payload';
import { CERTIFICATE_STATUS_LABELS, CERTIFICATE_STATUSES } from '@/lib/academy/model';
import { DOCUMENT_LANGUAGES } from '@/lib/academy/documents/worker';
import { adminOnly, anyone, editorOrAdmin, ownedByUser } from '../../access';
import { dayOnlyField } from '../../fields/day';
import { notifyAnswer } from '../../hooks/lesson-answer';

/**
 * A Potvrda or a Sertifikat that was earned.
 *
 * The row is the record; the PDF is a file it points at. Both the unsigned
 * and the signed file are kept, because the signing check compares what came
 * back with what went out, and because a reissue has to be able to say which
 * file the old number pointed at.
 *
 * `sha256` is the hash of the file a learner holds. It is what the
 * verification page compares an uploaded PDF against, and it is the only
 * thing on this row that an employer ever gets to see.
 */
export const Certificates: CollectionConfig = {
  slug: 'certificates',
  labels: { singular: 'Dokument', plural: 'Dokumenti o završetku' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'number',
    defaultColumns: ['number', 'kind', 'holderName', 'course', 'status', 'issuedAt'],
    description: 'Potvrde i sertifikati. Red „Za potpis” čine redovi u stanju „čeka potpis”.',
  },
  access: {
    // A learner reads their own. The verification page reads by number
    // through server code, which overrides access and sends back four fields.
    read: ownedByUser('user'),
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'number',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description:
          'KA-C86A-K842-06FX-4VTR. Izveden iz podataka samog dokumenta i ključa sa servera, pa se ne može ni pogoditi ni izbrojati.',
      },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'potvrda',
      options: [
        { label: 'Potvrda', value: 'potvrda' },
        { label: 'Sertifikat', value: 'sertifikat' },
      ],
    },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    { name: 'enrolment', type: 'relationship', relationTo: 'enrolments', index: true },
    {
      name: 'holderName',
      type: 'text',
      required: true,
      admin: {
        description:
          'Ime onako kako je odštampano. Ispravlja se novim izdavanjem, nikada izmenom već izdatog fajla.',
      },
    },
    {
      name: 'courseTitle',
      type: 'text',
      admin: { description: 'Naziv obuke na dan izdavanja.' },
    },
    { name: 'hours', type: 'number', min: 0 },
    {
      name: 'topics',
      type: 'array',
      fields: [{ name: 'text', type: 'text', required: true }],
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description:
          'Šta obuka uči, na dan izdavanja. Stoji na strani za proveru i u digitalnoj znački.',
      },
    },
    dayOnlyField({
      name: 'lawAsOf',
      label: 'Usklađeno sa propisima na dan',
      admin: { description: 'Štampa se samo kod obuka kod kojih je to uključeno.' },
    }),
    dayOnlyField({
      name: 'edition',
      label: 'Izdanje obuke',
      admin: { description: 'Iz kog dana je sadržaj koji je polaznik prošao.' },
    }),
    dayOnlyField({
      name: 'issuedOn',
      required: true,
      admin: { description: 'Datum koji stoji na dokumentu.' },
    }),
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'queued',
      index: true,
      options: CERTIFICATE_STATUSES.map((value) => ({
        label: CERTIFICATE_STATUS_LABELS[value],
        value,
      })),
    },
    {
      name: 'needsSignature',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Svaki dokument koji Akademija izdaje čeka Vaš kvalifikovani potpis. Dokument koji izdavalac nije potpisao ne govori ništa.',
      },
    },
    {
      name: 'requestedAt',
      type: 'date',
      index: true,
      admin: {
        readOnly: true,
        description:
          'Kada je polaznik zatražio potvrdu. Sertifikat se izdaje sam, potvrda samo na zahtev, pa ovo polje popunjava samo potvrda.',
      },
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'sr-Latn',
      options: DOCUMENT_LANGUAGES.map((value) => ({ label: value, value })),
      admin: {
        description:
          'Jezik koji je polaznik izabrao. Taj se šalje na imejl adresu, a ostali stoje na strani za proveru.',
      },
    },
    {
      name: 'versions',
      type: 'array',
      labels: { singular: 'Jezik', plural: 'Jezici' },
      admin: {
        readOnly: true,
        description:
          'Jedan broj, jedan zapis i po jedan PDF za svaki jezik. Svaki ima svoj otisak, jer je svaki svoj fajl.',
      },
      fields: [
        {
          name: 'lang',
          type: 'select',
          required: true,
          options: DOCUMENT_LANGUAGES.map((value) => ({ label: value, value })),
        },
        {
          name: 'fingerprint',
          type: 'text',
          index: true,
          admin: { description: 'SHA-256 nad kanonskim JSON-om onoga što ova verzija štampa.' },
        },
        { name: 'canonicalJson', type: 'textarea' },
        { name: 'unsignedFile', type: 'relationship', relationTo: 'certificateFiles' },
        { name: 'file', type: 'relationship', relationTo: 'certificateFiles' },
        {
          name: 'fileSha256',
          type: 'text',
          index: true,
          admin: { description: 'Otisak fajla koji polaznik ima u rukama.' },
        },
        { name: 'signed', type: 'checkbox', defaultValue: false },
        { name: 'signedAt', type: 'date' },
        { name: 'signerSerial', type: 'text' },
        { name: 'signerName', type: 'text' },
        { name: 'signerIssuer', type: 'text' },
        { name: 'timestamped', type: 'checkbox', defaultValue: false },
        { name: 'timestampTrusted', type: 'checkbox', defaultValue: false },
        { name: 'signatureSummary', type: 'text' },
      ],
    },
    { name: 'issuedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'badge',
      type: 'group',
      label: 'Open Badge',
      admin: {
        readOnly: true,
        description:
          'Sertifikat je i proverljiva isprava, pa poslodavčev program može da ga proveri bez pitanja nas. Mesto u spisku poništenih dodeljuje se jednom i nikada se ne koristi ponovo.',
      },
      fields: [
        {
          name: 'statusIndex',
          type: 'number',
          index: true,
          unique: true,
          admin: {
            readOnly: true,
            description:
              'Mesto ovog bedža u javnom spisku važenja. Bira se nasumično iz celog spiska, a ne redom: broj je javan, pa bi brojač svakome rekao koliko je bedževa izdato, a dva bedža napravljena u istom trenutku bi uzela isto mesto.',
          },
        },
        { name: 'salt', type: 'text' },
        { name: 'credential', type: 'textarea' },
        { name: 'signed', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'revocation',
      type: 'group',
      fields: [
        { name: 'at', type: 'date' },
        { name: 'reason', type: 'textarea' },
        { name: 'by', type: 'relationship', relationTo: 'users' },
      ],
    },
    {
      name: 'replaces',
      type: 'relationship',
      relationTo: 'certificates',
      admin: { description: 'Broj koji ovaj dokument zamenjuje, posle ispravke imena.' },
    },
    { name: 'renderError', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'actions',
      type: 'ui',
      admin: {
        components: { Field: '@/payload/components/certificate-actions#CertificateActions' },
      },
    },
  ],
};

export const LessonQuestions: CollectionConfig = {
  slug: 'lessonQuestions',
  labels: { singular: 'Pitanje uz lekciju', plural: 'Pitanja uz lekcije' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'question',
    defaultColumns: ['question', 'lesson', 'user', 'answeredAt', 'published'],
    description: 'Pitanja polaznika. Kada odgovorite, polazniku stiže poruka.',
  },
  access: { read: ownedByUser('user'), create: anyone, update: editorOrAdmin, delete: adminOnly },
  hooks: { afterChange: [notifyAnswer] },
  fields: [
    { name: 'lesson', type: 'relationship', relationTo: 'lessons', required: true, index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'question', type: 'textarea', required: true },
    { name: 'askedAt', type: 'date', admin: { readOnly: true } },
    { name: 'answer', type: 'textarea' },
    { name: 'answeredAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Uključeno, pitanje i odgovor stoje ispod lekcije i vide ih svi polaznici.',
      },
    },
    { name: 'notified', type: 'checkbox', defaultValue: false, admin: { readOnly: true } },
  ],
};
