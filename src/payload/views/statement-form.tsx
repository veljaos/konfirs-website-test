'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';

/** The upload itself: a file, an account, and what came of it. */
export function StatementForm({ accounts }: { accounts: { id: number; label: string }[] }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [account, setAccount] = useState<string>(String(accounts[0]?.id ?? ''));
  const [file, setFile] = useState<File | null>(null);

  const send = async () => {
    if (!file || !account) return;
    setBusy(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.set('file', file);
      body.set('account', account);
      const response = await fetch('/api/akademija/uplate', { method: 'POST', body });
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(data?.message ?? (response.ok ? 'Urađeno.' : 'Nije uspelo.'));
    } finally {
      setBusy(false);
    }
  };

  if (!accounts.length) {
    return <p>Prvo dodajte račun i mapiranje kolona za njegov izvod.</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '40rem' }}>
      <label htmlFor="statement-account" style={{ fontWeight: 500 }}>
        Račun
      </label>
      <select
        id="statement-account"
        onChange={(event) => setAccount(event.currentTarget.value)}
        style={{ padding: '0.5rem' }}
        value={account}
      >
        {accounts.map((row) => (
          <option key={row.id} value={row.id}>
            {row.label}
          </option>
        ))}
      </select>

      <label htmlFor="statement-file" style={{ fontWeight: 500 }}>
        Izvod
      </label>
      {/*
        The browser's own file control reads "Choose File / No file chosen"
        in whatever language the browser is in, which on a Serbian screen is
        both wrong and the only English on it. So the control is hidden and
        its label is one of Payload's own buttons.
      */}
      <input
        accept=".csv,.xlsx,text/csv"
        id="statement-file"
        onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
        type="file"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label className="btn btn--style-secondary btn--size-medium" htmlFor="statement-file">
          Izaberite fajl
        </label>
        <span style={{ opacity: 0.75 }}>{file ? file.name : 'Nijedan fajl nije izabran.'}</span>
      </div>

      <div>
        <Button
          buttonStyle="primary"
          disabled={busy || !file}
          onClick={() => void send()}
          size="medium"
          type="button"
        >
          Pročitajte
        </Button>
      </div>
      {message ? <p style={{ margin: 0 }}>{message}</p> : null}
    </div>
  );
}
