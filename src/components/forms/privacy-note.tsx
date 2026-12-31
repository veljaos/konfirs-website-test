import type * as React from 'react';
import { useTranslations } from 'next-intl';

const linkTo = (href: string) =>
  function PolicyLink(chunks: React.ReactNode) {
    return (
      <a href={href} className="text-accent-text underline underline-offset-4">
        {chunks}
      </a>
    );
  };

/**
 * What happens to what is being sent, in one sentence, with the policy a
 * click away. Not a box to tick: answering an inquiry and keeping an account
 * do not rest on consent, and a box that has to be ticked is not one either.
 */
export function PrivacyNote({
  about = 'inquiry',
  href,
  termsHref = href,
}: {
  about?: 'inquiry' | 'newsletter' | 'result' | 'account';
  href: string;
  /** The terms of use, which only opening an account names. */
  termsHref?: string;
}) {
  const t = useTranslations('forms.privacyNote');
  return (
    <p className="text-ink-body text-sm">
      {t.rich(about, {
        link: linkTo(href),
        terms: linkTo(termsHref),
      })}
    </p>
  );
}
