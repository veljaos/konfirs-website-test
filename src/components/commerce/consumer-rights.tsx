'use client';

import * as React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export interface RightsTexts {
  notice: string;
  /** The sentence for what is being bought, one line for each kind of thing. */
  consent: string;
  withoutConsent: string;
  /** "Kupi i plati": the button has to say that ordering is paying. */
  button: string;
  companyTerms: string;
  /** Where the statement is written, and the terms in full. */
  withdrawalHref: string;
  termsHref: string;
}

/**
 * What a private person reads before paying: that they may change their
 * mind, and a box about starting at once, which is never ticked for them.
 * A company has no such right and reads its own terms instead.
 */
export function ConsumerRights({
  buyer,
  texts,
}: {
  buyer: 'company' | 'person';
  texts: RightsTexts;
}) {
  const t = useTranslations('withdrawal');
  const [agreed, setAgreed] = React.useState(false);
  const person = buyer === 'person';
  const text = person ? texts.notice : texts.companyTerms;

  return (
    <section className="flex flex-col gap-4" data-rights={buyer}>
      <h2 className="text-lg">{t(person ? 'right' : 'companyTerms')}</h2>
      {text ? (
        <p className="text-ink-body text-sm whitespace-pre-line">{text}</p>
      ) : (
        <p className="text-ink-body text-sm">{t('termsOpen')}</p>
      )}
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {person ? (
          <Link
            href={texts.withdrawalHref}
            className="text-accent-text underline underline-offset-4"
          >
            {t('formLink')}
          </Link>
        ) : null}
        <Link href={texts.termsHref} className="text-accent-text underline underline-offset-4">
          {t('purchaseTerms')}
        </Link>
      </p>
      {person && texts.consent ? (
        <div>
          <label className="border-border has-checked:border-accent has-checked:bg-surface-sunken flex items-start gap-3 rounded-[var(--radius-sm)] border p-4">
            <input
              type="checkbox"
              name="consent"
              checked={agreed}
              onChange={(event) => {
                setAgreed(event.currentTarget.checked);
              }}
              className="mt-1 size-5 shrink-0 accent-[var(--color-accent)]"
            />
            <span className="whitespace-pre-line">{texts.consent}</span>
          </label>
          <p className="text-ink-body mt-2 text-sm" aria-live="polite">
            {agreed ? null : texts.withoutConsent}
          </p>
        </div>
      ) : null}
    </section>
  );
}
