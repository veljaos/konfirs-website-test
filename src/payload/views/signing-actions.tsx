'use client';

import { useState } from 'react';

/**
 * Download the ZIP, sign it on your own computer, upload it back.
 *
 * The upload answers with one line per document, including the ones it
 * refused and why. A refusal here is not a failure of the flow: it is the
 * flow working, and the line says exactly which of the three checks the file
 * did not pass.
 */
export function SigningActions({ count }: { count: number }) {
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<{ number: string; ok: boolean; text: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/akademija/potpis', { method: 'POST', body: data });
      const body = (await response.json().catch(() => null)) as
        | { ok: true; results: { number: string; ok: boolean; reason?: string; detail?: string }[] }
        | { ok: false; error?: string }
        | null;

      if (!body || !body.ok) {
        setError(
          body && 'error' in body ? (body.error ?? 'That did not work.') : 'That did not work.',
        );
        return;
      }
      setLines(
        body.results.map((result) => ({
          number: result.number || '(no number)',
          ok: result.ok,
          text: result.ok ? 'Signed and released.' : describe(result),
        })),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* A download of a ZIP from an API route, not a page: a client-side
            navigation would have nothing to render. */}
        <a
          className="btn btn--style-primary"
          href="/api/akademija/potpis"
          download
          aria-disabled={count === 0}
          style={count === 0 ? { pointerEvents: 'none', opacity: 0.5 } : undefined}
        >
          Download for signing ({count})
        </a>

        <label className="btn btn--style-secondary" style={{ cursor: 'pointer', margin: 0 }}>
          Upload the signed ZIP
          <input
            type="file"
            accept=".zip,application/zip"
            disabled={busy}
            style={{ display: 'none' }}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void upload(file);
            }}
          />
        </label>
        {busy ? <span>Checking the signatures…</span> : null}
      </div>

      {error ? <p>{error}</p> : null}

      {lines ? (
        <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
          {lines.map((line, index) => (
            <li key={index}>
              <strong>{line.number}</strong>: {line.text}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function describe(result: { reason?: string; detail?: string }): string {
  switch (result.reason) {
    case 'no-signature':
      return 'There is no signature in that file.';
    case 'range-not-whole-file':
      return 'The signature does not cover the whole document.';
    case 'bad-signature':
      return 'The signature does not check out: the file was changed after it was signed.';
    case 'wrong-signer':
      return `Signed by somebody else${result.detail ? ` (${result.detail})` : ''}.`;
    case 'not-our-document':
      return 'That is not the document we drew under this number.';
    case 'unknown-number':
      return result.detail ?? 'There is no document with that number.';
    case 'already-signed':
      return 'That one is already issued.';
    case 'unreadable':
      return `The signature could not be read${result.detail ? `: ${result.detail}` : ''}.`;
    default:
      return 'Refused.';
  }
}
