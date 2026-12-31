import { payloadClient } from '@/lib/payload/client';
import type { Locale } from '@/lib/i18n/locales';
import { readViews, type SeveranceViews } from './severance-views';

export async function twoViews(locale: Locale): Promise<SeveranceViews | null> {
  const payload = await payloadClient();
  const row = await payload.findGlobal({
    slug: 'statutoryFigures',
    locale,
    depth: 0,
    overrideAccess: true,
  });
  return readViews(row.severanceViews);
}
