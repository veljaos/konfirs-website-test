import { getTranslations } from 'next-intl/server';
import { RowListSkeleton } from '@/components/ui/skeleton';
import { Section } from '@/components/sections/section';

/**
 * What stands here while the data loads.
 *
 * The shape of the real thing, not a spinner, and only after about 300 ms,
 * so a fast load never flashes it. See src/components/ui/skeleton.tsx.
 */
export default async function Loading() {
  const t = await getTranslations('search');
  return (
    <Section spacing="tight">
      <RowListSkeleton label={t('loading')} />
    </Section>
  );
}
