import Link from 'next/link';

/** The way into the history of every figure. */
export function ValuesLink() {
  return (
    <Link href="/admin/vrednosti" style={{ display: 'block', padding: '0.5rem 0' }}>
      Vrednosti kroz vreme
    </Link>
  );
}
