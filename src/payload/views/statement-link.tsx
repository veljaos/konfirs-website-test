import Link from 'next/link';

/** The way into the statement import. */
export function StatementLink() {
  return (
    <Link href="/admin/izvod" style={{ display: 'block', padding: '0.5rem 0' }}>
      Uvoz izvoda
    </Link>
  );
}
