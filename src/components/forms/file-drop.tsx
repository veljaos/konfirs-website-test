'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_FILES,
  UPLOAD_EXTENSIONS,
  UPLOAD_MIME_TYPES,
} from '@/lib/forms/kinds';

interface Attachment {
  key: string;
  name: string;
  size: number;
  askedFor: string;
  /** 0 to 1, from the bytes the server says it has. */
  progress: number;
  status: 'uploading' | 'done' | 'error';
  /** The `privateUploads` row, once the file is whole. This is what the form posts. */
  rowId?: string;
  /** A message key under `forms`. */
  error?: string;
}

const ACCEPT = [...UPLOAD_MIME_TYPES, ...UPLOAD_EXTENSIONS].join(',');

const API_ERRORS: Record<string, string> = {
  'too-large': 'fileTooLarge',
  'chunk-too-large': 'fileTooLarge',
  'type-not-allowed': 'fileTypeNotAllowed',
  rejected: 'fileRejected',
};

let counter = 0;
const nextKey = (): string => {
  counter += 1;
  return `f${counter}`;
};

/**
 * The upload area. Each ask is its own control, so a file arrives already
 * labelled with the question it answers; the office then sees "bruto bilans"
 * rather than "scan_03.pdf".
 *
 * A file goes up a megabyte at a time through /api/upload, which is what makes
 * progress real: the bar moves on the bytes the server confirms it has, not on
 * a guess. What the form finally posts is a list of row ids, so a submission
 * carries no file data at all and a visitor can fix a typo on the last step
 * without sending twenty megabytes again.
 */
