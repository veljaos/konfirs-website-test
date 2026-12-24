import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/lib/i18n/locales';
import { applyScript } from '@/lib/i18n/script';
import { addressesOn } from '@/lib/i18n/addresses';
import { requestContext } from '@/lib/request-context';
import { isCodeRendered } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';
import { pageUrl } from './metadata';

export interface Step {
  label: string;
  path: string;
  url: string;
}

/** The section pages that code draws, and where their name is kept. */
const CODE_NAMES: Record<string, string> = {
  '/blog': 'blogIndex.title',
  '/recnik': 'glossary.title',
  '/kursevi': 'common.trainings',
  '/knjigovodstvo-za': 'industries.title',
  '/sifarnici': 'codeLists.title',
  '/provera': 'academy.verifyTitle',
  '/kalendar-rokova': 'deadlines.title',
  '/srednji-kurs': 'rates.title',
  '/kako-citati-bilans': 'statements.title',
  '/pausal-ili-doo': 'chooser.title',
  '/bilten': 'newsletter.title',
};

/** The name of a page as its own title says it, or null where there is no such page. */
export async function nameOf(site: SiteKey, locale: Locale, path: string): Promise<string | null> {
  const key = CODE_NAMES[path];
  if (key && isCodeRendered(site, path)) return (await getTranslations({ locale }))(key as never);
  const own = (await addressesOn(site)).find((one) => one.paths[locale] === path);
  return own?.names[locale] ?? null;
}

/**
 * The steps from the home page down to this one. An address with nothing at
 * the end of it, `/pravno` or `/blog/serija`, is not a step.
 */
export async function trailTo(
  site: SiteKey,
  locale: Locale,
  path: string,
  title: string,
  between: { label: string; path: string }[] = [],
): Promise<Step[]> {
  const { script } = await requestContext();
  const t = await getTranslations({ locale, namespace: 'common' });
  const parts = path.split('/').filter(Boolean);
  const above: { label: string; path: string }[] = [];
  for (let depth = 1; depth < parts.length; depth += 1) {
    const at = `/${parts.slice(0, depth).join('/')}`;
    const label = await nameOf(site, locale, at);
    if (label) above.push({ label, path: at });
  }
  return [{ label: t('homeLink'), path: '/' }, ...above, ...between, { label: title, path }].map(
    (step) => ({
      label: applyScript(step.label, locale, script),
      path: step.path,
      url: pageUrl(step.path, site, locale, script),
    }),
  );
}
