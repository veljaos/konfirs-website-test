'use client';

import type { DefaultCellComponentProps } from 'payload';

/**
 * A badge on the list, for a page whose text nobody has read yet.
 *
 * The note itself lives in the sidebar of the page, where it is only seen by
 * somebody who has already opened that page. The point of the note is to be
 * seen from outside, so it is also a column: a glance at the list says which
 * pages are still the seed's words and which are Veljko's.
 */
export function PlaceholderCell({ cellData }: Partial<DefaultCellComponentProps>) {
  const text = typeof cellData === 'string' ? cellData.trim() : '';
  if (!text) return null;

  return (
    <span
      title={text}
      style={{
        display: 'inline-block',
        padding: '0.1rem 0.5rem',
        borderRadius: '999px',
        background: 'var(--theme-warning-100, #fde68a)',
        color: 'var(--theme-warning-800, #713f12)',
        fontSize: '0.75rem',
        whiteSpace: 'nowrap',
      }}
    >
      tekst nije potvrđen
    </span>
  );
}
