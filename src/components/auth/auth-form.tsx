'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { emptyAuthState, type AuthState } from '@/lib/auth/state';

export type AuthAction = (state: AuthState, formData: FormData) => Promise<AuthState>;

/**
 * The frame every authentication form sits in: the server action, the
 * pending state, and one place where a refusal is shown.
 *
 * The forms themselves are plain `input` elements posted to a server action,
 * so every one of them works with JavaScript switched off. What the client
 * adds is the disabled button while it is in flight and the error without a
 * reload — nothing a reader depends on.
 */
export function AuthForm({
  action,
  submitLabel,
  children,
  footer,
  onSuccess,
  block = false,
}: {
  action: AuthAction;
  submitLabel: string;
  /** A full-width button, as the sign-in screens have. */
  block?: boolean;
  children: (args: {
    state: AuthState;
    pending: boolean;
    /** The translated message for one field, or undefined when it is fine. */
    error: (field: string) => string | undefined;
  }) => React.ReactNode;
  footer?: React.ReactNode;
  /** Rendered instead of the form once the action reports success. */
  onSuccess?: (state: AuthState) => React.ReactNode;
}) {
  const t = useTranslations('auth');
  const [state, submit, pending] = useActionState(action, emptyAuthState);

  const error = (field: string): string | undefined => {
    const key = state.errors?.[field];
    return key ? t(`errors.${key}`) : undefined;
  };

  if (state.status === 'success' && onSuccess) return <>{onSuccess(state)}</>;

  return (
    <form action={submit} noValidate className="flex flex-col gap-5">
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          <p>
            {t(
              `errors.${state.message}`,
              state.retryMinutes ? { minutes: state.retryMinutes } : undefined,
            )}
          </p>
        </Alert>
      ) : null}

      {state.status === 'success' && state.message ? (
        <Alert tone="success" role="status">
          <p>{t(`notices.${state.message}`)}</p>
        </Alert>
      ) : null}

      {children({ state, pending, error })}

      <div className={block ? 'mt-1' : undefined}>
        <Button type="submit" disabled={pending} block={block}>
          {submitLabel}
        </Button>
      </div>

      {footer}
    </form>
  );
}
