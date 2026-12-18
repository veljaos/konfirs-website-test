'use client';

import { useState } from 'react';
import { Button, useDocumentInfo, useFormFields } from '@payloadcms/ui';

/**
 * "Pošaljite ponovo", on the invoice itself.
 *
 * An invoice that has already gone out is not sent again by accident: the
 * ordinary send refuses when `sentAt` is set, and this button is the one
 * place that overrides it, for the day a buyer says the message never
 * arrived. Nothing about the document changes; only the message is repeated,
 * and in SEF the invoice number is the request key, so even a second send
 * there gives back the same document.
 */
export function InvoiceActions() {
  const { id } = useDocumentInfo();
  const sentAt = useFormFields(([fields]) => fields?.sentAt?.value as string | undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!id) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button
          buttonStyle="secondary"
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
          {sentAt ? 'Pošaljite ponovo' : 'Pošaljite'}
        </Button>
      </div>
      <p style={{ margin: 0, opacity: 0.7, maxWidth: '36rem' }}>
        {sentAt
          ? 'Faktura je već poslata. Ovo samo ponavlja slanje, ne pravi novi dokument.'
          : 'Faktura još nije poslata. Ovo je šalje tamo gde pripada: kupcu e-poštom, ili u SEF.'}
      </p>
      {message ? (
        <p role="status" style={{ margin: 0 }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
