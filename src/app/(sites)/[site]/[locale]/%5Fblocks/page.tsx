import { notFound } from 'next/navigation';
import { RenderBlocks } from '@/components/blocks/render-blocks';
import { Alert } from '@/components/ui/alert';
import { sampleGroups } from '@/lib/blocks/samples';
import { isLocale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { isSiteKey, SITE_KEYS, SITES, type SiteKey } from '@/lib/site';

/**
 * The block gallery: every section type, in every variant, in every host's
 * theme. Development only — in production the route does not exist.
 *
 * The folder is named `%5Fblocks` because Next treats a folder beginning with
 * an underscore as private and would not route it at all; `%5F` is the escape
 * that gives the address its literal underscore, so the page is at
 * `/_blocks` as the brief asks.
 *
 * Why it exists: it is the only place where a section that hard-codes its own
 * copy, or a variant that was never styled, is visible without clicking
 * through the whole site. The accent chooser at the top is also how the
 * Konfirs accent gets picked.
 */
export const dynamic = 'force-dynamic';

const ACCENTS = [
  { value: 'green', label: 'Zelena' },
  { value: 'oxblood', label: 'Bordo' },
  { value: 'ink', label: 'Tamno plava' },
] as const;

export default async function BlockGallery({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<{ tema?: string; akcenat?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();

  const query = await searchParams;
  const theme: SiteKey = isSiteKey(query.tema) ? query.tema : site;
  const accent = ACCENTS.find((entry) => entry.value === query.akcenat)?.value;

  const payload = await payloadClient();
  const groups = await sampleGroups(payload);

  return (
    <div data-site={theme} data-accent={accent} className="bg-bg text-ink">
      <div className="container-site py-8">
        <h1 className="text-3xl font-semibold">Galerija sekcija</h1>
        <p className="measure mt-2 text-ink-body">
          Svaka sekcija, u svakoj varijanti, u temi izabranog hosta. Strana postoji samo u razvoju.
          Ako neki tekst na ovoj strani ne možete da promenite u Payloadu, sekcija ima tekst u
          komponenti i to je greška.
        </p>

        <nav aria-label="Tema hosta" className="mt-6 flex flex-wrap gap-2">
          {SITE_KEYS.map((key) => (
            <a
              key={key}
              href={`?tema=${key}${accent ? `&akcenat=${accent}` : ''}`}
              aria-current={theme === key ? 'true' : undefined}
              className="tap rounded-md border border-border px-3 py-2 text-sm aria-[current]:border-accent aria-[current]:text-accent"
            >
              {SITES[key].name}
            </a>
          ))}
        </nav>

        <nav aria-label="Akcenat" className="mt-3 flex flex-wrap gap-2">
          <a
            href={`?tema=${theme}`}
            aria-current={accent ? undefined : 'true'}
            className="tap rounded-md border border-border px-3 py-2 text-sm aria-[current]:border-accent aria-[current]:text-accent"
          >
            Tema hosta
          </a>
          {ACCENTS.map((entry) => (
            <a
              key={entry.value}
              href={`?tema=${theme}&akcenat=${entry.value}`}
              aria-current={accent === entry.value ? 'true' : undefined}
              className="tap rounded-md border border-border px-3 py-2 text-sm aria-[current]:border-accent aria-[current]:text-accent"
            >
              {entry.label}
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
        <div key={group.blockType} id={group.blockType} className="border-t border-border">
          <div className="container-site py-6">
            <h2 className="text-xl font-semibold">
              {group.label}{' '}
              <code className="text-ink-body text-sm font-normal">{group.blockType}</code>
            </h2>
            {group.missing ? (
              <div className="mt-3">
                <Alert tone="info" title="Nema uzorka">
                  {group.missing}
                </Alert>
              </div>
            ) : null}
          </div>

          {group.variants.map(({ variant, block }) => (
            <div key={variant} className="border-t border-dashed border-border">
              <div className="container-site pt-4">
                <p className="text-ink-body text-sm">
                  varijanta <code>{variant}</code>
                </p>
              </div>
              <RenderBlocks blocks={[block as never]} context={{ site: theme, locale }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
