import Link from 'next/link';

/**
 * Where the allowed signers are, and why they are not fields here.
 *
 * There used to be two text fields: the certificate's subject line and its
 * serial number. Typing a subject line means typing the holder's personal
 * number into a database, and a typed string is not a certificate anyway.
 * The list lives on its own page, and an entry is added by uploading
 * something the person signed.
 */
export function SignersNote() {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <p style={{ margin: 0, maxWidth: '40rem' }}>
        Ko sme da potpiše dokument stoji na strani{' '}
        <Link href="/admin/potpisnici">Dozvoljeni potpisnici</Link>. Potpisnik se ne upisuje nego se
        dodaje otpremanjem bilo kog PDF-a koji je njegovim sertifikatom potpisan: pamti se otisak
        sertifikata, a ne red sa ličnim brojem. Dok je ta lista prazna, nijedan potpisan dokument ne
        prolazi.
      </p>
    </div>
  );
}
