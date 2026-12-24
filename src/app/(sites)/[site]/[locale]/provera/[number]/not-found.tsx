import { getTranslations } from 'next-intl/server';
import { VerifyUpload } from '@/components/academy/verify-upload';
import { PageHeading } from '@/components/content/page-heading';
import { Alert } from '@/components/ui/alert';

/** A number that is not one of ours, with the other way of checking under it. */
export default async function UnknownNumber() {
  const t = await getTranslations('academy');
  return (
    <div className="section">
      <div className="container-site measure">
        <PageHeading>{t('verifyTitle')}</PageHeading>
        <Alert tone="warning" className="mt-6" role="status">
          <p>{t('verifyUnknown')}</p>
        </Alert>
        <section className="mt-12">
          <h2 className="text-xl">{t('verifyUpload')}</h2>
          <p className="text-ink-body mt-2">{t('verifyUploadHint')}</p>
          <div className="mt-4">
            <VerifyUpload />
          </div>
        </section>
      </div>
    </div>
  );
}
