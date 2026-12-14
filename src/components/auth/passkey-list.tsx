'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { startRegistration } from '@simplewebauthn/browser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';

export interface PasskeyRow {
  id: number;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

/**
 * The passkeys on this account: add one, name it, remove it.
 *
 * The one rule the buttons enforce is the one that matters: nobody may
 * remove their last way in. A person with one passkey and no password they
 * remember would be locked out by a tidy-up.
 */
export function PasskeyList({
  passkeys,
  canRemoveAll,
}: {
  passkeys: PasskeyRow[];
  canRemoveAll: boolean;
}) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [name, setName] = useState('');
  // Whether this browser knows about passkeys at all. It is read after the
  // first paint, because the server has no way of knowing it and a guess
  // would hide the button from somebody who can use it.
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSupported(typeof window !== 'undefined' && Boolean(window.PublicKeyCredential));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const add = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const begun = await fetch('/api/auth/passkey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ step: 'register-options' }),
      });
      const body = (await begun.json()) as { ok?: boolean; options?: unknown; error?: string };
      if (!body.ok || !body.options) {
        setMessage(body.error === 'signInAgain' ? t('passkeySignInAgain') : t('passkeyFailed'));
        return;
      }

      const answer = await startRegistration({
        optionsJSON: body.options as Parameters<typeof startRegistration>[0]['optionsJSON'],
      });

      const done = await fetch('/api/auth/passkey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ step: 'register', response: answer, name: name.trim() }),
      });
      if (!done.ok) {
        setMessage(t('passkeyFailed'));
        return;
      }
      setName('');
      setMessage(t('passkeyAdded'));
      router.refresh();
    } catch (problem) {
      const kind = problem instanceof Error ? problem.name : '';
      if (kind !== 'NotAllowedError' && kind !== 'AbortError') setMessage(t('passkeyFailed'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    setBusy(true);
    setMessage(null);
    try {
      const done = await fetch('/api/auth/passkey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ step: 'remove', passkey: id }),
      });
      setMessage(done.ok ? t('passkeyRemoved') : t('passkeyFailed'));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {passkeys.length ? (
        <ul className="flex flex-col gap-3">
          {passkeys.map((row) => (
            <li
              key={row.id}
              className="border-border flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
            >
              <div>
                <p className="font-medium">{row.name}</p>
                <p className="text-small text-ink-muted">
                  {t('passkeyAddedOn')} {row.createdAt}
                  {row.lastUsedAt ? ` · ${t('passkeyLastUsed')} ${row.lastUsedAt}` : ''}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy || (!canRemoveAll && passkeys.length === 1)}
                onClick={() => void remove(row.id)}
              >
                {t('passkeyRemove')}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-body">{t('passkeyNone')}</p>
      )}

      {supported ? (
        <div className="flex flex-col gap-3">
          <Field id="passkey-name" label={t('passkeyName')}>
            {(props) => (
              <Input
                {...props}
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                placeholder={t('passkeyNamePlaceholder')}
              />
            )}
          </Field>
          <div>
            <Button type="button" disabled={busy} onClick={() => void add()}>
              {t('passkeyAdd')}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-ink-body">{t('passkeyUnsupported')}</p>
      )}

      {message ? <p className="text-small">{message}</p> : null}
    </div>
  );
}
