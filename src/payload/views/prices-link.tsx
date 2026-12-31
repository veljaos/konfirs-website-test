import Link from 'next/link';
import type { ServerProps } from 'payload';
import { isEditor, type Role } from '@/lib/access';

/** "Cene", one click from anywhere in the admin. */
export function PricesLink({ user }: ServerProps) {
  if (!isEditor(user as unknown as { id: string | number; roles?: Role[] | null } | null)) {
    return null;
  }
  return (
    <Link className="nav__link" href="/admin/cene">
      <span className="nav__link-label">Cene</span>
    </Link>
  );
}
