import type { ServerComponentProps } from 'payload';
import Link from 'next/link';
import { isEditor, type Role } from '@/lib/access';
import { countUnread, UNREAD } from '@/lib/payload/unread';

const only = (slug: string) =>
  `/admin/collections/${slug}?where[or][0][and][0][placeholderNote][exists]=true&limit=50`;

/** On the first screen: how many texts are still the ones we wrote. */
export async function UnreadCount({ payload, user }: ServerComponentProps) {
  if (!isEditor((user ?? null) as { id: string | number; roles?: Role[] | null } | null)) {
    return null;
  }
  const { total, by } = await countUnread(payload);
  if (!total) return null;

  return (
    <div
      id="neprocitano"
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '0.25rem',
        padding: '0.75rem 1rem',
        marginBottom: '1.5rem',
      }}
    >
      <strong>
        {UNREAD}: {total}
      </strong>
      <p style={{ margin: '0.25rem 0 0' }}>
        {by.map((one, index) => (
          <span key={one.slug}>
            {index ? ', ' : ''}
            <Link href={only(one.slug)} style={{ textDecoration: 'underline' }}>
              {one.label}
            </Link>{' '}
            {one.count}
          </span>
        ))}
        . Ono što je objavljeno vidi se i nalazi i sa ovom napomenom. Kada tekst pročitate, označite
        ga na listi i izaberite „Pročitano”.
      </p>
    </div>
  );
}
