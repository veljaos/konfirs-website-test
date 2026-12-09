'use client';

import { useState } from 'react';
import { useDocumentInfo } from '@payloadcms/ui';

/**
 * "Issue the document now", on an enrolment.
 *
 * Finishing a training issues its document by itself. This is for the cases
 * that are not that: a training that was given a document after people had
 * already finished it, a learner enrolled by hand, a document that failed to
 * draw while the engine was down. It never issues a second one: if there is
 * one already, it says so and gives its number.
 */
export function EnrolmentActions() {
  const { id } = useDocumentInfo();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!id) return null;

  const issue = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/akademija/dokument/izdaj', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'issue', enrolment: id }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        number?: string;
        alreadyThere?: boolean;
        needsSignature?: boolean;
        reason?: string;
        detail?: string;
      } | null;

      if (!data?.ok) {
        setMessage(
          data?.reason === 'no-document'
            ? 'This training does not issue a document.'
            : (data?.detail ?? 'The document engine would not draw it.'),
        );
        return;
      }
      setMessage(
        data.alreadyThere
          ? `There is already one: ${data.number}.`
          : data.needsSignature
            ? `Drawn as ${data.number}. It is waiting in "Documents to sign".`
            : `Issued as ${data.number}.`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '1rem' }}>
      <button
        type="button"
        className="btn btn--style-secondary"
        disabled={busy}
        onClick={() => void issue()}
      >
        Issue the document now
      </button>
      {message ? <p style={{ margin: '0.5rem 0 0' }}>{message}</p> : null}
    </div>
  );
}
