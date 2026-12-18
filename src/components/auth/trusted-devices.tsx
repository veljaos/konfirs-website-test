import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { revokeDevice } from '@/lib/auth/actions';

/**
 * A device as the page shows it. The dates arrive already written out: a
 * function cannot cross from a server component into a client one, so the
 * formatting happens on the server and only strings come over.
 */
export interface TrustedDevice {
  label: string | null;
  deviceHash: string;
  trustedAt: string;
  expiresAt: string;
}

/** Where a code was not asked for, and the way to undo that. */
export async function TrustedDeviceList({ devices }: { devices: TrustedDevice[] }) {
  const t = await getTranslations('auth');

  if (devices.length === 0) {
    return <p className="text-ink-body">{t('devicesEmpty')}</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {devices.map((entry) => (
        <li
          key={entry.deviceHash}
          className="border-border flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border p-4"
        >
          <div>
            <p className="font-medium">{entry.label ?? t('unknownDevice')}</p>
            <p className="text-ink-body text-sm">
              {t('deviceTrustedAt', { date: entry.trustedAt })} ·{' '}
              {t('deviceExpires', { date: entry.expiresAt })}
            </p>
          </div>
          <form action={revokeDevice}>
            <input type="hidden" name="deviceHash" value={entry.deviceHash} />
            <Button type="submit" variant="secondary" size="sm">
              {t('revokeDevice')}
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}
