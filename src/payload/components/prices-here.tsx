'use client';

import { useDocumentInfo } from '@payloadcms/ui';

/**
 * The way from a thing that is sold to its prices.
 *
 * There is no amount on the form, on purpose: every price is on one screen,
 * and this opens that screen on the rows of this one thing.
 */
export function PricesHere() {
  const { id, collectionSlug } = useDocumentInfo();
  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>Cene</p>
      {id ? (
        <a href={`/admin/cene?stavka=${String(collectionSlug)}:${String(id)}`}>
          Otvorite cene ove stavke
        </a>
      ) : (
        <p style={{ margin: 0 }}>Sačuvajte, pa se cena upisuje na strani „Cene”.</p>
      )}
    </div>
  );
}
