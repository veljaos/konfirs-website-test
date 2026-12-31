import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { AcceptPlanPlace } from '@/components/commerce/places-forms';
import { PageHeading } from '@/components/content/page-heading';
import { Alert } from '@/components/ui/alert';
import { currentViewer } from '@/lib/auth/viewer';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../../_lib';

export const dynamic = 'force-dynamic';

/** Accepting a place in a subscription somebody else pays for. */
export default async function PlanPlacePage({
  params,
}: {
  params: Promise<{ site: string; locale: string; token: string }>;
}) {
  const { locale } = await accountContext(params);
  const { token } = await params;
  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/nalog/pristup/${token}`)}`,
    );
  }

  const t = await getTranslations('subscription.places');
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'planSeats',
    where: { and: [{ token: { equals: token } }, { status: { equals: 'invited' } }] },
    limit: 1,
    depth: 2,
    locale,
    overrideAccess: true,
  });
  const subscription = docs[0]?.subscription;
  const plan = subscription && typeof subscription === 'object' ? subscription.plan : null;

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading size="app">{t('acceptTitle')}</PageHeading>
          {plan && typeof plan === 'object' ? (
            <>
              <p className="mt-4 text-lg font-medium">{plan.name}</p>
              {plan.description ? <p className="text-ink-body mt-2">{plan.description}</p> : null}
              <div className="mt-8">
                <AcceptPlanPlace token={token} openHref={localePath('/nalog/pretplata', locale)} />
              </div>
            </>
          ) : (
            <Alert tone="warning" className="mt-6">
              <p>{t('accessGone')}</p>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
