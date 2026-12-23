import type { ServerComponentProps } from 'payload';
import Link from 'next/link';
import { isEditor, type Role } from '@/lib/access';
import { parseStatutory, rateReminder } from '@/lib/calculators/statutory';
import { today } from '@/lib/time/day';
import { dan } from '../views/format';

/**
 * On the admin's first screen, on the day the National Bank decides on its
 * rate and until somebody has looked at what it decided. The bank's web
 * services do not carry the rate, so there is nothing to fetch.
 */
export async function RateReminder({ payload, user }: ServerComponentProps) {
  if (!isEditor((user ?? null) as { id: string | number; roles?: Role[] | null } | null)) {
    return null;
  }
  const row = await payload.findGlobal({
    slug: 'statutoryFigures',
    depth: 0,
    overrideAccess: true,
  });
  const reminder = rateReminder(parseStatutory(row as never).meetings, today());
  if (!reminder) return null;

  const day = 'day' in reminder ? dan(`${reminder.day}T00:00:00.000Z`) : '';
  const said = {
    check: `Sednica NBS je zakazana za ${day} Pogledajte odluku: ako je referentna stopa promenjena, upišite nov red, pa označite sednicu kao proverenu.`,
    soon: `Sledeća sednica NBS o referentnoj stopi je ${day}`,
    'no-date': 'Upišite dan sledeće sednice NBS, da Vas podsetimo da proverite referentnu stopu.',
  }[reminder.kind];

  return (
    <p
      style={{
        border: '1px solid var(--theme-warning-500)',
        background: 'var(--theme-warning-100)',
        color: 'var(--theme-warning-900)',
        borderRadius: '0.25rem',
        padding: '0.75rem 1rem',
        marginBottom: '1.5rem',
      }}
    >
      {said}{' '}
      <Link href="/admin/globals/statutoryFigures" style={{ textDecoration: 'underline' }}>
        Kamata i otpremnina
      </Link>
    </p>
  );
}
