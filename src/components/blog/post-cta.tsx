import { CtaPanel } from '@/components/sections/cta-panel';
import { DEMO_PATH, demoIsReady, enquiryPath } from '@/lib/liro';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { siteOrigin } from '@/lib/site';

/**
 * What a text asks of the reader at the end. The `cta` field on the post
 * chooses one of these; the wording lives in the message catalogue so that it
 * reads the same wherever the same ask appears, and so Cyrillic works.
 *
 * Every one of them ends in writing: a form or an address. None of them asks
 * anyone to telephone or to book a call, here or anywhere else.
 */
export type PostCtaKind =
  | 'intake'
  | 'books-review'
  | 'one-question'
  | 'preduzetnik'
  | 'liro'
  | 'trial-report'
  | 'newsletter'
  | 'none';

const DESTINATIONS: Record<
  Exclude<PostCtaKind, 'none'>,
  { path: string; site: 'www' | 'liro' | 'intelligence' | 'insights' }
> = {
  intake: { path: '/upitnik', site: 'www' },
  'books-review': { path: '/prelazak', site: 'www' },
  'one-question': { path: '/jedno-pitanje', site: 'intelligence' },
  preduzetnik: { path: '/za-preduzetnike', site: 'www' },
  liro: { path: DEMO_PATH, site: 'liro' },
  'trial-report': { path: '/probni-izvestaj', site: 'insights' },
  newsletter: { path: '/#bilten', site: 'www' },
};

const KEYS: Record<Exclude<PostCtaKind, 'none'>, string> = {
  intake: 'intake',
  'books-review': 'booksReview',
  'one-question': 'oneQuestion',
  preduzetnik: 'preduzetnik',
  liro: 'liroDemo',
  'trial-report': 'trialReport',
  newsletter: 'newsletter',
};

export function isPostCtaKind(value: unknown): value is PostCtaKind {
  return (
    typeof value === 'string' &&
    [
      'intake',
      'books-review',
      'one-question',
      'preduzetnik',
      'liro',
      'trial-report',
      'newsletter',
      'none',
    ].includes(value)
  );
}

export function PostCta({
  kind,
  site,
  locale,
  t,
}: {
  kind: PostCtaKind;
  /** The host the reader is on, so a same-host link stays relative. */
  site: string;
  locale: Locale;
  /** `useTranslations('postCta')`, passed in so this stays a plain component. */
  t: (key: string) => string;
}) {
  if (kind === 'none') return null;

  const destination = DESTINATIONS[kind];
  const key = KEYS[kind];
  /*
   * The Liro ask is written as the demo, like every other demo link on the
   * platform. While there is no demo it is the written enquiry instead, and
   * the button says so: a reader who clicks "Otvorite Liro Business Apps"
   * and lands on a form has been told something untrue.
   */
  const demo = kind === 'liro' && !demoIsReady();
  const path = demo ? enquiryPath(locale) : localePath(destination.path, locale);
  const href = destination.site === site ? path : `${siteOrigin(destination.site)}${path}`;

  return (
    <CtaPanel
      heading={t(`${key}Heading`)}
      lead={t(`${key}Text`)}
      cta={{ label: t(demo ? 'liroEnquiryLabel' : `${key}Label`), href }}
    />
  );
}
