import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/auth/actions';

/**
 * Signing out is a change, so it is a form and a button, not a link: a
 * link would let any page on the internet sign a reader out by loading an
 * image, and a prefetcher would do it by accident.
 */
export async function SignOutButton() {
  const t = await getTranslations('auth');
  return (
    <form action={signOut}>
      <Button type="submit" variant="secondary" size="sm">
        {t('signOut')}
      </Button>
    </form>
  );
}
