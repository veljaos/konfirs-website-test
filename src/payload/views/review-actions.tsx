'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';
import { decideAttempt } from '@/lib/academy/proctor/review';

/**
 * Accept or annul, with a reason.
 *
 * Two buttons and a box, in the admin's own plain style. Neither button is
 * the default and neither is pre-selected: this is a decision, and the page
 * should not nudge it either way.
 */
export function ReviewActions({ attemptId }: { attemptId: number }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<string | null>(null);

  const decide = async (decision: 'accepted' | 'annulled') => {
    setBusy(true);
    try {
      const data = new FormData();
      data.set('attempt', String(attemptId));
      data.set('decision', decision);
      if (reason.trim()) data.set('reason', reason.trim());
      const result = await decideAttempt(data);
      setOutcome(
        result.ok
          ? result.decision === 'accepted'
            ? 'Accepted. The learner keeps the score.'
            : 'Annulled. The learner is told, and the score does not count.'
          : result.reason,
      );
    } finally {
      setBusy(false);
    }
  };

  if (outcome) return <p style={{ marginTop: '1rem' }}>{outcome}</p>;

  return (
    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <label htmlFor="review-reason" style={{ fontWeight: 500 }}>
        Reason, kept with the decision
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
          Accept the attempt
        </Button>
        <Button
          buttonStyle="secondary"
          disabled={busy}
          onClick={() => void decide('annulled')}
          size="medium"
          type="button"
        >
          Annul the attempt
        </Button>
      </div>
    </div>
  );
}
