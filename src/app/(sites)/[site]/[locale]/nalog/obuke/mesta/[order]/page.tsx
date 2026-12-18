import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { PageHeading } from '@/components/content/page-heading';
import { InviteSeatForm, RevokeSeatForm } from '@/components/academy/seat-forms';
import { currentViewer } from '@/lib/auth/viewer';
import { seatsOfOrder } from '@/lib/academy/data';
import { countSeats, hasFreeSeat } from '@/lib/academy/seats';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { accountContext } from '../../../_lib';

export const dynamic = 'force-dynamic';

/**
 * The seat manager: who has been offered a place, who took it, how far they
 * got.
 *
 * Only the buyer sees it, and only once the order is paid. The progress of
 * each learner is shown because the company paid for it; nothing else about
 * them is, because nothing else is the company's business.
 */
export default async function SeatManagerPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; order: string }>;
}) {
  const { locale } = await accountContext(params as Promise<{ site: string; locale: string }>);
  const { order: orderParam } = await params;
  const orderId = Number(orderParam);
  if (!Number.isInteger(orderId) || orderId < 1) notFound();

  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/nalog/obuke/mesta/${orderParam}`)}`,
    );
  }

  const t = await getTranslations('academy');
  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 1, locale, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  if (!order || order.kind !== 'course' || refId(order.user) !== viewer.id) notFound();

  const course = (typeof order.course === 'object' ? order.course : null) as Record<
    string,
    unknown
  > | null;
  const seats = await seatsOfOrder(orderId);
  const count = countSeats(seats.map((row) => ({ status: row.status as never })));
  const free = hasFreeSeat(seats.map((row) => ({ status: row.status as never })));

  // The progress of each learner who took a seat, counted from their own
  // enrolment rather than from the seat row.
  const enrolments = await payload.find({
    collection: 'enrolments',
    where: { order: { equals: orderId } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  const progressByUser = new Map<string, number>();
  for (const row of enrolments.docs as unknown as Record<string, unknown>[]) {
    progressByUser.set(String(refId(row.user)), Number(row.progress ?? 0));
  }

  const statusLabel = (status: string) =>
    status === 'free'
      ? t('seatStatusFree')
      : status === 'invited'
        ? t('seatStatusInvited')
        : status === 'accepted'
          ? t('seatStatusAccepted')
          : t('seatStatusRevoked');

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading size="app">{t('seatManager')}</PageHeading>
          <p className="mt-3 text-lg font-medium">{String(course?.title ?? '')}</p>
          <p className="text-ink-body mt-3">{t('seatManagerLead')}</p>

          <p className="text-small text-ink-body mt-6">
            {t('seatsBought', { count: count.bought })} · {t('seatsFree', { count: count.free })} ·{' '}
            {t('seatsInvited', { count: count.invited })} ·{' '}
            {t('seatsTaken', { count: count.taken })}
          </p>

          {order.status === 'paid' ? (
            <div className="mt-8">
              <InviteSeatForm orderId={orderId} disabled={!free} />
            </div>
          ) : (
            <p className="text-ink-body mt-8">{t('orderNotPaid')}</p>
          )}

          <ul className="mt-8 flex flex-col gap-3">
            {seats.map((seat) => {
              const learner = (typeof seat.user === 'object' ? seat.user : null) as Record<
                string,
                unknown
              > | null;
              const percent = learner ? (progressByUser.get(String(learner.id)) ?? 0) : null;
              return (
                <li
                  key={String(seat.id)}
                  className="border-border flex flex-wrap items-center justify-between gap-3 rounded-sm border p-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {typeof seat.email === 'string' && seat.email
                        ? seat.email
                        : t('seatStatusFree')}
                    </p>
                    <p className="text-small text-ink-body mt-1">
                      {statusLabel(String(seat.status ?? 'free'))}
                      {seat.acceptedAt
                        ? ` · ${formatDate(String(seat.acceptedAt), locale)}`
                        : seat.invitedAt
                          ? ` · ${formatDate(String(seat.invitedAt), locale)}`
                          : ''}
                      {percent !== null ? ` · ${t('progress')} ${String(percent)}%` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {seat.status === 'accepted' ? (
                      <Badge tone="success">{t('seatStatusAccepted')}</Badge>
                    ) : null}
                    {seat.status === 'invited' ? <RevokeSeatForm seatId={Number(seat.id)} /> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}
