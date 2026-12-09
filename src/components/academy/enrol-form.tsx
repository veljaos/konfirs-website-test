'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { enrolInTraining } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * One button: "Prijavite se".
 *
 * A free training needs nothing more. Somebody who is not signed in sees a
 * link to the sign-in page carrying where to come back to, rather than a
 * button that fails when they press it.
 */
export function EnrolForm({
  slug,
  signedIn,
  signInHref,
  openHref,
}: {
  slug: string;
  signedIn: boolean;
  signInHref: string;
  openHref: string;
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(enrolInTraining, emptyAcademyState);

  if (!signedIn) {
    return (
      <Button asChild size="hero">
        <Link href={signInHref}>{t('signInToEnrol')}</Link>
      </Button>
    );
  }

  if (state.status === 'success') {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success" role="status">
          <p>{t('enrolled')}</p>
        </Alert>
        <Button asChild size="hero">
          <Link href={openHref}>{t('open')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {t('enrol')}
      </Button>
    </form>
  );
}
