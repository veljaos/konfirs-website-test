'use client';

import { useState } from 'react';
import { useDocumentInfo, useFormFields } from '@payloadcms/ui';

/**
 * Reissue and revoke, on the document itself.
 *
 * Neither edits the document that was handed out: a reissue draws a new one
 * with a new number and marks this one replaced, and a revocation leaves the
 * file exactly as it was and says, on the verification page, that it no
 * longer stands. That is the whole reason a document has a number.
 */
export function CertificateActions() {
  const { id } = useDocumentInfo();
  const holderName = useFormFields(([fields]) => fields?.holderName?.value as string | undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  if (!id) return null;

  const call = async (body: Record<string, unknown>, success: (data: unknown) => string) => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/akademija/dokument/izdaj', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body, certificate: id }),
      });
      const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      setMessage(
        response.ok ? success(data) : String(data?.detail ?? data?.reason ?? 'Nije uspelo.'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn--style-secondary"
          disabled={busy}
          onClick={() =>
            void call({ action: 'reissue', holderName }, (data) => {
              const number = (data as { number?: string } | null)?.number ?? '';
              return `Reissued as ${number}. This one is marked replaced. Reload to see it.`;
            })
          }
        >
          Reissue with the name as it stands
        </button>

        <button
          type="button"
          className="btn btn--style-secondary"
          disabled={busy || !reason.trim()}
          onClick={() =>
            void call({ action: 'revoke', reason }, () => 'Poništeno. Osvežite stranu da vidite.')
          }
        >
          Revoke
        </button>
      </div>

      <label
        style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxWidth: '36rem' }}
      >
        <span>Razlog poništenja: ne prikazuje se nikome, ali ostaje uz zapis</span>
        <input
          type="text"
          value={reason}
          onChange={(event) => setReason(event.currentTarget.value)}
          style={{ padding: '0.4rem' }}
        />
      </label>

      {message ? <p style={{ margin: 0 }}>{message}</p> : null}
    </div>
  );
}
