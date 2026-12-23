import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { cn } from '@/lib/cn';
import { asset, inVersion, type AssetEntry, type PictureVersion } from '@/lib/assets/manifest';
import { prepareSvg, wordsInVersion } from '@/lib/assets/svg';
import { requestedVersion } from '@/lib/assets/version';
import { latinToCyrillic } from '@/lib/i18n/transliterate';
import { previewing } from '@/lib/payload/queries';
import { InView } from '@/components/motion/in-view';
import { LoopVideo } from './loop-video';
import { PlaceholderFrame } from './placeholder-frame';
import { CODE_ASSETS } from './code-assets';

/**
 * Draws one picture from the manifest, by its code.
 *
 * A 2x screen is shown at half its pixel size and never larger; its corners,
 * border, shadow and phone frame are in the file, so nothing is added in
 * CSS, and the transparent margin around it is part of the artwork.
 *
 * A drawing is inlined in the markup rather than loaded through an `img`,
 * for two reasons: an SVG inside an `img` cannot use the page's Outfit, and
 * the animations reach ids inside the file.
 *
 * A composition the manifest marks `kind: 'code'` is drawn by the component
 * registered for it in code-assets.tsx, because it is built out of the
 * product's own interface and no file of it would stay true.
 *
 * A picture with words in it has three files, one for each version of the
 * site, and the reader gets the one that matches the page. A version that
 * does not exist falls back to the Latin file, never to a frame.
 *
 * Anything that has not arrived is a frame of the same size, in the preview
 * and in development only. A visitor never sees a frame with a code in it.
 */

const cache = new Map<string, string>();

