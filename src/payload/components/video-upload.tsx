'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, useDocumentInfo } from '@payloadcms/ui';

interface State {
  state: 'empty' | 'waiting' | 'working' | 'ready' | 'failed';
  percent: number;
  problem: string | null;
  playable: boolean;
  captions: string[];
  upload: { name: string; size: number; received: number } | null;
}

const CAPTIONS = [
  { language: 'sr', label: 'Titl na srpskom' },
  { language: 'en', label: 'Titl na engleskom' },
] as const;

/** A dropped connection is tried again, a little later each time. */
const PAUSES = [1, 2, 4, 8, 15, 30, 30, 30];

const wait = (seconds: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, seconds * 1000);
  });

async function readMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  return body?.message ?? 'Nije uspelo. Pokušajte ponovo.';
}

/**
 * The upload of a recording, in pieces.
 *
 * A lecture is up to two gigabytes and an office line drops, so the file
 * goes up eight megabytes at a time and the server says how much it has. A
 * piece that did not arrive is sent again. If the page was closed, choosing
 * the same file again continues from where it stopped.
 */
export function VideoUpload() {
  const { id } = useDocumentInfo();
  const address = `/api/akademija/snimci?id=${String(id ?? '')}`;
  const [state, setState] = useState<State | null>(null);
  const [sent, setSent] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement | null>(null);
  const stop = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!id) return;
    const response = await fetch(address, { cache: 'no-store' }).catch(() => null);
    if (response?.ok) setState((await response.json()) as State);
  }, [address, id]);

  const inWork = state?.state === 'waiting' || state?.state === 'working';
  useEffect(() => {
    const first = setTimeout(() => void refresh(), 0);
    const timer = inWork ? setInterval(() => void refresh(), 4000) : undefined;
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh, inWork]);

  // Leaving the page in the middle of two gigabytes deserves a question.
  useEffect(() => {
    if (sent === null) return;
    const ask = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', ask);
    return () => {
      window.removeEventListener('beforeunload', ask);
    };
  }, [sent]);

  if (!id) return <p>Sačuvajte naziv, pa će se ovde pojaviti otpremanje.</p>;

  const post = (body: Record<string, unknown>) =>
    fetch(address, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });

  const upload = async (file: File) => {
    setMessage(null);
    const abort = new AbortController();
    stop.current = abort;
    try {
      const begun = await post({ action: 'begin', name: file.name, size: file.size });
      if (!begun.ok) {
        setMessage(await readMessage(begun));
        return;
      }
      const start = (await begun.json()) as { received: number; chunk: number };
      let at = start.received;
      let misses = 0;
      setSent(at / file.size);
      while (at < file.size) {
        const response = await fetch(`${address}&od=${String(at)}`, {
          method: 'PUT',
          body: file.slice(at, at + start.chunk),
          signal: abort.signal,
        }).catch(() => null);
        if (abort.signal.aborted) {
          setMessage('Zaustavljeno. Izaberite istu datoteku da nastavite odatle gde je stala.');
          return;
        }
        if (response?.ok) {
          at = ((await response.json()) as { received: number }).received;
          misses = 0;
          setSent(at / file.size);
          continue;
        }
        if (response && response.status < 500) {
          setMessage(await readMessage(response));
          return;
        }
        const pause = PAUSES[misses];
        if (pause === undefined) {
          setMessage(
            'Veza se prekinula. Izaberite istu datoteku da nastavite odatle gde je stala.',
          );
          return;
        }
        misses += 1;
        await wait(pause);
      }
    } catch {
      setMessage('Veza se prekinula. Izaberite istu datoteku da nastavite odatle gde je stala.');
    } finally {
      stop.current = null;
      if (picker.current) picker.current.value = '';
      await refresh();
      setSent(null);
    }
  };

  const caption = async (language: string, file: File) => {
    setMessage(null);
    const response = await fetch(`${address}&titl=${language}`, { method: 'PUT', body: file });
    setMessage(response.ok ? 'Titl je sačuvan.' : await readMessage(response));
    await refresh();
  };

  const half = state?.upload && state.upload.received < state.upload.size ? state.upload : null;
  const line =
    sent !== null
      ? `Otprema se: ${String(Math.floor(sent * 100))} %. Ne zatvarajte stranicu.`
      : state?.state === 'waiting'
        ? 'Stigao je i čeka na red za obradu.'
        : state?.state === 'working'
          ? `Obrađuje se: ${String(state.percent)} %. Možete da zatvorite stranicu.`
          : state?.state === 'failed'
            ? `Obrada nije uspela. ${state.problem ?? ''}`
            : half
              ? `Otpremljeno je ${String(Math.floor((half.received / half.size) * 100))} % datoteke „${half.name}”. Izaberite je ponovo da se nastavi.`
              : state?.state === 'ready'
                ? 'Snimak je spreman.'
                : 'Snimka još nema.';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: '1rem 0' }}>
      <p role="status" style={{ margin: 0, fontWeight: 600 }}>
        {line}
      </p>
      {sent !== null ? <progress value={sent} max={1} style={{ width: '100%' }} /> : null}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input
          ref={picker}
          type="file"
          accept="video/mp4,video/quicktime,.mp4,.m4v,.mov"
          aria-label="Snimak"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        {sent === null ? (
          <Button
            buttonStyle="secondary"
            margin={false}
            disabled={inWork}
            onClick={() => picker.current?.click()}
          >
            {state?.playable ? 'Zamenite snimak' : 'Izaberite MP4'}
          </Button>
        ) : (
          <Button buttonStyle="secondary" margin={false} onClick={() => stop.current?.abort()}>
            Zaustavite
          </Button>
        )}
        {state?.state === 'failed' ? (
          <Button
            buttonStyle="secondary"
            margin={false}
            onClick={() => {
              void post({ action: 'again' }).then(async (response) => {
                setMessage(response.ok ? null : await readMessage(response));
                await refresh();
              });
            }}
          >
            Obradite ponovo
          </Button>
        ) : null}
      </div>
      <p style={{ margin: 0, opacity: 0.7, maxWidth: '40rem' }}>
        Najviše 2 GB. Od datoteke se pravi snimak u rezoluciji 720p, a original se posle toga briše,
        pa ga sačuvajte kod sebe.
      </p>

      {CAPTIONS.map(({ language, label }) => {
        const there = state?.captions.includes(language) ?? false;
        return (
          <div key={language} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <label style={{ minWidth: '18rem' }}>
              {label} (.vtt): {there ? 'postoji' : 'nema ga'}{' '}
              <input
                type="file"
                accept=".vtt,text/vtt"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void caption(language, file);
                  event.target.value = '';
                }}
              />
            </label>
            {there ? (
              <Button
                buttonStyle="secondary"
                size="small"
                margin={false}
                onClick={() => {
                  void post({ action: 'remove-caption', language }).then(refresh);
                }}
              >
                Obrišite titl
              </Button>
            ) : null}
          </div>
        );
      })}
      {message ? (
        <p role="alert" style={{ margin: 0 }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
