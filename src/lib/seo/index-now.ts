import type { Payload } from 'payload';
import { indexable } from './indexable';
import { isSiteKey, siteOrigin } from '@/lib/site';

/**
 * IndexNow: the way Bing, Yandex, Seznam and others are told that a page is
 * new, changed or gone. Google does not take part, and its own Indexing API
 * is for job adverts and live video, so nothing here goes to Google.
 *
 * Both switches have to be on: the setting in the admin, and the site itself
 * being open to search engines. A list of addresses that all say noindex is
 * a good way to be ignored later.
 */
export const INDEX_NOW = 'https://api.indexnow.org/indexnow';

export async function indexNowKey(payload: Payload): Promise<string | null> {
  if (!indexable()) return null;
  const settings = await payload.findGlobal({
    slug: 'searchEngines',
    depth: 0,
    overrideAccess: true,
  });
  return settings.indexNow && settings.indexNowKey ? settings.indexNowKey : null;
}

export async function sendIndexNow(
  site: string,
  key: string,
  paths: string[],
  send: typeof fetch = fetch,
): Promise<number> {
  if (!isSiteKey(site) || !paths.length) return 0;
  const origin = siteOrigin(site);
  const answer = await send(INDEX_NOW, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(origin).host,
      key,
      keyLocation: `${origin}/${key}.txt`,
      urlList: paths.map((path) => `${origin}${path}`),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  return answer.status;
}
