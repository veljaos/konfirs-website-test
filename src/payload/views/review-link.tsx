import Link from 'next/link';

/** The way into the queue of attempts a proctor flagged. */
export function ReviewLink() {
  return (
    <Link href="/admin/pregled" style={{ display: 'block', padding: '0.5rem 0' }}>
      Watched tests to review
    </Link>
  );
}
