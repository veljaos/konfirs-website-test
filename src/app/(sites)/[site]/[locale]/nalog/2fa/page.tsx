import { permanentRedirect } from 'next/navigation';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../_lib';

/**
 * The authenticator used to have a page of its own. It is a card on
 * Bezbednost now, with the passkeys, the recovery codes and the sessions
 * beside it, because "how do I get into my account" is one question.
 *
 * The address stays and sends a reader there, with the recovery notice
 * carried over.
 */
export default async function TwoFactorRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const query = await searchParams;
  const suffix = query.oporavak === '1' ? '?oporavak=1' : '';
  permanentRedirect(`${localePath('/nalog/bezbednost', locale)}${suffix}`);
}
