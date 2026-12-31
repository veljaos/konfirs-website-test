'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';
import { decideAttempt, type ReviewDecision } from '@/lib/academy/proctor/review';

const DONE: Record<ReviewDecision, string> = {
  accepted: 'Nema zloupotrebe. Rezultat ostaje, a snimak je obrisan.',
  annulled: 'Poništeno. Rezultat se ne računa, a snimak je obrisan.',
  suspicion: 'Označeno kao sumnjivo. Snimak ostaje dok ne odlučite.',
};

/**
 * Accept or annul, with a reason.
 *
 * Two buttons and a box, in the admin's own plain style. Neither button is
 * the default and neither is pre-selected: this is a decision, and the page
 * should not nudge it either way.
 */
export function ReviewActions({ attemptId, suspected }: { attemptId: number; suspected: boolean }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<string | null>(null);

  const decide = async (decision: ReviewDecision) => {
    setBusy(true);
    try {
      const data = new FormData();
      data.set('attempt', String(attemptId));
      data.set('decision', decision);
      if (reason.trim()) data.set('reason', reason.trim());
      const result = await decideAttempt(data);
      setOutcome(result.ok ? DONE[result.decision] : result.reason);
    } finally {
      setBusy(false);
    }
  };

  if (outcome) return <p style={{ marginTop: '1rem' }}>{outcome}</p>;

  return (
    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <label htmlFor="review-reason" style={{ fontWeight: 500 }}>
        Razlog, čuva se uz odluku
      </label>
      <textarea
        id="review-reason"
        rows={3}
        value={reason}
        onChange={(event) => setReason(event.currentTarget.value)}
        style={{ maxWidth: '40rem', padding: '0.5rem' }}
      />
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Button
          buttonStyle="secondary"
          disabled={busy}
          onClick={() => void decide('accepted')}
          size="medium"
          type="button"
        >
          Nema zloupotrebe
        </Button>
        {suspected ? (
          <Button
            buttonStyle="secondary"
            disabled={busy}
            onClick={() => void decide('annulled')}
            size="medium"
            type="button"
          >
            Poništite pokušaj
          </Button>
        ) : (
          <Button
            buttonStyle="secondary"
            disabled={busy}
            onClick={() => void decide('suspicion')}
            size="medium"
            type="button"
          >
            Postoji sumnja
          </Button>
        )}
      </div>
      <p style={{ opacity: 0.7, margin: 0 }}>
        {suspected
          ? 'Čim odlučite, snimak se briše. Rezultat, razlog i spisak zabeleženog ostaju.'
          : '„Nema zloupotrebe” odmah briše snimak. „Postoji sumnja” ga čuva do odluke, a polazniku piše da je ispit na pregledu.'}
      </p>
    </div>
  );
}
