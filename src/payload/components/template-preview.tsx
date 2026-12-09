'use client';

import { useState } from 'react';
import { useFormFields } from '@payloadcms/ui';

/**
 * "Pregled sa primerom podataka".
 *
 * It sends whatever is in the editor right now, saved or not, and opens the
 * PDF. A mistake in the template comes back as the compiler's own message,
 * which names the line, so editing a template is a loop of seconds rather
 * than a deploy.
 */
export function TemplatePreview() {
  const source = useFormFields(([fields]) => fields?.source?.value as string | undefined);
  const accent = useFormFields(([fields]) => fields?.accent?.value as string | undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draw = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/akademija/sablon/pregled', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ source, accent, kind: 'sertifikat' }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? 'The document engine would not draw that.');
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      // The tab has the blob; this window does not need to hold it.
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <button
        type="button"
        className="btn btn--style-secondary"
        disabled={busy}
        onClick={() => void draw()}
      >
        {busy ? 'Drawing…' : 'Preview with sample data'}
      </button>
      {error ? (
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            marginTop: '0.75rem',
            padding: '0.75rem',
            background: 'rgba(200,60,60,0.08)',
            borderRadius: '0.25rem',
            fontSize: '0.85rem',
          }}
        >
          {error}
        </pre>
      ) : null}
    </div>
  );
}
