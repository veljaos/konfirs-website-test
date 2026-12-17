import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { enrolmentsOf } from '@/lib/academy/data';
import { currentViewer } from '@/lib/auth/viewer';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from './_lib';

export const dynamic = 'force-dynamic';

/** Everything the account is, on one page, with a link to each part. */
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
  const trainings = (await enrolmentsOf(viewer.id, locale)).length;

  const active = viewer.subscriptions.find((each) => each.status === 'active');
  const pending = viewer.subscriptions.find((each) => each.status === 'pending');
  const expired = viewer.subscriptions.find((each) => each.status === 'expired');

  const subscription = active
    ? t('statusActive', { date: active.validUntil ? formatDate(active.validUntil, locale) : '—' })
    : pending
      ? t('statusPending')
      : expired
        ? t('statusExpired', {
            date: expired.validUntil ? formatDate(expired.validUntil, locale) : '—',
          })
        : t('statusNone');

  // Only what has something to say. The sidebar is the navigation now, and
  // six cards that repeat it are six more things to read past.
  const sections = [
    { href: '/nalog/pretplata', label: t('subscription'), value: subscription },
    {
      href: '/nalog/obuke',
      label: t('trainings'),
      value: trainings > 0 ? t('trainingsCount', { count: trainings }) : t('noTrainingsShort'),
    },
    {
      href: '/nalog/bezbednost',
      label: t('security'),
      value: auth('enrolledAt', {
        date: viewer.totpEnrolledAt ? formatDate(viewer.totpEnrolledAt, locale) : '—',
      }),
    },
  ];

  return (
    <div className="section">
      <div className="container-site">
        {/*
         * No sign-out button here: the shell carries one, and two of them on
         * one page is two of them for a screen reader to read out and one
         * for a test to trip over.
         */}
        <div className="measure">
          <PageHeading>{t('title')}</PageHeading>
          <p className="text-ink-body mt-4">{viewer.email}</p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {sections.map((section) => (
            <li key={section.href}>
              <Link
                href={localePath(section.href, locale)}
                className="flex h-full flex-col gap-1 rounded-[var(--radius-sm)] border border-border p-5 hover:border-accent hover:bg-surface-sunken"
              >
                <span className="font-medium">{section.label}</span>
                {section.value ? (
                  <span className="text-sm text-ink-body">{section.value}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
