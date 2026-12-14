import Link from 'next/link';

/** The way into the queue of documents waiting for Veljko's signature. */
export function SigningLink() {
  return (
    <Link href="/admin/za-potpis" style={{ display: 'block', padding: '0.5rem 0' }}>
      Dokumenti za potpis
    </Link>
  );
}
