import type { ServerComponentProps } from 'payload';
import Link from 'next/link';
import { isEditor, type Role } from '@/lib/access';
import { outOfDate } from '@/lib/english/everywhere';
import { STALE } from '@/lib/english/words';

/** On the first screen: which documents have an English that fell behind. */
export async function EnglishCount({ payload, user }: ServerComponentProps) {
  if (!isEditor((user ?? null) as { id: string | number; roles?: Role[] | null } | null)) {
    return null;
  }
  const list = await outOfDate(payload);
  if (!list.length) return null;

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '0.25rem',
        padding: '0.75rem 1rem',
        marginBottom: '1.5rem',
      }}
    >
      <strong>
        {STALE}: {list.length}
      </strong>
      <p style={{ margin: '0.25rem 0 0' }}>
        {list.slice(0, 20).map((one, index) => (
          <span key={`${one.collection}-${String(one.id)}`}>
            {index ? ', ' : ''}
            <Link
              href={
                one.id === null
                  ? `/admin/globals/${one.collection}?locale=en`
                  : `/admin/collections/${one.collection}/${String(one.id)}?locale=en`
              }
              style={{ textDecoration: 'underline' }}
            >
              {one.title}
            </Link>{' '}
            {one.stale + one.missing}
          </span>
        ))}
        {list.length > 20 ? ` i još ${String(list.length - 20)}` : ''}. Srpski tekst je promenjen
        posle prevoda. Uz dokument piše koje rečenice.
      </p>
    </div>
  );
}
