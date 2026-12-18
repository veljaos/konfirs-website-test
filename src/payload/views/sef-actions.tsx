'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';

/**
 * The two buttons on the SEF queue.
 *
 * Neither does anything a person could not do by hand: one asks the server
 * to walk the queue again, the other asks it to send one invoice. Both say
 * exactly what happened, including when nothing happened, because an invoice
 * that quietly did not go out is the thing this whole screen exists to stop.
 */
export function SefActions({ waiting }: { waiting: number }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (body: Record<string, unknown>) => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/akademija/fakture/posalji', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const answer = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(answer?.message ?? 'Nije uspelo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button buttonStyle="primary" disabled={busy || waiting === 0} onClick={() => void run({})}>
          {`Pošaljite sve što čeka (${String(waiting)})`}
        </Button>
      </div>
      {message ? (
        <p role="status" style={{ marginTop: '1rem' }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}

/** "Pošaljite ponovo" on one row. */
export function SendAgain({ id, label }: { id: number | string; label: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
      <Button
        buttonStyle="secondary"
        size="small"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setMessage(null);
          void fetch('/api/akademija/fakture/posalji', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, force: true }),
          })
            .then((response) => response.json())
            .then((answer: { message?: string }) => {
              setMessage(answer.message ?? 'Nije uspelo.');
            })
            .catch(() => {
              setMessage('Nije uspelo.');
            })
            .finally(() => {
              setBusy(false);
            });
        }}
      >
        {label}
      </Button>
      {message ? <span style={{ opacity: 0.75 }}>{message}</span> : null}
    </span>
  );
}
