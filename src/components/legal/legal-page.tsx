import { getTranslations } from 'next-intl/server';
import { currentViewer } from '@/lib/auth/viewer';
import type { Locale } from '@/lib/i18n/locales';
import { privacyUrl } from '@/lib/i18n/paths';
import { inForce, versionsOf } from '@/lib/legal/store';
import type { LegalKey } from '@/lib/legal/documents';
import { today } from '@/lib/time/day';
import { ComplaintForm } from './complaint-form';
import { LegalDocument } from './legal-document';

/** The confirmed text for an address under /pravno, or nothing yet. */
export async function legalInForce(document: LegalKey) {
  const versions = await versionsOf(document);
  const version = inForce(versions, today());
  return version ? { version, versions } : null;
}

export async function LegalPage({
  document,
  locale,
}: {
  document: NonNullable<Awaited<ReturnType<typeof legalInForce>>>;
  locale: Locale;
}) {
  if (document.version.document !== 'reklamacije') {
    return <LegalDocument {...document} locale={locale} />;
  }
  const t = await getTranslations({ locale, namespace: 'complaint' });
  const viewer = await currentViewer();
  return (
    <LegalDocument {...document} locale={locale}>
      <section className="mt-16 scroll-mt-28" id="obrazac">
        <h2 className="text-2xl">{t('title')}</h2>
        <p className="text-ink-body measure mt-2">{t('lead')}</p>
        <div className="mt-6">
          <ComplaintForm
            defaults={{ name: viewer?.name ?? '', email: viewer?.email ?? '' }}
            privacyHref={privacyUrl('www')}
          />
        </div>
      </section>
    </LegalDocument>
  );
}
