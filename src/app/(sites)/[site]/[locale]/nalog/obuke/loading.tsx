import { getTranslations } from 'next-intl/server';
import { RowListSkeleton } from '@/components/ui/skeleton';

/** The rows of "Moje obuke", while they load. */
export default async function Loading() {
  const t = await getTranslations('academy');
  return (
    <div className="section">
      <div className="container-site">
        <RowListSkeleton label={t('loadingTrainings')} count={3} />
      </div>
    </div>
  );
}
