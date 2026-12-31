import { isOpen } from '@/lib/legal/gates';
import { currentText } from '@/lib/legal/store';
import { plainText } from '@/lib/legal/text';
import { LONGEST_RETENTION_DAYS } from './proctor/access';
import { isUnread } from '@/lib/blocks/placeholders';
import { cache } from 'react';
import { payloadClient } from '@/lib/payload/client';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';

/**
 * Akademija's settings, read once per render.
 *
 * Every text here is Veljko's and may be empty. A caller that shows one to a
 * visitor gets null rather than a `[PLACEHOLDER]` string, because a
 * placeholder on a public page is a sentence nobody wrote; the admin preview
 * is the one place the marker itself is useful.
 */
export interface AcademySettings {
  proctoringConsent: string | null;
  proctoringPrivacy: string | null;
  retentionDays: number | null;
  /** What somebody does who cannot use a camera or share a screen. */
  proctoringArrangement: string | null;
  signatureName: string;
  signatureTitle: string;
  numberPrefix: string;
  potvrdaNumbered: boolean;
  signatureBox: boolean;
  /** How long signing a certificate takes, when Veljko has written it down. */
  signingNote: string | null;
  /** Working days from a passed exam to a signed certificate. */
  signingDays: number;
  linkedinOrganisationId: string | null;
  /** Where the Akademija's e-mail comes from. */
  senderEmail: string;
  /** Where a training is held, and so what a document prints. */
  place: string;
  fiscalLine: string;
  /** Who taught it, as the Potvrda's table prints it. */
  lecturer: string;
}

function visible(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || isUnread(text)) return null;
  return text;
}

export const academySettings = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<AcademySettings> => {
    const payload = await payloadClient();
    const global = (await payload
      .findGlobal({ slug: 'academy', locale, depth: 0, overrideAccess: true })
      .catch(() => null)) as Record<string, unknown> | null;

    // Without the notice, the consent and the assessment behind them there is
    // no camera, whatever is written here: every reader of these settings
    // already refuses to start when the consent is missing. The words are the
    // confirmed notice itself, unless somebody wrote a shorter one here.
    const notice = (await isOpen(payload, 'watchedExam'))
      ? await currentText(payload, 'nadzirani-ispit')
      : null;
    return {
      proctoringConsent: notice && (visible(global?.proctoringConsent) ?? plainText(notice)),
      proctoringPrivacy: visible(global?.proctoringPrivacy),
      retentionDays:
        typeof global?.retentionDays === 'number' && global.retentionDays > 0
          ? Math.min(global.retentionDays, LONGEST_RETENTION_DAYS)
          : null,
      proctoringArrangement: visible(global?.proctoringArrangement),
      signatureName: visible(global?.signatureName) ?? 'Veljko Stanojević',
      signatureTitle: visible(global?.signatureTitle) ?? 'ovlašćeni računovođa',
      numberPrefix: visible(global?.numberPrefix) ?? 'KA',
      potvrdaNumbered: global?.potvrdaNumbered !== false,
      signatureBox: global?.signatureBox === true,
      signingNote: visible(global?.signingNote),
      signingDays:
        typeof global?.signingDays === 'number' && global.signingDays > 0 ? global.signingDays : 3,
      linkedinOrganisationId: visible(global?.linkedinOrganisationId),
      senderEmail: visible(global?.senderEmail) ?? 'office@konfirs.com',
      place: visible(global?.place) ?? 'Beograd',
      fiscalLine: visible(global?.fiscalLine) ?? 'Fiskalni račun šaljemo na ovu imejl adresu.',
      lecturer: visible(global?.lecturer) ?? 'Veljko Stanojević, ovlašćeni računovođa',
    };
  },
);

/** Whether a watched test may be published at all. */
export function proctoringReady(settings: AcademySettings): boolean {
  return settings.proctoringConsent !== null && settings.retentionDays !== null;
}
