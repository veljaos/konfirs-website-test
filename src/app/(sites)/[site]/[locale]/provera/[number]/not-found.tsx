import { getTranslations } from 'next-intl/server';
import { VerifyUpload } from '@/components/academy/verify-upload';
import { PageHeading } from '@/components/content/page-heading';
import { FORM_CARD } from '@/components/sections/section';
import { cn } from '@/lib/cn';
import { Alert } from '@/components/ui/alert';

/** A number that is not one of ours, with the other way of checking under it. */
export default async function UnknownNumber() {
  const t = await getTranslations('academy');
  return (
    <div className="section">
      <div className="container-site">
        <div className="centred">
          <PageHeading>{t('verifyTitle')}</PageHeading>
        </div>
        <div className={cn(FORM_CARD, 'mt-10')}>
          <Alert tone="warning" role="status">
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
    </div>
  );
}
