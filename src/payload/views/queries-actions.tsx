'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';

/**
 * "Ponovo indeksirajte": rebuild the index from the database.
 *
 * The index keeps itself level with the admin on every save, so this is for
 * the two times that is not enough: after content changed outside the admin,
 * and after Meilisearch itself was emptied or replaced.
 */
export function ReindexButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div style={{ marginTop: '1rem' }}>
      <Button
        buttonStyle="secondary"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setMessage(null);
          void fetch('/api/pretraga/indeks', { method: 'POST' })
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
        {busy ? 'Indeksiramo...' : 'Ponovo indeksirajte'}
      </Button>
      {message ? (
        <p role="status" style={{ marginTop: '0.75rem' }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
