import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/auth/actions';
import { cn } from '@/lib/cn';

/**
 * Signing out is a change, so it is a form and a button, not a link: a
 * link would let any page on the internet sign a reader out by loading an
 * image, and a prefetcher would do it by accident.
 */
export async function SignOutButton({
  className,
  full = false,
}: {
  className?: string;
  /** Full width, for a sheet on a phone where a thumb needs the room. */
  full?: boolean;
}) {
  const t = await getTranslations('auth');
  return (
    <form action={signOut} className={cn(full && 'w-full', className)}>
      <Button
        type="submit"
        variant="secondary"
        size={full ? 'md' : 'sm'}
        className={full ? 'w-full justify-center' : undefined}
      >
        {t('signOut')}
      </Button>
    </form>
  );
}
