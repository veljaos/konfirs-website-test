'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast, useConfig, useListQuery, useSelection } from '@payloadcms/ui';

const FILTER = 'where[or][0][and][0][placeholderNote][exists]';

/**
 * Over the list: show only what nobody has read, and say that the ticked
 * ones are read. The buttons are here and not in Payload's own row of bulk
 * actions, which has no place for one more.
 */
export function UnreadTools() {
  const { data } = useListQuery();
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const { config } = useConfig();
  const { count, getQueryParams, selectAll, selectedIDs, toggleAll } = useSelection();
  const [busy, setBusy] = useState(false);

  const collection = pathname.split('/collections/')[1]?.split('/')[0] ?? '';
  const only = params.has(FILTER);
  if (!data) return null;

  const filter = () => {
    router.push(only ? pathname : `${pathname}?${encodeURI(FILTER)}=true&limit=50`);
  };

  const read = async () => {
    setBusy(true);
    const everything = selectAll === 'allAvailable';
    const response = await fetch(`${config.serverURL}/api/procitano`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        collection,
        ...(everything ? { query: getQueryParams() } : { ids: selectedIDs }),
      }),
    }).catch(() => null);
    const answer = (await response?.json().catch(() => null)) as {
      count?: number;
      error?: string;
    } | null;
    setBusy(false);
    if (!response?.ok || !answer) {
      toast.error(answer?.error ?? 'Nije uspelo. Pokušajte ponovo.');
      return;
    }
    toast.success(`Označeno kao pročitano: ${String(answer.count ?? 0)}.`);
    toggleAll();
    router.refresh();
  };

  return (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
      <button
        type="button"
        className="btn btn--style-pill btn--size-small"
        aria-pressed={only}
        onClick={filter}
      >
        {only ? 'Prikaži sve' : 'Samo tekstovi koji nisu pročitani'}
      </button>
      {count > 0 ? (
        <button
          type="button"
          className="btn btn--style-primary btn--size-small"
          disabled={busy}
          onClick={() => void read()}
        >
          Pročitano ({count})
        </button>
      ) : null}
    </div>
  );
}
