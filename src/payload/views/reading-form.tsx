'use client';

import { useState } from 'react';
import { Button } from '@payloadcms/ui';
import { givePoints } from '@/lib/academy/proctor/review';

export interface ToRead {
  position: number;
  prompt: string;
  answer: string;
  /** What the author wrote a good answer should hold. */
  explanation: string | null;
  points: number;
  given: number | null;
}

/** The answers written in the learner's own words, with a box for points. */
export function ReadingForm({
  attemptId,
  rows,
  open,
}: {
  attemptId: number;
  rows: ToRead[];
  open: boolean;
}) {
  const [points, setPoints] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      rows.map((row) => [row.position, row.given === null ? '' : String(row.given)]),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    try {
      const numbers = Object.fromEntries(
        Object.entries(points).flatMap(([at, value]) =>
          value.trim() === '' ? [] : [[at, Number(value.replace(',', '.'))]],
        ),
      );
      const result = await givePoints(attemptId, numbers);
      setSaid(
        result.ok ? `Upisano. Rezultat ispita je ${String(result.percent)}%.` : result.reason,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section style={{ marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '0.75rem' }}>Odgovori koje Vi ocenjujete</h2>
      <ol style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingLeft: '1rem' }}>
        {rows.map((row) => (
          <li key={row.position}>
            <p style={{ margin: 0, fontWeight: 500 }}>{row.prompt}</p>
            <p style={{ whiteSpace: 'pre-line', margin: '0.5rem 0' }}>{row.answer}</p>
            {row.explanation ? (
              <p style={{ opacity: 0.7, margin: '0.5rem 0' }}>Šta se očekuje: {row.explanation}</p>
            ) : null}
            <label>
              Poeni, najviše {row.points}{' '}
              <input
                type="text"
                inputMode="decimal"
                disabled={!open}
                value={points[String(row.position)] ?? ''}
                onChange={(event) => {
                  const { value } = event.currentTarget;
                  setPoints((now) => ({ ...now, [String(row.position)]: value }));
                }}
                style={{ width: '5rem', padding: '0.35rem', marginLeft: '0.5rem' }}
              />
            </label>
          </li>
        ))}
      </ol>
      {open ? (
        <Button buttonStyle="primary" disabled={busy} onClick={() => void save()} type="button">
          Upišite poene
        </Button>
      ) : null}
      {said ? <p role="status">{said}</p> : null}
    </section>
  );
}
