'use client';

import * as React from 'react';
import { Button, toast, useDocumentInfo, useFormFields } from '@payloadcms/ui';

/**
 * The mark for every account of one company at once.
 *
 * Only accounts that exist, and only after a click: a PIB on an account is
 * what a person typed about themselves, so an account made tomorrow with a
 * client's PIB must not open anything by itself.
 */
export function ClientByPib() {
  const { id } = useDocumentInfo();
  const pib = useFormFields(([fields]) => fields.pib?.value as string | undefined);
  const [busy, setBusy] = React.useState(false);
  if (!id || !pib) return null;

  const mark = async (on: boolean) => {
    const words = on
      ? `Označiti kao klijenta svaki nalog sa PIB-om ${pib}?`
      : `Skinuti oznaku sa svakog naloga sa PIB-om ${pib}? Pristup im traje još 30 dana i dobijaju poruku.`;
    if (!window.confirm(words)) return;
    setBusy(true);
    const answer = await fetch('/api/klijent', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pib, on }),
    });
    const body = (await answer.json().catch(() => ({}))) as { count?: number; error?: string };
    setBusy(false);
    if (!answer.ok) return void toast.error(body.error ?? 'Nije uspelo.');
    toast.success(`Promenjeno naloga: ${String(body.count ?? 0)}`);
    window.location.reload();
  };

  return (
    <div className="field-type" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      <Button buttonStyle="secondary" size="small" disabled={busy} onClick={() => void mark(true)}>
        Klijent su svi nalozi sa ovim PIB-om
      </Button>
      <Button buttonStyle="secondary" size="small" disabled={busy} onClick={() => void mark(false)}>
        Skini sa svih
      </Button>
    </div>
  );
}
