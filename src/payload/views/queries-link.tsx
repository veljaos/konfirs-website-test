import Link from 'next/link';

/** The way into what people search for. */
export function QueriesLink() {
  return (
    <Link href="/admin/sta-ljudi-traze" style={{ display: 'block', padding: '0.5rem 0' }}>
      Šta ljudi traže
    </Link>
  );
}
