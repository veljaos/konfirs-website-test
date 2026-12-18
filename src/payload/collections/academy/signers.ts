import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin } from '../../access';

/**
 * Who is allowed to sign a Konfirs Akademija document.
 *
 * A certificate, not a name. The obvious design is a field where somebody
 * types the signer's subject line, and it is wrong twice over: a Serbian
 * qualified certificate's subject carries the holder's personal number, so
 * configuring a signer would mean typing one into a database; and a subject
 * line is a string anybody could write, while a fingerprint is the
 * certificate itself.
 *
 * So an entry is added by uploading any PDF signed with the certificate.
 * The worker reads it, and what is stored is the SHA-256, the holder's
 * name, the issuer and the validity dates. The personal number is masked
 * before it is ever written down.
 *
 * While this list is empty, a signed upload is refused. "Empty" is not
 * "anybody": a list that accepted every trusted qualified signature would
 * accept a document signed by somebody else entirely.
 *
 * Expect at least two entries: the eUprava cloud certificate, issued under
 * EID RS Sign, and the identity card certificate, issued under MUP Gradjani
 * CA 4.
 */
export const AllowedSigners: CollectionConfig = {
  slug: 'allowedSigners',
  labels: { singular: 'Dozvoljeni potpisnik', plural: 'Dozvoljeni potpisnici' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'holder',
    defaultColumns: ['holder', 'issuer', 'notAfter', 'active'],
    description:
      'Sertifikati kojima smemo da verujemo kad potpišu dokument. Dodaju se otpremanjem bilo kog PDF-a potpisanog tim sertifikatom, na strani „Dozvoljeni potpisnici”. Dok je lista prazna, nijedan potpisan dokument se ne prima.',
  },
  access: {
    read: editorOrAdmin,
    // Written by the page that reads the certificate out of an upload.
    create: () => false,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'sha256',
      label: 'Otisak sertifikata',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description: 'SHA-256 samog sertifikata. Po ovome se potpisnik prepoznaje.',
      },
    },
    { name: 'holder', label: 'Vlasnik', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'issuer', label: 'Izdavalac', type: 'text', admin: { readOnly: true } },
    {
      name: 'subject',
      label: 'Subjekat sertifikata',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Lični broj je zamenjen oznakom pre nego što je upisan.',
      },
    },
    { name: 'notBefore', label: 'Važi od', type: 'date', admin: { readOnly: true } },
    {
      name: 'notAfter',
      label: 'Važi do',
      type: 'date',
      index: true,
      admin: {
        readOnly: true,
        description: 'Trideset dana pre isteka, strana „Dozvoljeni potpisnici” to kaže.',
      },
    },
    {
      name: 'active',
      label: 'U upotrebi',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Isključeno znači da potpis tim sertifikatom više ne prolazi. Red se ne briše, da bi se znalo šta je nekad bilo dozvoljeno.',
      },
    },
    {
      name: 'note',
      label: 'Napomena',
      type: 'textarea',
      admin: { description: 'Na primer: „eUprava, oblak” ili „lična karta”.' },
    },
  ],
  timestamps: true,
};
