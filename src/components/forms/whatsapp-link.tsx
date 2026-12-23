import { Button } from '@/components/ui/button';

/**
 * The second way to write to us, quieter than the first.
 *
 * It opens in a new tab and says nothing about where the visitor came from.
 * While the admin field is empty there is no link and this draws nothing.
 */
export function WhatsAppLink({ href, label }: { href: string | null | undefined; label: string }) {
  if (!href) return null;
  return (
    <Button asChild variant="secondary" size="hero" className="h-auto py-3 whitespace-normal">
      <a href={href} target="_blank" rel="noopener noreferrer nofollow">
        {label}
      </a>
    </Button>
  );
}
