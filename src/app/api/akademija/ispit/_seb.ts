import { headers } from 'next/headers';
import { configKeyOf, sebSettings, verifySeb, type SebVerdict } from '@/lib/academy/proctor/seb';
import { siteOrigin } from '@/lib/site';

/**
 * The Safe Exam Browser check, run on every request of a locked attempt.
 *
 * SEB hashes the full URL together with each key, so the URL the server
 * checks has to be the URL the client asked for. Behind a reverse proxy that
 * is not `request.url`: the forwarded host and protocol are what the client
 * saw, so they are what is used.
 */
export function sebUrl(request: Request, headerList: Headers): string {
  const url = new URL(request.url);
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? url.host;
  const protocol = headerList.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
  return `${protocol}://${host}${url.pathname}${url.search}`;
}

export interface SebTest {
  id: number;
  proctoring?: string | null;
  browserExamKeys?: { key?: string | null }[] | null;
  quitPassword?: string | null;
}

/** The configuration we publish for a test, and therefore its Config Key. */
export function sebConfigFor(test: SebTest, slug: string) {
  const origin = siteOrigin('akademija');
  return sebSettings({
    startUrl: `${origin}/ispit/${slug}`,
    quitUrl: `${origin}/nalog/obuke`,
    quitPassword: test.quitPassword ?? null,
  });
}

/**
 * Is this request coming from the Safe Exam Browser we published?
 *
 * A test that is not level 2 is let through: there is nothing to check. A
 * level 2 test is refused unless the keys check out, and the refusal says
 * which key failed so the page can tell the learner something useful.
 */
export async function checkSeb(options: {
  request: Request;
  test: SebTest;
  slug: string;
}): Promise<SebVerdict> {
  if (String(options.test.proctoring ?? '0') !== '2') return { ok: true };

  const headerList = await headers();
  const settings = sebConfigFor(options.test, options.slug);
  return verifySeb({
    url: sebUrl(options.request, headerList),
    configKeyHash: headerList.get('x-safeexambrowser-configkeyhash'),
    requestHash: headerList.get('x-safeexambrowser-requesthash'),
    configKey: configKeyOf(settings),
    browserExamKeys: (options.test.browserExamKeys ?? []).flatMap((row) =>
      row.key ? [row.key] : [],
    ),
  });
}
