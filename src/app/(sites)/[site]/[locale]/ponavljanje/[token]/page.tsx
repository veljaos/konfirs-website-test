import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FollowUpForm } from '@/components/academy/follow-up-form';
import { ReviewedAnswers } from '@/components/academy/reviewed-answers';
import { SurveyForm } from '@/components/academy/survey-form';
import { reviewAttempt, shownQuestions } from '@/lib/academy/exam/attempt';
import { FOLLOW_UP_COOKIE, followUpOf, linkIsGood } from '@/lib/academy/follow-up';
import { beginFollowUp } from '@/lib/academy/follow-up-actions';
import { isLocale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { forReader } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/**
 * Three questions, and nothing else on the page.
 *
 * The address in the message is only looked at when it is opened: mail
 * programs open links on their own, and one of them would otherwise have
 * used it up before the reader did. Pressing the button is what uses it.
 */
export default async function FollowUpPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; token: string }>;
}) {
  const { site, locale, token } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'ponavljanje');
  const t = await getTranslations('academy');
  const payload = await payloadClient();

  const frame = (title: string, children: React.ReactNode) => (
    <main id="content" className="container-site py-10">
      <div className="mx-auto max-w-[40rem]">
        <h1 className="font-heading text-2xl">{title}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
  const gone = () =>
    frame(
      t('followUpTitle'),
      <Alert tone="info">
        <p>{t('followUpGone')}</p>
      </Alert>,
    );

  if (token === 'kraj') {
    return frame(
      t('followUpStoppedTitle'),
      <Alert tone="success" role="status">
        <p>{t('followUpStopped')}</p>
      </Alert>,
    );
  }

  if (token !== 'pitanja') {
    if (!(await linkIsGood(payload, token))) return gone();
    return frame(
      t('followUpTitle'),
      <>
        <p className="text-ink-body">{t('followUpLead')}</p>
        <form action={beginFollowUp} className="mt-6">
          <input type="hidden" name="token" value={token} />
          <Button type="submit" size="hero">
            {t('checkBegin')}
          </Button>
        </form>
        <StopForm token={token} label={t('followUpStop')} />
      </>,
    );
  }

  const session = (await cookies()).get(FOLLOW_UP_COOKIE)?.value;
  const open = await followUpOf(payload, session);
  if (!open || !session) return gone();

  if (open.attempt.status === 'started') {
    return frame(
      t('followUpTitle'),
      <>
        <FollowUpForm questions={await forReader(shownQuestions(open.attempt), locale)} />
        <StopForm token={session} label={t('followUpStop')} />
      </>,
    );
  }

  return frame(
    t('followUpDone'),
    <>
      <ReviewedAnswers
        rows={await forReader(reviewAttempt({ attempt: open.attempt, showAnswers: true }), locale)}
      />
      {open.last ? (
        <section className="border-border mt-10 border-t pt-8">
          <SurveyForm />
        </section>
      ) : null}
      <StopForm token={session} label={t('followUpStop')} />
    </>,
  );
}

function StopForm({ token, label }: { token: string; label: string }) {
  return (
    <form action="/api/akademija/ponavljanje/kraj" method="post" className="mt-12">
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="strana" value="1" />
      <button
        type="submit"
        className="text-small text-ink-body min-h-11 underline underline-offset-4"
      >
        {label}
      </button>
    </form>
  );
}
