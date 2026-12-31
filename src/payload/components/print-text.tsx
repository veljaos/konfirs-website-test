'use client';

import { useDocumentInfo } from '@payloadcms/ui';

/** The document as it is saved, drawn by Liro Folio. */
export function PrintText() {
  const { id, collectionSlug } = useDocumentInfo();
  if (!id) return null;
  return (
    <p style={{ margin: 0 }}>
      <a
        className="btn btn--style-secondary btn--size-small"
        href={`/api/dokumenta/${String(collectionSlug)}/${String(id)}`}
        target="_blank"
        rel="noreferrer"
      >
        Otvorite kao PDF
      </a>
      <br />
      <small>Štampa se ono što je poslednje sačuvano.</small>
    </p>
  );
}
