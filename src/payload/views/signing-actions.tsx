'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';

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
        setError(body && 'error' in body ? (body.error ?? 'Nije uspelo.') : 'Nije uspelo.');
        return;
      }
      setLines(
        body.results.map((result) => ({
          number: result.number || '(bez broja)',
          ok: result.ok,
          text: result.ok ? 'Potpisano i izdato.' : describe(result),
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
            navigation would have nothing to render. The admin's own button
            component draws it, so it is the same button as everywhere else
            in the admin rather than two class names copied by hand. */}
        <Button
          el="anchor"
          buttonStyle="primary"
          url="/api/akademija/potpis"
          disabled={count === 0}
          newTab={false}
        >
          Preuzmite za potpis ({count})
        </Button>

        <label style={{ display: 'inline-block', margin: 0, cursor: 'pointer' }}>
          <Button buttonStyle="secondary" disabled={busy} el="span">
            Otpremite potpisane
          </Button>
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
        {busy ? <span>Proveravam potpise…</span> : null}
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
      return 'U tom fajlu nema potpisa.';
    case 'range-not-whole-file':
      return 'Potpis ne pokriva ceo dokument.';
    case 'bad-signature':
      return 'Potpis ne valja: fajl je menjan posle potpisivanja.';
    case 'not-trusted':
      return 'Potpis je ispravan, ali njegov sertifikat ne vodi do srpskog kvalifikovanog korena kome verujemo.';
    case 'wrong-signer':
      return `Potpisao neko drugi${result.detail ? ` (${result.detail})` : ''}.`;
    case 'not-our-document':
      return 'Strana pod tim potpisom nije ona koju smo nacrtali pod ovim brojem.';
    case 'unknown-number':
      return result.detail ?? 'Nema dokumenta sa tim brojem.';
    case 'already-signed':
      return 'Taj je već izdat.';
    case 'no-allowed-signers':
      return 'Nijedan sertifikat još nije dozvoljen. Otvorite „Dozvoljeni potpisnici” i dodajte svoj, otpremanjem bilo kog PDF-a koji ste njime potpisali.';
    case 'unreadable':
      return `Potpis nije mogao da se pročita${result.detail ? `: ${result.detail}` : ''}.`;
    default:
      return 'Odbijeno.';
  }
}
