'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, toast, useConfig } from '@payloadcms/ui';

export interface Person {
  id: number;
  name: string;
}

/** One button to the right screen, and behind "Još" another day or person. */
export function TodoActions({
  rowKey,
  what,
  href,
  button,
  closable,
  postponed,
  owner,
  people,
  from,
}: {
  rowKey: string;
  what: string;
  href: string;
  button: string;
  closable: boolean;
  postponed: boolean;
  owner: number | null;
  people: Person[];
  /** Tomorrow: the first day it can be moved to. */
  from: string;
}) {
  const { config } = useConfig();
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [until, setUntil] = useState(from);
  const [busy, setBusy] = useState(false);

  const send = async (body: Record<string, unknown>, said: string) => {
    setBusy(true);
    const response = await fetch(`${config.serverURL}/api/za-uraditi`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: rowKey, ...body }),
    }).catch(() => null);
    const answer = (await response?.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response?.ok) {
      toast.error(answer?.error ?? 'Nije uspelo. Pokušajte ponovo.');
      return;
    }
    toast.success(said);
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <div style={{ flex: '0 0 14rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <Button el="link" url={href} to={href} size="small" margin={false}>
          {button}
        </Button>
        <Button
          buttonStyle="secondary"
          size="small"
          margin={false}
          aria-label={`Još: ${what}`}
          extraButtonProps={{ 'aria-expanded': open, 'aria-controls': id }}
          onClick={() => {
            setOpen(!open);
          }}
        >
          Još
        </Button>
      </div>
      {open ? (
        <div
          id={id}
          style={{
            flex: '1 1 100%',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem 1.5rem',
            alignItems: 'flex-end',
            padding: '0.75rem',
            background: 'var(--theme-elevation-50)',
            borderRadius: '0.25rem',
          }}
        >
          <label style={{ display: 'grid', gap: '0.25rem' }}>
            Odložite do
            <span style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="date"
                min={from}
                value={until}
                onChange={(event) => {
                  setUntil(event.target.value);
                }}
                style={{ padding: '0.35rem 0.5rem' }}
              />
              <Button
                size="small"
                buttonStyle="secondary"
                margin={false}
                disabled={busy || !until}
                onClick={() => void send({ action: 'postpone', until }, 'Odloženo.')}
              >
                Odložite
              </Button>
            </span>
          </label>
          <label style={{ display: 'grid', gap: '0.25rem' }}>
            Ko to radi
            <select
              value={owner ?? ''}
              disabled={busy}
              style={{ padding: '0.45rem 0.5rem' }}
              onChange={(event) => {
                const to = event.target.value ? Number(event.target.value) : null;
                void send({ action: 'give', to }, 'Sačuvano.');
              }}
            >
              <option value="">Nije dodeljeno</option>
              {people.map((one) => (
                <option key={one.id} value={one.id}>
                  {one.name}
                </option>
              ))}
            </select>
          </label>
          {postponed ? (
            <Button
              size="small"
              buttonStyle="secondary"
              margin={false}
              disabled={busy}
              onClick={() => void send({ action: 'return' }, 'Vraćeno na listu.')}
            >
              Vratite na listu
            </Button>
          ) : null}
          {closable ? (
            <Button
              size="small"
              margin={false}
              disabled={busy}
              onClick={() => void send({ action: 'done' }, 'Završeno.')}
            >
              Završeno
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
