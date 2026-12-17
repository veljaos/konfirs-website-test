'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A search box over the rows of one long list.
 *
 * The deadline calendar is thirty rows and growing, and the only way to find
 * one used to be to open them in turn. Each row now says what is in it, and
 * this narrows the list to the rows that match what you type.
 *
 * It hides rows rather than filtering the data: nothing is saved, nothing is
 * reordered, and clearing the box brings everything back. It reaches into
 * Payload's own markup to do it, so if that markup ever changes the box
 * stops hiding anything and the list is simply all there, which is the right
 * way for a convenience to fail.
 */
export function RowFilter() {
  const anchor = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState<{ shown: number; all: number } | null>(null);

  useEffect(() => {
    const list = anchor.current?.closest('.field-type.array-field');
    if (!list) return;

    const rows = [...list.querySelectorAll<HTMLElement>('.array-field__draggable-rows > *')];
    const needle = query.trim().toLowerCase();
    let visible = 0;

    for (const row of rows) {
      const text = (row.textContent ?? '').toLowerCase();
      const matches = !needle || text.includes(needle);
      row.style.display = matches ? '' : 'none';
      if (matches) visible += 1;
    }

    setShown(rows.length ? { shown: visible, all: rows.length } : null);

    return () => {
      for (const row of rows) row.style.display = '';
    };
  }, [query]);

  return (
    <div ref={anchor} style={{ margin: '0.5rem 0 1rem' }}>
      <input
        type="search"
        value={query}
        placeholder="Pretražite spisak…"
        aria-label="Pretražite spisak"
        onChange={(event) => setQuery(event.target.value)}
        className="field-type__wrap"
        style={{
          width: '100%',
          maxWidth: '24rem',
          padding: '0.5rem 0.75rem',
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: 'var(--style-radius-s)',
          background: 'var(--theme-input-bg)',
          color: 'var(--theme-elevation-800)',
        }}
      />
      {shown && query.trim() ? (
        <p style={{ margin: '0.4rem 0 0', opacity: 0.7, fontSize: '0.85rem' }}>
          Prikazano {shown.shown} od {shown.all}.
        </p>
      ) : null}
    </div>
  );
}
