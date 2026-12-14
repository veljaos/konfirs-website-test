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
      setMessage(data?.message ?? (response.ok ? 'Done.' : 'That did not work.'));
    } finally {
      setBusy(false);
    }
  };

  if (!accounts.length) {
    return <p>Add a bank account first, with the mapping for its statements.</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '40rem' }}>
      <label htmlFor="statement-account" style={{ fontWeight: 500 }}>
        Account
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
        The statement
      </label>
      <input
        accept=".csv,.xlsx,text/csv"
        id="statement-file"
        onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
        type="file"
      />

      <div>
        <Button
          buttonStyle="primary"
          disabled={busy || !file}
          onClick={() => void send()}
          size="medium"
          type="button"
        >
          Read it
        </Button>
      </div>
      {message ? <p style={{ margin: 0 }}>{message}</p> : null}
    </div>
  );
}
