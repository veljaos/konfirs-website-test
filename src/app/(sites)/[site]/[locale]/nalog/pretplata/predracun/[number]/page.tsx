import { permanentRedirect } from 'next/navigation';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../../../_lib';

/**
 * A pro forma had two addresses: this one for a subscription and
 * `/nalog/predracun` for a training. Somebody who bought both had their
 * invoices in two places. There is one now.
 */
export default async function SubscriptionProformaRedirect({
  params,
}: {
  params: Promise<{ site: string; locale: string; number: string }>;
}) {
  const { locale } = await accountContext(params);
  const { number } = await params;
  permanentRedirect(`${localePath('/nalog/predracun', locale)}/${encodeURIComponent(number)}`);
}
