import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { FORM_CARD } from '@/components/sections/section';
import { cn } from '@/lib/cn';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { VerifyUpload } from '@/components/academy/verify-upload';
import { verifyNumber } from '@/lib/academy/documents/verify';
import { formatDate, formatDateTime, formatDay } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const { number } = await params;
  const t = await getTranslations('academy');
  return {
    title: `${t('verifyTitle')}: ${number}`,
    // A document number is somebody's record. It is checkable by anybody who
    // has it and findable by nobody who does not.
    robots: { index: false, follow: false },
  };
}

/**
 * Checking one document, by its number.
 *
 * This is the page the QR on every Potvrda and Sertifikat points at. It
 * answers without an account and without a sign-in, because the person
 * checking is usually an employer who has neither.
 */
export default async function VerifyPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; number: string }>;
}) {
  const { site, locale, number } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'provera');

  const t = await getTranslations('academy');
  const found = await verifyNumber(number);
  // A number that is not ours is not a page. The words are the same, on
  // not-found.tsx beside this file, and the answer is a true 404.
  if (!found) notFound();

  return (
    <div className="section">
      <div className="container-site">
        <div className="centred">
          <PageHeading>{t('verifyTitle')}</PageHeading>
        </div>

        <div className={cn(FORM_CARD, 'mt-10')}>
          <Alert tone={found.status === 'valid' ? 'success' : 'warning'} role="status">
            <p>
              {found.status === 'valid'
                ? t('verifyValid')
                : found.status === 'revoked'
                  ? t('verifyRevoked', {
                      date: found.revokedOn
                        ? formatDate(`${found.revokedOn}T00:00:00.000Z`, locale)
                        : '',
                    })
                  : t('verifyUnknown')}
            </p>
          </Alert>

          <dl className="mt-8 flex flex-col gap-4">
            <Pair label={t('verifyNumber')} value={found.number} />
            <Pair label={t('verifyHolder')} value={found.holderName} />
            <Pair label={t('verifyTraining')} value={found.trainingTitle} />
            <Pair
              label={t('verifyKind')}
              value={found.kind === 'potvrda' ? t('documentPotvrda') : t('documentSertifikat')}
            />
            <Pair
              label={t('verifyIssued')}
              value={found.issuedOn ? formatDate(`${found.issuedOn}T00:00:00.000Z`, locale) : ''}
            />
            {found.edition ? (
              <Pair label={t('verifyEdition')} value={formatDay(found.edition, locale)} />
            ) : null}
            <Pair label={t('verifyFingerprint')} value={found.files[0]?.fingerprint ?? ''} />
          </dl>

          {found.lawAsOf ? (
            <p className="mt-6">{t('lawAsOf', { date: formatDay(found.lawAsOf, locale) })}</p>
          ) : null}

          {found.objectives.length ? (
            <section className="mt-10">
              <h2 className="text-xl">{t('outcomes')}</h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 ps-5">
                {found.objectives.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {/*
              Who stood behind it. By name, never by personal number: a
              Serbian qualified certificate carries the signer's JMBG, and it
              is masked twice before it could reach this page.
            */}
          {found.signature ? (
            <section className="mt-10">
              <h2 className="text-xl">{t('verifySignature')}</h2>
              <dl className="mt-3 flex flex-col gap-4">
                {found.signature.signerName ? (
                  <Pair label={t('verifySigner')} value={found.signature.signerName} />
                ) : null}
                {found.signature.signedAt ? (
                  <Pair
                    label={t('verifySignedAt')}
                    value={formatDateTime(found.signature.signedAt, locale)}
                  />
                ) : null}
                {found.signature.issuer ? (
                  <Pair label={t('verifyIssuer')} value={found.signature.issuer} />
                ) : null}
                <Pair
                  label={t('verifyTimestamp')}
                  value={
                    found.signature.timestampTrusted
                      ? t('verifyTimestampTrusted')
                      : found.signature.timestamped
                        ? t('verifyTimestampUntrusted')
                        : t('verifyTimestampNone')
                  }
                />
              </dl>
            </section>
          ) : null}

          {/*
              One document, one number, a file per language. Which language a
              person wants is their business: an employer abroad wants the
              English one, and the number on all three is the same.
            */}
          {found.files.some((file) => file.fileId !== null) ? (
            <section className="mt-10">
              <h2 className="text-xl">{t('verifyDownloads')}</h2>
              <ul className="mt-3 flex flex-wrap gap-3">
                {found.files
                  .filter((file) => file.fileId !== null)
                  .map((file) => (
                    <li key={file.lang}>
                      <a
                        className="text-accent-text underline underline-offset-4"
                        href={`/api/akademija/dokument/${found.number}/${file.lang}`}
                      >
                        {LANGUAGE_LABELS[file.lang]}
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}

          {found.kind === 'sertifikat' && found.badge ? (
            <section className="mt-10">
              <h2 className="text-xl">{t('verifyBadge')}</h2>
              <p className="text-ink-body mt-2">{t('verifyBadgeHint')}</p>
              <ul className="mt-3 flex flex-wrap gap-4">
                <li>
                  <a
                    className="text-accent-text underline underline-offset-4"
                    href={`/api/akademija/bedz/${found.number}`}
                  >
                    {t('verifyBadgeDownload')}
                  </a>
                </li>
                {found.linkedinUrl ? (
                  <li>
                    <a
                      className="text-accent-text underline underline-offset-4"
                      href={found.linkedinUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t('verifyLinkedin')}
                    </a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}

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

const LANGUAGE_LABELS: Record<string, string> = {
  'sr-Latn': 'Srpski (latinica)',
  'sr-Cyrl': 'Српски (ћирилица)',
  en: 'English',
};

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-small text-ink-muted">{label}</dt>
      <dd className="text-ink mt-1">{value || '-'}</dd>
    </div>
  );
}
