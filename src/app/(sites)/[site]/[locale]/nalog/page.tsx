import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { SignOutButton } from '@/components/auth/sign-out-button';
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

  const sections = [
    { href: '/nalog/pretplata', label: t('subscription'), value: subscription },
    { href: '/nalog/obuke', label: t('trainings') },
    { href: '/nalog/preuzimanja', label: t('downloads') },
    { href: '/nalog/upiti', label: t('inquiries') },
    { href: '/nalog/2fa', label: t('twoFactor') },
    { href: '/nalog/podaci', label: t('data') },
  ];

  return (
    <div className="section">
      <div className="container-site">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="measure">
            <PageHeading>{t('title')}</PageHeading>
            <p className="mt-4 text-ink-body">{viewer.email}</p>
          </div>
          <SignOutButton />
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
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

        <p className="mt-10 measure text-sm text-ink-body">
          {auth('enrolledAt', {
            date: viewer.totpEnrolledAt ? formatDate(viewer.totpEnrolledAt, locale) : '—',
          })}
        </p>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
