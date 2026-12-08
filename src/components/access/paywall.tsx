import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AccessVerdict } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

/**
 * What a reader sees in place of something they may not read yet.
 *
 * It says which of the two things is missing — an account or a current
 * subscription — because "you cannot see this" is useless and "sign in" is
 * wrong when the reader is already signed in.
 */
export function Paywall({
  verdict,
  locale,
  labels,
  summary,
}: {
  verdict: Extract<AccessVerdict, { allowed: false }>;
  locale: Locale;
  labels: {
    loginTitle: string;
    loginBody: string;
    loginAction: string;
    subscriptionTitle: string;
    subscriptionBody: string;
    subscriptionAction: string;
  };
  /** The part that is public. Shown above the wall, not behind it. */
  summary?: React.ReactNode;
}) {
  const login = verdict.reason === 'login-required';
  const title = login ? labels.loginTitle : labels.subscriptionTitle;
  const body = login ? labels.loginBody : labels.subscriptionBody;
  const action = login ? labels.loginAction : labels.subscriptionAction;
  const href = localePath(login ? '/nalog/prijava' : '/nalog/pretplata', locale);

  return (
    <div className="flex flex-col gap-6">
      {summary}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface-sunken p-6 md:p-8">
        <p className="flex items-center gap-2 font-heading text-lg">
          <Lock className="size-5 text-accent-text" aria-hidden />
          {title}
        </p>
        <p className="measure mt-3 text-ink-body">{body}</p>
        <Button asChild className="mt-5">
          <a href={href}>{action}</a>
        </Button>
      </div>
    </div>
  );
}
