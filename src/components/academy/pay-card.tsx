'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/**
 * "Platite karticom", on the pro forma.
 *
 * It asks the server to start a payment and follows where it is sent. The
 * sum is never in this component: the server reads it off the order, so the
 * page cannot name a price.
 */
export function PayCard({ orderId }: { orderId: number }) {
  const t = useTranslations('academy');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/akademija/placanje/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ order: orderId }),
      });
      const body = (await response.json().catch(() => null)) as
        { ok: true; redirect: string } | { ok: false; reason?: string } | null;

      if (!body || !body.ok) {
        setError(body && 'reason' in body ? (body.reason ?? 'checkTheForm') : 'checkTheForm');
        return;
      }
      window.location.assign(body.redirect);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 print:hidden">
      {error ? (
        <Alert tone="warning" role="alert">
          <p>{t(error)}</p>
        </Alert>
      ) : null}
      <Button
        type="button"
        size="hero"
        disabled={busy}
        onClick={() => void pay()}
        className="self-start"
      >
        {t('payByCard')}
      </Button>
    </div>
  );
}
