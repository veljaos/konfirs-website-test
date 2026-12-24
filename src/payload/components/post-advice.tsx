'use client';

import { useFormFields } from '@payloadcms/ui';
import { useEffect, useState } from 'react';
import { postAdvice } from '@/lib/seo/advice';
import { useSearchWords } from './google-preview';

const idOf = (value: unknown): string => {
  const one = value && typeof value === 'object' ? (value as { id?: unknown }).id : value;
  return one === null || one === undefined ? '' : String(one);
};

/** "Pre objave": a list to run an eye down. It blocks nothing. */
export function PostAdvice() {
  const words = useSearchWords();
  const own = useFormFields(([fields]) => ({
    tldr: String(fields.tldr?.value ?? ''),
    body: fields.body?.value,
    cover: idOf(fields.cover?.value),
    author: idOf(fields.author?.value),
    reviewer: idOf(fields.reviewer?.value),
    year: Boolean(
      fields.validFrom?.value ?? fields.validUntil?.value ?? fields.validityNote?.value,
    ),
  }));
  // The picture's words are on the picture, which the form knows by number.
  const [alt, setAlt] = useState({ of: '', text: '' });
  useEffect(() => {
    if (!own.cover) return;
    const stop = new AbortController();
    fetch(`/api/media/${own.cover}?depth=0`, { signal: stop.signal, credentials: 'include' })
      .then((answer) => (answer.ok ? answer.json() : null))
      .then((media: { alt?: string } | null) => {
        setAlt({ of: own.cover, text: media?.alt ?? '' });
      })
      .catch(() => undefined);
    return () => {
      stop.abort();
    };
  }, [own.cover]);

  const list = postAdvice({
    title: words.title,
    description: words.description,
    tldr: own.tldr,
    body: own.body,
    hasCover: own.cover !== '',
    coverAlt: alt.of === own.cover ? alt.text : '',
    hasAuthor: own.author !== '',
    hasReviewer: own.reviewer !== '',
    hasYear: own.year,
  });
  const done = list.filter((one) => one.done).length;

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h4 style={{ margin: '0 0 0.25rem' }}>
        Pre objave: {done} od {list.length}
      </h4>
      <p style={{ fontSize: '0.8rem', margin: '0 0 0.5rem' }}>
        Ovo je savet. Tekst može da se objavi i bez toga.
      </p>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: '0.85rem' }}>
        {list.map((one) => (
          <li key={one.text} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
            <span
              aria-hidden
              style={{ color: one.done ? 'var(--theme-success-600)' : 'var(--theme-warning-600)' }}
            >
              {one.done ? '✓' : '○'}
            </span>
            <span>
              {one.text}
              <span className="sr-only">{one.done ? ' (u redu)' : ' (još nije)'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
