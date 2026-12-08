/**
 * Liro Business Apps is a separate application with its own login. The sites
 * only link to it, and only when its address is configured: a button that
 * leads nowhere is worse than no button.
 */
export function liroAppUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_LIRO_APP_URL?.trim();
  return value ? value : null;
}
