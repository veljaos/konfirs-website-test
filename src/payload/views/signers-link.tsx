import Link from 'next/link';

/** The way into who is allowed to sign a document. */
export function SignersLink() {
  return (
    <Link href="/admin/potpisnici" style={{ display: 'block', padding: '0.5rem 0' }}>
      Dozvoljeni potpisnici
    </Link>
  );
}
