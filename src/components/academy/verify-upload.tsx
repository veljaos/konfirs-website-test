'use client';

import { useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/**
 * Checking a PDF against what we issued.
 *
 * The file is hashed on the server and the hash is thrown away with it:
 * nothing anybody uploads here is stored. That is why it is a separate,
 * small thing rather than part of the page's form.
 *
 * It is a drop zone rather than the browser's own file control. That control
 * reads "Choose File / No file chosen" in whatever language the browser is
 * in, which on a Serbian page is both wrong and the one English thing on the
 * screen; and a document is usually dragged out of a folder, which the bare
 * control does not take.
 */
export function VerifyUpload() {
  const t = useTranslations('academy');
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{
    matches: boolean;
    number?: string;
    holderName?: string;
  } | null>(null);

  const check = async (file: File) => {
    setBusy(true);
    setName(file.name);
    setOutcome(null);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/akademija/provera', { method: 'POST', body: data });
      const body = (await response.json().catch(() => null)) as {
        ok: true;
        found: { number: string; holderName: string } | null;
      } | null;
      setOutcome(
        body?.ok && body.found
          ? { matches: true, number: body.found.number, holderName: body.found.holderName }
          : { matches: false },
      );
    } finally {
      setBusy(false);
    }
  };

  const take = (files: FileList | null | undefined) => {
    const file = files?.[0];
    if (file) void check(file);
  };

  return (
    <div className="flex flex-col gap-3">
      {/*
        The real control, out of the way but still a labelled control: the
        drop zone below is what a person sees and clicks, and this is what
        opens the file picker and holds the file.
      */}
      <input
        ref={input}
        id={inputId}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        disabled={busy}
        aria-describedby={hintId}
        onChange={(event) => {
          take(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
      />
      <label htmlFor={inputId} className="sr-only">
        {t('verifyUpload')}
      </label>

      <button
        type="button"
        disabled={busy}
        aria-describedby={hintId}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          take(event.dataTransfer.files);
        }}
        className={[
          'border-border-control flex w-full flex-col items-center gap-2 rounded-[var(--radius-md)]',
          'border-2 border-dashed px-6 py-8 text-center transition-colors',
          'focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2',
          over ? 'border-accent bg-accent/5' : 'bg-surface-sunken hover:border-accent',
          busy ? 'cursor-wait opacity-70' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className="font-medium">{busy ? t('verifyChecking') : t('verifyDropTitle')}</span>
        <span className="text-small text-ink-body" id={hintId}>
          {name && !busy ? name : t('verifyDropHint')}
        </span>
      </button>

      {outcome ? (
        <Alert tone={outcome.matches ? 'success' : 'warning'} role="status">
          <p>
            {outcome.matches
              ? `${t('verifyFileMatches')} ${outcome.number}, ${outcome.holderName}.`
              : t('verifyFileDiffers')}
          </p>
        </Alert>
      ) : null}

      {outcome?.matches ? (
        <Button asChild variant="secondary" size="sm" className="self-start">
          <a href={`/provera/${outcome.number}`}>{t('verifyCheck')}</a>
        </Button>
      ) : null}
    </div>
  );
}
