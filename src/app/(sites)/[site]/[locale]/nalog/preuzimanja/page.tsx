import { permanentRedirect } from 'next/navigation';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../_lib';

/** "Preuzimanja" is "Dokumenti" now: it is what they are, not what you do. */
export default async function DownloadsRedirect({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  permanentRedirect(localePath('/nalog/dokumenti', locale));
}
