import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { PageHeading } from '@/components/content/page-heading';
import { Badge } from '@/components/ui/badge';
import {
  certificatesOf,
  courseOrdersOf,
  enrolmentsOf,
  resumeLesson,
  seatsOfOrder,
} from '@/lib/academy/data';
import { countSeats } from '@/lib/academy/seats';
import { passkeysOf } from '@/lib/auth/passkeys';
import { currentViewer } from '@/lib/auth/viewer';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { accountContext } from './_lib';

export const dynamic = 'force-dynamic';

/**
 * "Pregled": what needs doing, then what there is.
 *
 * It used to be three thin cards repeating the sidebar: a subscription
 * status, a count of trainings, and the date the authenticator was set up.
 * Somebody opening their account has one of a few questions, and all of them
 * are about something waiting: an unpaid pro forma, seats nobody has been
 * given, a document that is ready, the lesson they stopped at.
 *
 * So the page answers those first, each as a whole card that is a link, and
 * puts the counts underneath. A reader with nothing waiting sees only the
 * counts, which is the right amount of page for having nothing to do.
 */
export default async function AccountPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog`);

  const t = await getTranslations('account');
  const auth = await getTranslations('auth');
  const academy = await getTranslations('academy');
  const payments = await getTranslations('payments');

  const payload = await payloadClient();
  const [enrolments, documents, orders, passkeys, waitingOrders] = await Promise.all([
    enrolmentsOf(viewer.id, locale),
    certificatesOf(viewer.id),
    courseOrdersOf(viewer.id, locale),
    passkeysOf(viewer.id),
    payload.find({
      collection: 'orders',
      where: { and: [{ user: { equals: viewer.id } }, { status: { equals: 'issued' } }] },
      sort: '-createdAt',
      limit: 20,
      depth: 1,
      locale,
      overrideAccess: true,
    }),
  ]);

  const unpaid = waitingOrders.docs.length;

  // Seats bought and not yet handed out. Only a paid order can have any.
  let freeSeats = 0;
  for (const order of orders) {
    if (order.status !== 'paid') continue;
    const seats = await seatsOfOrder(order.id as string | number);
    freeSeats += countSeats(seats.map((row) => ({ status: row.status as never }))).free;
  }

  const ready = documents.filter((row) => row.status === 'issued').length;

  const active = enrolments.filter((row) => row.status !== 'completed');
  const finished = enrolments.filter((row) => row.status === 'completed');

  const resumeFrom = active[0];
  const resume = resumeFrom
    ? await resumeLesson({
        enrolmentId: resumeFrom.id as string | number,
        courseId: refId(resumeFrom.course) ?? '',
        locale,
      })
    : null;
  const resumeCourse =
    resumeFrom && typeof resumeFrom.course === 'object' && resumeFrom.course
      ? (resumeFrom.course as Record<string, unknown>)
      : null;

  const subscription = viewer.subscriptions.find((each) => each.status === 'active');
  const pendingSub = viewer.subscriptions.find((each) => each.status === 'pending');
  const expiredSub = viewer.subscriptions.find((each) => each.status === 'expired');
  const subscriptionLine = subscription
    ? t('statusActive', {
        date: subscription.validUntil ? formatDate(subscription.validUntil, locale) : '-',
      })
    : pendingSub
      ? t('statusPending')
      : expiredSub
        ? t('statusExpired', {
            date: expiredSub.validUntil ? formatDate(expiredSub.validUntil, locale) : '-',
          })
        : t('statusNone');

  /* What is waiting, most pressing first. */
  const waiting: { href: string; label: string; value: string; action: string }[] = [];

  if (unpaid > 0) {
    waiting.push({
      href: '/nalog/placanja',
      label: payments('waiting'),
      value: t('unpaidCount', { count: unpaid }),
      action: t('openPayments'),
    });
  }

  if (freeSeats > 0) {
    waiting.push({
      href: '/nalog/obuke',
      label: academy('seatManager'),
      value: t('freeSeats', { count: freeSeats }),
      action: t('openTrainings'),
    });
  }

  if (ready > 0) {
    waiting.push({
      href: '/nalog/dokumenti',
      label: academy('myDocuments'),
      value: t('documentsReady', { count: ready }),
      action: t('openDocuments'),
    });
  }

  if (resume && resumeCourse) {
    waiting.push({
      href: `/kursevi/${String(resumeCourse.slug ?? '')}/${resume.slug}`,
      label: academy('resume'),
      value: `${String(resumeCourse.title ?? '')} · ${academy('lessonOf', {
        current: resume.position,
        total: resume.total,
      })}`,
      action: academy('resumeAction'),
    });
  }

  /* What there is, once nothing needs doing about it. */
  const counts = [
    {
      href: '/nalog/obuke',
      label: t('trainings'),
      value: enrolments.length
        ? [
            t('trainingsActive', { count: active.length }),
            t('trainingsFinished', { count: finished.length }),
          ].join(' · ')
        : t('noTrainingsShort'),
      action: t('openTrainings'),
    },
    {
      href: '/nalog/placanja',
      label: t('payments'),
      value: subscriptionLine,
      action: t('openPayments'),
    },
    {
      href: '/nalog/bezbednost',
      label: t('security'),
      value: [
        viewer.totpEnrolledAt ? auth('appOn') : auth('appOff'),
        t('passkeyCount', { count: passkeys.length }),
      ].join(' · '),
      action: t('openSecurity'),
    },
  ];

  return (
    <div className="section">
      <div className="container-site">
        {/*
         * An app page, so an app heading: the marketing H1 is for a page
         * somebody arrives at, and this is one they come back to.
         *
         * No sign-out button here either: the shell carries one, and two of
         * them on one page is two for a screen reader to read out.
         */}
        <PageHeading size="app">{t('title')}</PageHeading>
        <p className="text-ink-body mt-1 text-sm">{viewer.email}</p>

        {waiting.length ? (
          <section className="mt-8">
            <h2 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
              {t('needsYou')}
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {waiting.map((card) => (
                <li key={`${card.href}-${card.label}`}>
                  <OverviewCard card={card} locale={locale} tone="accent" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
            {t('yourAccount')}
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {counts.map((card) => (
              <li key={card.href}>
                <OverviewCard card={card} locale={locale} tone="plain" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** One card: a label, the one line that matters, and what pressing it does. */
function OverviewCard({
  card,
  locale,
  tone,
}: {
  card: { href: string; label: string; value: string; action: string };
  locale: Locale;
  tone: 'accent' | 'plain';
}) {
  return (
    <Link
      href={localePath(card.href, locale)}
      className={`group flex h-full flex-col gap-1 rounded-[var(--radius-lg)] border p-5 transition-colors ${
        tone === 'accent'
          ? 'border-accent bg-accent-soft hover:border-accent-strong'
          : 'border-border hover:border-accent hover:bg-surface-sunken'
      }`}
    >
      <span className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{card.label}</span>
        {tone === 'accent' ? <Badge tone="accent">{card.value}</Badge> : null}
      </span>
      {tone === 'accent' ? null : <span className="text-ink-body text-sm">{card.value}</span>}
      <span className="text-accent-text mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium">
        {card.action}
        <ArrowRight
          aria-hidden
          strokeWidth={1.5}
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
