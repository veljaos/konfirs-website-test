import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { localePath } from '@/lib/i18n/paths';
import { requestContext } from '@/lib/request-context';

/**
 * The page for an address that is not here.
 *
 * It lives in the host's own segment rather than at the root so that it is
 * rendered inside the site shell: an address a reader mistyped should still
 * give them the header, the footer and a way on, and the page still has the
 * one `main` landmark every other page has.
 */
export default async function NotFound() {
  const { locale } = await requestContext();
  const t = await getTranslations({ locale, namespace: 'notFound' });
  const common = await getTranslations({ locale, namespace: 'common' });

  return (
    <div className="section">
      <div className="container-site centred">
        <PageHeading>{t('title')}</PageHeading>
        <p className="text-lead text-ink-body mt-4">{t('body')}</p>
        <p className="mt-6 flex flex-wrap gap-4">
          <Link href={localePath('/', locale)} className="underline underline-offset-4">
            {common('homeLink')}
          </Link>
          <Link href={localePath('/pretraga', locale)} className="underline underline-offset-4">
            {t('search')}
          </Link>
        </p>
      </div>
    </div>
  );
}
