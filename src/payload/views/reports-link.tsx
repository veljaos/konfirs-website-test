import Link from 'next/link';

/** The one way into the reports page, under the collection list. */
export function ReportsLink() {
  return (
    <Link href="/admin/izvestaji" style={{ display: 'block', padding: '0.5rem 0' }}>
      Izveštaji
    </Link>
  );
}
