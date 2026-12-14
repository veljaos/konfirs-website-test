'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { startAuthentication } from '@simplewebauthn/browser';
import { Button } from '@/components/ui/button';

/**
 * "Prijavite se otiskom prsta ili licem".
 *
 * Two ways in, on one page. The button asks for a passkey outright; the
 * conditional request below it is the quiet one: the browser offers the key
 * by itself when the e-mail field is focused, which is what makes signing
 * in on a phone one tap and no typing.
 *
 * Neither reaches the fingerprint or the face. The device checks the person
 * and signs a challenge; the signature is all that is sent.
 */
export function PasskeySignIn({ next }: { next?: string }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);
  const started = useRef(false);

  const signIn = async (conditional: boolean) => {
    setError(null);
    if (!conditional) setBusy(true);
    try {
      const begun = await fetch('/api/auth/passkey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ step: 'sign-in-options' }),
      });
      const body = (await begun.json()) as { ok?: boolean; options?: unknown };
      if (!body.ok || !body.options) throw new Error('options');

      const answer = await startAuthentication({
        optionsJSON: body.options as Parameters<typeof startAuthentication>[0]['optionsJSON'],
        useBrowserAutofill: conditional,
      });

      const done = await fetch('/api/auth/passkey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ step: 'sign-in', response: answer }),
      });
      if (!done.ok) throw new Error('refused');
      router.replace(next ?? '/nalog');
      router.refresh();
    } catch (problem) {
      // A person who changed their mind is not an error worth shouting at.
      const name = problem instanceof Error ? problem.name : '';
      if (name !== 'NotAllowedError' && name !== 'AbortError' && !conditional) {
        setError(t('passkeyFailed'));
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const check = async (): Promise<void> => {
      if (typeof window === 'undefined' || !window.PublicKeyCredential) return;
      await Promise.resolve();
      setSupported(true);
      const autofill = await PublicKeyCredential.isConditionalMediationAvailable?.().catch(
        () => false,
      );
      if (autofill) void signIn(true);
    };
    void check();
    // Once, when the page opens: a second conditional request would cancel
    // the one the browser is already showing, so `signIn` is deliberately
    // not a dependency here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) return null;

  return (
    <div className="mt-4 flex flex-col gap-2">
      <Button type="button" variant="secondary" disabled={busy} onClick={() => void signIn(false)}>
        {t('passkeySignIn')}
      </Button>
      {error ? <p className="text-small text-danger-text">{error}</p> : null}
    </div>
  );
}
