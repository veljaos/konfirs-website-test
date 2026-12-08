'use client';

import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/**
 * The ten codes, shown exactly once.
 *
 * Only their hashes are stored, so this page is the only time they exist in
 * readable form. The print button is the point: a code kept in the same
 * password manager as the password it protects is not a second factor.
 */
export function RecoveryCodes({ codes, continueHref }: { codes: string[]; continueHref: string }) {
  const t = useTranslations('auth');

  return (
    <div className="flex flex-col gap-5">
      <Alert tone="warning" title={t('recoveryCodesTitle')} role="status">
        <p>{t('recoveryCodesBody')}</p>
      </Alert>

      <ul className="grid grid-cols-2 gap-2 rounded-[var(--radius-sm)] border border-border bg-surface-sunken p-4 font-mono text-base tracking-widest">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="secondary" onClick={() => window.print()}>
          {t('print')}
        </Button>
        <Button asChild>
          <a href={continueHref}>{t('recoveryCodesConfirm')}</a>
        </Button>
      </div>
    </div>
  );
}