function readSvg(file: string, version: PictureVersion): string {
  const key = `${version}:${file}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const full = path.join(process.cwd(), 'public', file.replace(/^\//, ''));
  // The root element carries its own width and height; the page decides the
  // size. Everything inside keeps the size it was drawn with.
  const svg = wordsInVersion(prepareSvg(fs.readFileSync(full, 'utf8')), version);
  cache.set(key, svg);
  return svg;
}

/**
 * A picture chosen in the admin, as the page needs it.
 *
 * `media` is an uploaded file with its own alt text; `code` names a file in
 * the design manifest. Both may be set, and the chosen one wins: a page
 * built before the picker existed keeps drawing its code.
 */
export interface Picture {
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
}

/** The uploaded picture of a block's field, where one was chosen. */
export function pictureOf(value: unknown): Picture | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  return typeof row.url === 'string' && row.url ? (row as Picture) : null;
}

export async function Asset({
  code,
  media,
  className,
  priority = false,
  /** Override the alt text, or pass '' for a drawing that says nothing. */
  alt,
  /**
   * Fit the whole picture inside the box it is given, instead of taking the
   * full width. A box of a fixed height holds pictures of every shape, and
   * a tall one would otherwise run out of it and over the text below.
   */
  fit = false,
  /** How wide it is shown, where that is not its full width. */
  sizes,
}: {
  code: string;
  /** A picture chosen from the library, which wins over the code. */
  media?: Picture | null;
  className?: string;
  priority?: boolean;
  alt?: string;
  fit?: boolean;
  sizes?: string;
}) {
  // What an editor chose comes first. The manifest code is what the design
  // package delivered, and it stays as the fallback and as the advanced way
  // to put a drawing on a page.
  const chosen = pictureOf(media);
  if (chosen?.url) {
    const width = Number(chosen.width ?? 0) || 1200;
    const height = Number(chosen.height ?? 0) || 800;
    return (
      <Image
        src={chosen.url}
        alt={alt ?? chosen.alt ?? ''}
        width={width}
        height={height}
        sizes={sizes ?? `(max-width: ${String(width)}px) 100vw, ${String(width)}px`}
        {...(priority ? { priority: true } : { loading: 'lazy' as const })}
        className={cn(fit ? 'h-full w-full object-contain' : 'block h-auto w-full', className)}
        style={fit ? undefined : { maxWidth: width }}
      />
    );
  }

  const version = await requestedVersion();
  const entry = inVersion(asset(code), version);
  const label = alt ?? altIn(entry, version);

  const drawn = entry.kind === 'code' ? CODE_ASSETS[entry.code] : undefined;
  if (drawn) {
    const Composition = drawn;
    return <Composition />;
  }

  if (entry.status !== 'delivered' || !entry.file) {
    if (process.env.NODE_ENV === 'production' && !(await previewing())) return null;
    return (
      <PlaceholderFrame
        code={entry.code}
        width={entry.width || 480}
        height={entry.height || 320}
        note={entry.note}
        className={className}
        fit={fit}
      />
    );
  }

  if (entry.kind === 'drawing') {
    return (
      <Drawing entry={entry} label={label} version={version} className={className} fit={fit} />
    );
  }

  // A picture that carries its own background is served as it was made: one
  // `picture` element, the modern format first and the older one behind it,
  // nothing drawn around it and nothing re-encoded on the way out.
  if (entry.bleed && entry.file) {
    const sizes = `(max-width: ${entry.width}px) 100vw, ${entry.width}px`;
    const srcSet = entry.sourceWidth ? `${entry.file} ${entry.sourceWidth}w` : undefined;
    /*
     * The picture's own background is the page's colour, but the page also
     * carries a gradient over it, so where the glow passed the file the
     * difference drew a box: a faint band down the right edge at 1440.
     *
     * Fading the edges nearly hid it. Blending does hide it: the picture's
     * ground is darker than anything the page puts behind it, so `lighten`
     * lets the glow through wherever the page is brighter and keeps the
     * drawing wherever it is not. There is no edge left to see, because
     * there is no edge: the two grounds are the same pixel.
     */
    return (
      <picture>
        <source type="image/webp" srcSet={srcSet ?? entry.file} sizes={sizes} />
        <img
          src={entry.fallbackFile ?? entry.file}
          srcSet={
            entry.fallbackFile && entry.sourceWidth
              ? `${entry.fallbackFile} ${entry.sourceWidth}w`
              : undefined
          }
          sizes={sizes}
          alt={label}
          width={entry.width}
          height={entry.height}
          {...(priority ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
          className={cn('block h-auto w-full', className)}
          style={{ maxWidth: entry.width, mixBlendMode: 'lighten' }}
        />
      </picture>
    );
  }

  const picture = (
    <Image
      src={entry.file}
      alt={label}
      width={entry.width}
      height={entry.height}
      priority={priority}
      sizes={sizes ?? `(max-width: ${entry.width}px) 100vw, ${entry.width}px`}
      className={cn(
        fit ? 'h-auto max-h-full w-auto' : 'h-auto w-full',
        entry.shortOnPhone && 'max-md:mx-auto max-md:h-80 max-md:w-auto',
        className,
      )}
      style={{ maxWidth: fit ? `min(${entry.width}px, 100%)` : entry.width }}
    />
  );
  if (entry.onLight) {
    return (
      <div className="w-full rounded-xl bg-[#f3f5f8] p-2 sm:p-4" style={{ maxWidth: entry.width }}>
        {picture}
      </div>
    );
  }
  if (!entry.film || fit) return picture;
  const t = await getTranslations('clip');
  return (
    <LoopVideo {...entry.film} labels={{ pause: t('pause'), play: t('play') }}>
      {picture}
    </LoopVideo>
  );
}

/** The alt text of an entry in one version of the site. */
export function altIn(entry: AssetEntry, version: PictureVersion): string {
  if (version === 'en') return entry.altEn ?? entry.alt;
  return version === 'cir' ? latinToCyrillic(entry.alt) : entry.alt;
}

function Drawing({
  entry,
  label,
  version,
  className,
  fit = false,
}: {
  entry: AssetEntry;
  label: string;
  version: PictureVersion;
  className?: string;
  fit?: boolean;
}) {
  const svg = readSvg(entry.file!, version);
  return (
    <InView
      as="figure"
      className={cn('art m-0 w-full', className)}
      style={
        {
          maxWidth: fit ? `min(${entry.width}px, 100%)` : entry.width,
          ...(fit ? { maxHeight: '100%' } : {}),
          aspectRatio: `${entry.width} / ${entry.height}`,
          ...(entry.drawLength ? { '--draw-length': entry.drawLength } : {}),
        } as React.CSSProperties
      }
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
