'use client';

import { useEffect, useState } from 'react';
import { useDocumentInfo, useFormFields, useLocale } from '@payloadcms/ui';

interface Suggestions {
  keywords: string[];
  related: { title: string; path: string; site: string }[];
}

/**
 * The panel under "Pretraga i veze".
 *
 * It does three things and none of them writes a field. It says, while the
 * document is open, whether there is enough here for the text to be found
 * at all; and on request it offers words a reader would type and the pages
 * nearest to this one by meaning, for the editor to copy or ignore. And it
 * says when a question here is nearly one the search is measured with: the
 * page is then found because it holds the question, and the number means
 * less. That is a notice and not a stop, because the question may be right.
 *
 * Nothing fills itself in on save. A field that filled itself is a field
 * nobody reads, and the whole point of these three is that a person decided
 * what belongs in them.
 */
export function SearchHints() {
  const { id, collectionSlug } = useDocumentInfo();
  const { code } = useLocale();
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<Suggestions | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const keywords = useFormFields(([fields]) => Number(fields?.keywords?.rows?.length ?? 0));
  const questions = useFormFields(([fields]) => Number(fields?.questions?.rows?.length ?? 0));
  const thin = keywords + questions < 3;

  // One string, so that the form's every keystroke does not make a new list.
  const written = useFormFields(([fields]) =>
    Object.entries(fields ?? {})
      .filter(([path]) => /^questions\.\d+\.text$/.test(path))
      .map(([, field]) => (typeof field?.value === 'string' ? field.value.trim() : ''))
      .filter(Boolean)
      .join('\n'),
  );
  const [close, setClose] = useState<string[]>([]);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      if (!written) {
        setClose([]);
        return;
      }
      const response = await fetch('/api/pretraga/pitanja', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ questions: written.split('\n') }),
      }).catch(() => null);
      const data = (await response?.json().catch(() => null)) as { close?: string[] } | null;
      if (current) setClose(data?.close ?? []);
    }, 600);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [written]);

  const ask = async () => {
    if (!id || !collectionSlug) return;
    setBusy(true);
    setProblem(null);
    try {
      const response = await fetch('/api/pretraga/predlozi', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ collection: collectionSlug, id, locale: code }),
      });
      const data = (await response.json().catch(() => null)) as
        (Suggestions & { error?: string }) | null;
      if (!data || data.error) {
        setProblem(data?.error ?? 'Predlozi se trenutno ne mogu izračunati.');
        return;
      }
      setFound({ keywords: data.keywords ?? [], related: data.related ?? [] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: '0.5rem' }}>
      {thin ? (
        <p style={{ margin: '0 0 0.75rem', opacity: 0.85 }}>
          Dodajte bar tri ključne reči ili pitanja, da bi tekst mogao da se nađe.
        </p>
      ) : null}

      {close.length ? (
        <div role="status" style={{ margin: '0 0 0.75rem' }}>
          {close.map((one) => (
            <p key={one} style={{ margin: '0 0 0.25rem' }}>
              „{one}“: ovo pitanje je skoro isto kao pitanje iz testa pretrage. Možete da ga
              sačuvate, a izveštaj merenja će navesti ovu stranu.
            </p>
          ))}
        </div>
      ) : null}

      {id ? (
        <button type="button" className="btn btn--style-secondary" disabled={busy} onClick={ask}>
          {busy ? 'Računam…' : 'Predloži ključne reči i veze'}
        </button>
      ) : (
        <p style={{ margin: 0, opacity: 0.85 }}>Sačuvajte dokument, pa se predlozi mogu tražiti.</p>
      )}

      {problem ? <p style={{ margin: '0.75rem 0 0' }}>{problem}</p> : null}

      {found ? (
        <div style={{ marginTop: '0.75rem' }}>
          <p style={{ margin: '0 0 0.25rem', fontWeight: 600 }}>Reči koje tekst ne izgovara</p>
          {found.keywords.length ? (
            <p style={{ margin: 0 }}>{found.keywords.join(', ')}</p>
          ) : (
            <p style={{ margin: 0, opacity: 0.85 }}>
              Nijedna: tekst već koristi reči pod kojima se traži.
            </p>
          )}

          <p style={{ margin: '0.75rem 0 0.25rem', fontWeight: 600 }}>Najbliže po smislu</p>
          {found.related.length ? (
            <ul style={{ margin: 0, paddingInlineStart: '1.1rem' }}>
              {found.related.map((one) => (
                <li key={`${one.site}${one.path}`}>
                  {one.title} <span style={{ opacity: 0.75 }}>({one.site}</span>
                  <span style={{ opacity: 0.75 }}>{one.path})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, opacity: 0.85 }}>
              Nema ih: semantički indeks nije izgrađen, ili je ovo jedini tekst o toj temi.
            </p>
          )}
          <p style={{ margin: '0.75rem 0 0', opacity: 0.85 }}>
            Ništa od ovoga nije upisano. Prepišite ono što stoji, ostalo preskočite.
          </p>
        </div>
      ) : null}
    </div>
  );
}