export function FileDrop({ asks }: { asks: readonly string[] }) {
  const t = useTranslations('forms');
  // Each ask's label and its one line of "why we need this" live under
  // `intake.asks`, so the wording is the same on every form that asks for it.
  const ask = useTranslations('intake.asks');
  const [files, setFiles] = React.useState<Attachment[]>([]);
  const aborts = React.useRef(new Map<string, AbortController>());

  const patch = (key: string, changes: Partial<Attachment>): void => {
    setFiles((current) =>
      current.map((file) => (file.key === key ? { ...file, ...changes } : file)),
    );
  };

  const send = async (key: string, file: File, askedFor: string): Promise<void> => {
    const controller = new AbortController();
    aborts.current.set(key, controller);
    const signal = controller.signal;

    const fail = async (response: Response): Promise<never> => {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(API_ERRORS[body.error ?? ''] ?? 'uploadFailed');
    };

    try {
      const begun = await fetch('/api/upload?action=begin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
        signal,
      });
      if (!begun.ok) await fail(begun);
      const started = (await begun.json()) as { id: string; chunkBytes: number; chunks: number };

      for (let index = 0; index < started.chunks; index += 1) {
        const from = index * started.chunkBytes;
        const piece = file.slice(from, from + started.chunkBytes);
        const sent = await fetch(
          `/api/upload?action=append&id=${started.id}&index=${String(index)}`,
          { method: 'POST', body: piece, signal },
        );
        if (!sent.ok) await fail(sent);
        const progress = (await sent.json()) as { received: number; size: number };
        patch(key, { progress: progress.size ? progress.received / progress.size : 1 });
      }

      const finished = await fetch(
        `/api/upload?action=finish&id=${started.id}&askedFor=${encodeURIComponent(askedFor)}`,
        { method: 'POST', signal },
      );
      if (!finished.ok) await fail(finished);
      const stored = (await finished.json()) as { id: number | string };
      patch(key, { status: 'done', progress: 1, rowId: String(stored.id) });
    } catch (error) {
      if (signal.aborted) return;
      const key_ = error instanceof Error ? error.message : 'uploadFailed';
      patch(key, { status: 'error', error: key_ === 'uploadFailed' ? 'uploadFailed' : key_ });
    } finally {
      aborts.current.delete(key);
    }
  };

  const onChoose = (askedFor: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = '';

    setFiles((current) => {
      const room = MAX_UPLOAD_FILES - current.length;
      const taken = chosen.slice(0, Math.max(room, 0));
      const added: Attachment[] = taken.map((file) => ({
        key: nextKey(),
        name: file.name,
        size: file.size,
        askedFor,
        progress: 0,
        status: file.size > MAX_UPLOAD_BYTES ? 'error' : 'uploading',
        error: file.size > MAX_UPLOAD_BYTES ? 'fileTooLarge' : undefined,
      }));

      const refused = chosen.length > taken.length;
      for (const [position, entry] of added.entries()) {
        const file = taken[position];
        if (file && entry.status === 'uploading') void send(entry.key, file, askedFor);
      }

      const next = [...current, ...added];
      if (refused) {
        next.push({
          key: nextKey(),
          name: '',
          size: 0,
          askedFor,
          progress: 0,
          status: 'error',
          error: 'tooManyFiles',
        });
      }
      return next;
    });
  };

  const remove = (key: string): void => {
    aborts.current.get(key)?.abort();
    aborts.current.delete(key);
    setFiles((current) => current.filter((file) => file.key !== key));
  };

  const stored = files.filter((file) => file.status === 'done' && file.rowId);
  const recommended = asks[0];

  return (
    <div className="flex flex-col gap-3">
      {stored.map((file) => (
        <input key={file.key} type="hidden" name="uploadIds" value={file.rowId} />
      ))}

      {asks.map((value) => {
        const mine = files.filter((file) => file.askedFor === value);
        const filled = mine.some((file) => file.status !== 'error');
        return (
          <div
            key={value}
            className={cn(
              'rounded-lg border p-4 transition-colors',
              filled
                ? 'border-accent bg-accent-soft border-2 p-[15px]'
                : 'border-border bg-surface',
            )}
          >
            <div className="flex flex-wrap items-center gap-3">
              {filled ? <Tick /> : null}
              <div className="min-w-0 flex-1">
                <p className="text-body text-ink m-0 font-medium">
                  {ask(`${value}.label`)}
                  {value === recommended ? (
                    <span className="text-accent-text font-normal"> · {t('recommended')}</span>
                  ) : null}
                </p>
                <p className="text-small text-ink-muted m-0 mt-0.5">{ask(`${value}.why`)}</p>
              </div>
              <label
                className={cn(
                  'border-outline text-ink hover:border-outline-hover bg-surface',
                  'text-small inline-flex min-h-11 cursor-pointer items-center',
                  'rounded-lg border px-4 font-medium',
                  'has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-3',
                  'has-[:focus-visible]:outline-offset-2',
                )}
              >
                {t('addFile')}
                <input
                  type="file"
                  multiple
                  accept={ACCEPT}
                  onChange={onChoose(value)}
                  className="sr-only"
                />
              </label>
            </div>

            {mine.length ? (
              <ul className="mt-3 flex flex-col gap-2" aria-label={t('files')}>
                {mine.map((file) => (
                  <li
                    key={file.key}
                    className="text-small text-ink-body flex items-center gap-3 leading-snug"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {file.name || t('files')}
                      {file.size ? ` · ${sizeOf(file.size)}` : ''}
                    </span>
                    {file.status === 'uploading' ? (
                      <>
                        <progress
                          max={100}
                          value={Math.round(file.progress * 100)}
                          className="w-24"
                          aria-label={t('uploading')}
                        />
                        <span className="text-ink-muted tabular-nums">
                          {Math.round(file.progress * 100)} %
                        </span>
                      </>
                    ) : null}
                    {file.status === 'error' ? (
                      <span className="text-danger">{t(file.error as 'uploadFailed')}</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => remove(file.key)}
                      aria-label={`${t('removeFile')}: ${file.name || t('files')}`}
                      className="text-ink-muted hover:text-ink inline-flex items-center gap-1 rounded-sm p-1"
                    >
                      <X className="size-4" aria-hidden />
                      <span className="text-caption">{t('removeFile')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}

      <p className="text-small text-ink-muted m-0" role="status">
        {stored.length ? t('fileCount', { count: stored.length }) : null}
      </p>
    </div>
  );
}

/** Kilobytes until a file passes a megabyte, then megabytes. Never bytes. */
function sizeOf(bytes: number): string {
  return bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000)).toString()} kB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function Tick() {
  return (
    <span
      aria-hidden
      className="bg-accent text-accent-ink inline-flex size-7 shrink-0 items-center justify-center rounded-full"
    >
      <Check className="size-4" strokeWidth={3} />
    </span>
  );
}
