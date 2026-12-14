'use client';

import { useState } from 'react';
import { Button, useDocumentInfo } from '@payloadcms/ui';

/**
 * Match this payment, or say it is not ours.
 *
 * Matching is the same code the import uses: the reference first, then the
 * amount and the PIB. What it does on a full match is everything that
 * follows a payment, in one step, which is why it is a button and not four.
 */
export function PaymentActions() {
  const { id } = useDocumentInfo();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!id) return null;

  const call = async (action: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/akademija/uplate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, payment: id }),
      });
      const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      setMessage(String(data?.message ?? (response.ok ? 'Done.' : 'That did not work.')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Button
          buttonStyle="secondary"
          disabled={busy}
          onClick={() => void call('match')}
          size="medium"
          type="button"
        >
          Match this payment
        </Button>
        <Button
          buttonStyle="secondary"
          disabled={busy}
          onClick={() => void call('ignore')}
          size="medium"
          type="button"
        >
          Not ours
        </Button>
      </div>
      {message ? <p style={{ margin: 0 }}>{message}</p> : null}
    </div>
  );
}
