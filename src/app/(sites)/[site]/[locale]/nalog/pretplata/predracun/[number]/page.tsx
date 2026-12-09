import { redirect } from 'next/navigation';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../../../_lib';

export const dynamic = 'force-dynamic';

/**
 * Where a pro forma used to live.
 *
 * It moved to `/nalog/predracun/<number>` when trainings started being paid
 * for the same way, and this redirect stays because the old address is in
 * every pro forma e-mail that has already gone out.
 */
export default async function OldProformaPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; number: string }>;
}) {
  const { locale } = await accountContext(params as Promise<{ site: string; locale: string }>);
  const { number } = await params;
  redirect(localePath(`/nalog/predracun/${number}`, locale));
}
