import Link from 'next/link';

/** The way into the invoices that still have to reach SEF. */
export function SefLink() {
  return (
    <Link href="/admin/sef" style={{ display: 'block', padding: '0.5rem 0' }}>
      Čeka slanje na SEF
    </Link>
  );
}
