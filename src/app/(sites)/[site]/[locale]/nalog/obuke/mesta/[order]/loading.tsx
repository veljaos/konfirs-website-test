import { getTranslations } from 'next-intl/server';
import { RowListSkeleton } from '@/components/ui/skeleton';

/** The seats of one order, while they load. */
export default async function Loading() {
  const t = await getTranslations('academy');
  return (
    <div className="section">
      <div className="container-site">
        <RowListSkeleton label={t('loadingSeats')} count={4} />
      </div>
    </div>
  );
}
