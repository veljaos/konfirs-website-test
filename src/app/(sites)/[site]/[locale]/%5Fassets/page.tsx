import { notFound } from 'next/navigation';
import { Asset } from '@/components/media/asset';
import { ASSET_CODES, asset } from '@/lib/assets/manifest';
import { isLocale } from '@/lib/i18n/locales';
import { isSiteKey, SITES, THEME_KEYS, type ThemeKey } from '@/lib/site';

/**
 * Every picture in the manifest, in one place, in whichever theme you ask
 * for. Development only. It is how a frame standing in for a missing file
 * gets checked against the size of the file that will replace it, and how a
 * drawing's animation is watched without hunting for the page it sits on.
 *
 * The folder is `%5Fassets` for the same reason `%5Fblocks` is: Next treats
 * a folder starting with an underscore as private and will not route it.
 */
export const dynamic = 'force-dynamic';

export default async function AssetGallery({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<{ tema?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();

  const query = await searchParams;
  const asked = query.tema;
  const theme: ThemeKey = (THEME_KEYS as readonly string[]).includes(asked ?? '')
    ? (asked as ThemeKey)
    : SITES[site].theme;

  return (
    <div data-theme={theme} className="bg-bg text-ink-body min-h-dvh">
      <div className="container-site py-10">
        <h1 className="text-h2">Slike i crteži</h1>
        <p className="measure text-ink-body mt-2">
          Svaka stavka iz manifesta, u temi koju izaberete. Isprekidan okvir znači da fajl još nije
          stigao; okvir je tačno one veličine koje će biti slika, pa se ništa ne pomera kad stigne.
        </p>

        <nav aria-label="Tema" className="mt-6 flex flex-wrap gap-2">
          {THEME_KEYS.map((key) => (
            <a
              key={key}
              href={`?tema=${key}`}
              className={
                key === theme
                  ? 'rounded-pill border-accent bg-accent-soft text-ink border-2 px-4 py-2 text-sm font-medium'
                  : 'rounded-pill border-border-control text-ink border px-4 py-2 text-sm'
              }
            >
              {key}
            </a>
          ))}
        </nav>

        <ul className="mt-10 grid list-none grid-cols-1 gap-10 p-0 lg:grid-cols-2">
          {ASSET_CODES.map((code) => {
            const entry = asset(code);
            return (
              <li key={code} className="border-border bg-surface rounded-lg border p-6">
                <p className="text-caption text-ink-muted flex flex-wrap gap-2">
                  <strong className="text-ink font-semibold">{entry.code}</strong>
                  <span>{entry.status}</span>
                  <span>{entry.kind}</span>
                  <span>
                    {entry.width} × {entry.height}
                  </span>
                </p>
                <div className="mt-4">
                  {entry.kind === 'code' ? (
                    <p className="text-small text-ink-muted">
                      Pravi se u kodu, nije fajl. Vidi se na svojoj strani.
                    </p>
                  ) : (
                    <Asset code={code} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
