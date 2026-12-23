import { expect, test, type APIRequestContext } from '@playwright/test';
import { asset, inVersion, type PictureVersion } from '../src/lib/assets/manifest';
import { direct } from './pages';

/**
 * A picture with words in it has a file for each version of the site.
 *
 * The page is asked for the way a crawler asks, and what is checked is the
 * markup: which files it names. The address of a picture is inside the one
 * `next/image` builds, so it is looked for in its encoded form too.
 */
const PAGES = [
  { site: 'www', path: '/', codes: ['HERO-01', 'EKRAN-W01', 'EKRAN-W02', 'EKRAN-L02', 'FOTO-01'] },
  { site: 'www', path: '/konsalting', codes: ['DOK-W03'], translated: false },
  { site: 'liro', path: '/', codes: ['EKRAN-L03', 'EKRAN-L04', 'EKRAN-L05', 'EKRAN-L06'] },
  { site: 'insights', path: '/', codes: ['EKRAN-I02', 'EKRAN-I03'] },
] as const;

const VERSIONS: { version: PictureVersion; address: (path: string) => string }[] = [
  { version: 'lat', address: (path) => path },
  { version: 'cir', address: (path) => `${path}?pismo=cir` },
  { version: 'en', address: (path) => (path === '/' ? '/en' : `/en${path}`) },
];

async function markup(request: APIRequestContext, site: string, path: string): Promise<string> {
  const asked = direct({ site, path });
  const answer = await request.get(asked.url, { headers: asked.headers });
  expect(answer.status(), `${site}${path}`).toBe(200);
  return (await answer.text()).replaceAll('%2F', '/');
}

for (const page of PAGES) {
  for (const { version, address } of VERSIONS) {
    // The English page of this name says less and draws nothing.
    if (version === 'en' && 'translated' in page) continue;
    test(`${page.site}${page.path} in ${version} asks for its own pictures`, async ({
      request,
    }) => {
      const path = address(page.path);
      const html = await markup(request, page.site, path);
      for (const code of page.codes) {
        const wanted = inVersion(asset(code), version).file!;
        expect(html, `${code} should be ${wanted}`).toContain(wanted);
        for (const other of ['lat', 'cir', 'en'] as const) {
          const file = inVersion(asset(code), other).file!;
          if (file !== wanted) expect(html, `${code} is also ${file}`).not.toContain(file);
        }
      }
    });
  }
}
