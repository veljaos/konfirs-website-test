import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { AcceptSeatForm } from '@/components/academy/accept-seat-form';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * Taking a seat a company bought.
 *
 * The token in the address is the whole of the invitation, so the page says
 * nothing about the company or about anybody else: it names the training and
 * offers one button. Signing in is required, because a seat belongs to a
 * person and the progress and the document are theirs.
 */
export default async function SeatPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; token: string }>;
}) {
  const { site, locale, token } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'mesto');

  const t = await getTranslations('academy');
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'courseSeats',
    where: { and: [{ token: { equals: token } }, { status: { equals: 'invited' } }] },
    limit: 1,
    depth: 1,
    locale,
    overrideAccess: true,
  });
  const seat = found.docs[0] as unknown as Record<string, unknown> | undefined;

  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/mesto/${token}`)}`,
    );
  }

  const course =
    seat && typeof seat.course === 'object' ? (seat.course as Record<string, unknown>) : null;

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('acceptSeatTitle')}</PageHeading>

          {seat && course ? (
            <>
              <p className="mt-4 text-lg font-medium">{String(course.title ?? '')}</p>
              <p className="text-ink-body mt-2">{String(course.summary ?? '')}</p>
              <p className="text-ink-body mt-4">{t('seatPrivacy')}</p>
              <div className="mt-8">
                <AcceptSeatForm
                  token={token}
                  openHref={localePath(`/kursevi/${String(course.slug ?? '')}`, locale)}
                />
              </div>
            </>
          ) : (
            <Alert tone="warning" className="mt-6">
              <p>{t('seatGone')}</p>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}
