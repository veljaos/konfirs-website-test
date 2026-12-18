'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';

/**
 * Add a signer by uploading something they signed.
 *
 * The file is read and thrown away: what is kept is the certificate's
 * fingerprint, the holder's name, the issuer and the validity. Nothing
 * about the document matters, so any PDF the person has signed will do.
 */
export function AddSigner() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setMessage(null);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/akademija/potpisnici', { method: 'POST', body: data });
      const answer = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(answer?.message ?? 'Nije uspelo.');
      if (answer?.message) setTimeout(() => window.location.reload(), 1200);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <label style={{ display: 'inline-block', margin: 0 }}>
        <Button buttonStyle="primary" disabled={busy} el="span">
          {busy ? 'Čitamo sertifikat...' : 'Dodajte potpisnika iz potpisanog PDF-a'}
        </Button>
        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={busy}
          style={{ display: 'none' }}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void upload(file);
          }}
        />
      </label>
      {message ? (
        <p role="status" style={{ marginTop: '0.75rem' }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
