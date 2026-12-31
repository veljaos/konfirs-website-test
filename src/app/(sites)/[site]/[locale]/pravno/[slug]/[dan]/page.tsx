import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Trail } from '@/components/content/trail';
import { LegalDocument } from '@/components/legal/legal-document';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { isLegalKey, legalPath } from '@/lib/legal/documents';
import { versionsOf } from '@/lib/legal/store';
import { forReader } from '@/lib/request-context';

export const dynamic = 'force-dynamic';

type Params = Promise<{ site: string; locale: string; slug: string; dan: string }>;

/** An earlier version of a legal text, or one that has not started yet. */
async function found(params: Params) {
  const { site, locale, slug, dan } = await params;
  if (site !== 'www' || locale !== DEFAULT_LOCALE || !isLegalKey(slug)) return null;
  const versions = await versionsOf(slug);
  const version = versions.find((one) => one.validFrom === dan);
  return version ? { version, versions } : null;
}

export default async function LegalVersionPage({ params }: { params: Params }) {
  const one = await found(params);
  if (!one) notFound();
  return (
    <>
      <Trail
        site="www"
        locale={DEFAULT_LOCALE}
        path={`${legalPath(one.version.document)}/${one.version.validFrom}`}
        title={one.version.title}
      />
      <LegalDocument {...one} locale={DEFAULT_LOCALE} />
    </>
  );
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const one = await found(params);
  // The version in force is the one to be found.
  return one
    ? {
        title: await forReader(one.version.title, DEFAULT_LOCALE),
        robots: { index: false, follow: true },
      }
    : {};
}
