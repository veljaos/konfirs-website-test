import { notFound } from 'next/navigation';
import { RenderBlocks } from '@/components/blocks/render-blocks';
import { Alert } from '@/components/ui/alert';
import { sampleGroups } from '@/lib/blocks/samples';
import { isLocale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { isSiteKey, SITES, THEME_KEYS, type ThemeKey } from '@/lib/site';

/**
 * The block gallery: every section type, in every shape, in each of the four
 * themes. Development only — in production the route does not exist.
 *
 * The folder is named `%5Fblocks` because Next treats a folder beginning with
 * an underscore as private and would not route it at all; `%5F` is the escape
 * that gives the address its literal underscore, so the page is at
 * `/_blocks` as the brief asks.
 *
 * Why it exists: the block definitions in `payload/blocks` and the map in
 * `components/blocks/render-blocks.tsx` are two halves of one list, and this
 * is where a half-finished pair shows up. A section whose copy comes from its
 * component rather than from its document shows up here too, because the
 * sample text is deliberately about the section itself.
 */
export const dynamic = 'force-dynamic';

export default async function BlockGallery({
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
  const theme: ThemeKey = (THEME_KEYS as readonly string[]).includes(query.tema ?? '')
    ? (query.tema as ThemeKey)
    : SITES[site].theme;

  const payload = await payloadClient();
  const groups = await sampleGroups(payload);

  return (
    <div data-theme={theme} className="bg-bg text-ink-body min-h-dvh">
      <div className="container-site py-10">
        <h1 className="text-h2 text-ink">Galerija sekcija</h1>
        <p className="measure text-ink-body mt-2">
          Svaka sekcija, u svakom obliku, u temi koju izaberete. Strana postoji samo u razvoju. Ako
          neki tekst na ovoj strani ne možete da promenite u Payloadu, sekcija ima tekst u
          komponenti i to je greška.
        </p>

        <nav aria-label="Tema" className="mt-6 flex flex-wrap gap-2">
          {THEME_KEYS.map((key) => (
            <a
              key={key}
              href={`?tema=${key}`}
              aria-current={theme === key ? 'true' : undefined}
              className="rounded-pill border-border-control text-ink border px-4 py-2 text-sm aria-[current]:border-accent aria-[current]:border-2 aria-[current]:bg-accent-soft"
            >
              {key}
            </a>
          ))}
        </nav>

        <nav aria-label="Sekcije" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {groups.map((group) => (
            <a key={group.blockType} href={`#${group.blockType}`} className="underline">
              {group.label}
            </a>
          ))}
        </nav>
      </div>

      {groups.map((group) => (
        <div key={group.blockType} id={group.blockType} className="border-border border-t">
          <div className="container-site py-6">
            <h2 className="text-h3 text-ink">
              {group.label}{' '}
              <code className="text-ink-muted text-sm font-normal">{group.blockType}</code>
            </h2>
            {group.missing ? (
              <div className="mt-3">
                <Alert tone="info" title="Napomena">
                  {group.missing}
                </Alert>
              </div>
            ) : null}
          </div>

          {group.variants.map(({ variant, block }) => (
            <div key={variant} className="border-border border-t border-dashed">
              <div className="container-site pt-4">
                <p className="text-ink-muted text-sm">
                  oblik <code>{variant}</code>
                </p>
              </div>
              <RenderBlocks blocks={[block as never]} context={{ site, locale }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
