import Link from 'next/link';
import type { ServerProps } from 'payload';
import { isAdmin, type Role } from '@/lib/access';

/** The way to "Veze i ključevi", for the people who may open it. */
export function ConnectionsLink({ user }: ServerProps) {
  if (!isAdmin(user as unknown as { id: string | number; roles?: Role[] | null } | null)) {
    return null;
  }
  return (
    <Link className="nav__link" href="/admin/veze">
      <span className="nav__link-label">Veze i ključevi</span>
    </Link>
  );
}
