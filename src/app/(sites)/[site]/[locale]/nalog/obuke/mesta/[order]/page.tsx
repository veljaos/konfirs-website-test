import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/content/page-heading';
import { InviteSeatForm, RevokeSeatForm } from '@/components/academy/seat-forms';
import { currentViewer } from '@/lib/auth/viewer';
import { seatsOfOrder, onePerPlace, boughtTitle } from '@/lib/academy/data';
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

  if (
    !order ||
    (order.kind !== 'course' && order.kind !== 'bundle') ||
    refId(order.user) !== viewer.id
  )
    notFound();

  const sold = (
    typeof (order.kind === 'bundle' ? order.bundle : order.course) === 'object'
      ? order.kind === 'bundle'
        ? order.bundle
        : order.course
      : null
  ) as { slug?: string } | null;
  const seats = onePerPlace(await seatsOfOrder(orderId));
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
  // Trainings bought together count as one: the average of what was done.
  const done = new Map<string, number[]>();
  for (const row of enrolments.docs as unknown as Record<string, unknown>[]) {
    const who = String(refId(row.user));
    done.set(who, [...(done.get(who) ?? []), Number(row.progress ?? 0)]);
  }
  const progressByUser = new Map(
    [...done].map(([who, each]) => [
      who,
      Math.round(each.reduce((sum, one) => sum + one, 0) / each.length),
    ]),
  );

  return (
    <div className="section">
      <div className="container-site">
        <div className="max-w-[45rem]">
          <p className="text-small">
            <Link
              href={localePath('/nalog/obuke', locale)}
              className="text-ink-muted hover:text-accent-text underline-offset-4 hover:underline"
            >
              {t('backToMyTrainings')}
            </Link>
          </p>
          <PageHeading size="app" className="mt-2">
            {t('seatManager')}
          </PageHeading>
          <p className="mt-2 text-lg font-medium">{boughtTitle(order)}</p>
          {order.proformaNumber ? (
            <p className="text-small text-ink-body mt-1">
              {t('proformaNumber', { number: String(order.proformaNumber) })}
            </p>
          ) : null}
          <p className="text-ink-body mt-4">{t('seatManagerLead')}</p>

          {/* Four numbers, read at a glance, instead of one line of four
              counts separated by dots. */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label={t('seatsBoughtLabel')} value={count.bought} />
            <Stat label={t('seatsFreeLabel')} value={count.free} />
            <Stat label={t('seatsInvitedLabel')} value={count.invited} />
            <Stat label={t('seatsTakenLabel')} value={count.taken} />
          </dl>

          {order.status !== 'paid' ? (
            <p className="text-ink-body mt-8">{t('orderNotPaid')}</p>
          ) : free ? (
            <div className="mt-8">
              <InviteSeatForm orderId={orderId} disabled={false} freeSeats={count.free} />
            </div>
          ) : (
            /*
             * Every seat is somebody's. A half-disabled form here reads as
             * something broken; a sentence saying what is true, and the two
             * ways forward, reads as an answer.
             */
            <div className="border-border bg-surface-sunken mt-8 rounded-[var(--radius-lg)] border p-5">
              <p className="text-ink-body">{t('everySeatAssigned', { bought: count.bought })}</p>
              <Button asChild variant="secondary" size="sm" className="mt-4">
                <Link href={localePath(`/kupovina/${String(sold?.slug ?? '')}`, locale)}>
                  {t('buyMoreSeats')}
                </Link>
              </Button>
            </div>
          )}

          <ul className="mt-8 flex flex-col gap-3">
            {seats.map((seat) => {
              const learner = (typeof seat.user === 'object' ? seat.user : null) as Record<
                string,
                unknown
              > | null;
              const percent = learner ? (progressByUser.get(String(learner.id)) ?? 0) : null;
              const status = String(seat.status ?? 'free');
              const when = seat.acceptedAt ?? seat.invitedAt;
              return (
                <li
                  key={String(seat.id)}
                  className="border-border flex flex-col gap-3 rounded-[var(--radius-lg)] border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {typeof seat.email === 'string' && seat.email
                          ? seat.email
                          : t('seatStatusFree')}
                      </span>
                      {/* The state is the badge, and nowhere else: it used to
                          be repeated in the line under it as well. */}
                      {status === 'invited' ? (
                        <Badge tone="warning">{t('seatStatusInvited')}</Badge>
                      ) : null}
                      {status === 'accepted' ? (
                        <Badge tone="success">{t('seatStatusAccepted')}</Badge>
                      ) : null}
                    </p>
                    {when ? (
                      <p className="text-small text-ink-body mt-1">
                        {formatDate(String(when), locale)}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    {percent !== null ? (
                      <span className="text-small text-ink-body tabular-nums">
                        {t('progress')} {percent}%
                      </span>
                    ) : null}
                    {status === 'invited' ? <RevokeSeatForm seatId={Number(seat.id)} /> : null}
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

/** One of the four counts at the top: a number, and what it counts. */
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-border bg-surface-sunken rounded-[var(--radius-sm)] border px-4 py-3">
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="font-heading mt-1 text-lg tabular-nums">{value}</dd>
    </div>
  );
}
