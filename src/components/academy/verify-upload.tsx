'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/**
 * Checking a PDF against what we issued.
 *
 * The file is hashed on the server and the hash is thrown away with it:
 * nothing anybody uploads here is stored. That is why it is a separate,
 * small thing rather than part of the page's form.
 */
export function VerifyUpload() {
  const t = useTranslations('academy');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<{
    matches: boolean;
    number?: string;
    holderName?: string;
  } | null>(null);

  const check = async (file: File) => {
    setBusy(true);
    setOutcome(null);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/akademija/provera', { method: 'POST', body: data });
      const body = (await response.json().catch(() => null)) as {
        ok: true;
        found: { number: string; holderName: string } | null;
      } | null;
      setOutcome(
        body?.ok && body.found
          ? { matches: true, number: body.found.number, holderName: body.found.holderName }
          : { matches: false },
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="self-start">
        <span className="sr-only">{t('verifyUpload')}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={busy}
          className="text-small file:border-border-control file:bg-surface file:text-ink file:rounded-[var(--radius-sm)] file:border file:px-4 file:py-2"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void check(file);
          }}
        />
      </label>

      {outcome ? (
        <Alert tone={outcome.matches ? 'success' : 'warning'} role="status">
          <p>
            {outcome.matches
              ? `${t('verifyFileMatches')} ${outcome.number}, ${outcome.holderName}.`
              : t('verifyFileDiffers')}
          </p>
        </Alert>
      ) : null}

      {outcome?.matches ? (
        <Button asChild variant="secondary" size="sm" className="self-start">
          <a href={`/provera/${outcome.number}`}>{t('verifyCheck')}</a>
        </Button>
      ) : null}
    </div>
  );
}
