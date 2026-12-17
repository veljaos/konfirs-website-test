'use client';

import { useState } from 'react';
import { useDocumentInfo, useFormFields } from '@payloadcms/ui';

/**
 * "Refund", on an order.
 *
 * The amount is pre-filled with everything that is still refundable and can
 * be lowered for a part refund. The server is the one that decides: it asks
 * the gateway first and marks the order only if the gateway says yes, so a
 * refused refund leaves the order exactly as it was.
 */
export function OrderActions() {
  const { id } = useDocumentInfo();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // The order's amount is what the buyer owed, VAT included: nothing is
  // added here, because nothing was added when the card was charged.
  const paid = useFormFields(([fields]) => Number(fields?.amount?.value ?? 0));
  const status = useFormFields(([fields]) => String(fields?.status?.value ?? ''));
  const method = useFormFields(([fields]) => String(fields?.method?.value ?? ''));
  const already = useFormFields(([fields]) => Number(fields?.refundedAmount?.value ?? 0));

  const left = Math.max(0, paid - already);
  const [amount, setAmount] = useState<string>('');

  if (!id) return null;
  if (status !== 'paid' || method !== 'card') return null;

  if (left === 0) {
    return <p style={{ margin: '1rem 0 0' }}>Sve što je plaćeno je vraćeno ({already} RSD).</p>;
  }

  const refund = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const asked = Number(amount || left);
      const response = await fetch('/api/akademija/placanje/povracaj', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ order: id, amount: asked }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        refunded?: number;
        error?: string;
      } | null;
      if (!data?.ok) {
        setMessage(data?.error ?? 'Povraćaj nije prošao.');
        return;
      }
      setDone(true);
      setMessage(
        `Vraćeno ${data.refunded} RSD od ${paid} RSD. Osvežite stranu da vidite porudžbinu.`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '1rem' }}>
      <label style={{ display: 'block', marginBottom: '0.5rem' }}>
        Iznos za povraćaj, u dinarima sa PDV-om (najviše {left})
        <input
          type="number"
          min={1}
          max={left}
          value={amount}
          placeholder={String(left)}
          onChange={(event) => setAmount(event.target.value)}
          style={{ display: 'block', marginTop: '0.25rem', maxWidth: '12rem' }}
        />
      </label>
      <button
        type="button"
        className="btn btn--style-secondary"
        disabled={busy || done}
        onClick={() => void refund()}
      >
        Vratite novac
      </button>
      {message ? <p style={{ margin: '0.5rem 0 0' }}>{message}</p> : null}
    </div>
  );
}
