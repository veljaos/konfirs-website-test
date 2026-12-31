import Link from 'next/link';

export function TrainingReportLink() {
  return (
    <Link href="/admin/izvestaj-obuke" style={{ display: 'block', padding: '0.5rem 0' }}>
      Izveštaj po obuci
    </Link>
  );
}
