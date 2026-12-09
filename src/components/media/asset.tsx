import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { asset, type AssetEntry } from '@/lib/assets/manifest';
import { prepareSvg } from '@/lib/assets/svg';
import { InView } from '@/components/motion/in-view';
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
 * Anything that has not arrived becomes a frame of the same size.
 */

const cache = new Map<string, string>();

function readSvg(file: string): string {
  const cached = cache.get(file);
  if (cached) return cached;
  const full = path.join(process.cwd(), 'public', file.replace(/^\//, ''));
  // The root element carries its own width and height; the page decides the
  // size. Everything inside keeps the size it was drawn with.
  const svg = prepareSvg(fs.readFileSync(full, 'utf8'));
  cache.set(file, svg);
  return svg;
}

export function Asset({
  code,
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
}: {
  code: string;
  className?: string;
  priority?: boolean;
  alt?: string;
  fit?: boolean;
}) {
  const entry = asset(code);
  const label = alt ?? entry.alt;

  const drawn = entry.kind === 'code' ? CODE_ASSETS[entry.code] : undefined;
  if (drawn) {
    const Composition = drawn;
    return <Composition />;
  }

  if (entry.status !== 'delivered' || !entry.file) {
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
    return <Drawing entry={entry} label={label} className={className} fit={fit} />;
  }

  // A picture that carries its own background is served as it was made: one
  // `picture` element, the modern format first and the older one behind it,
  // nothing drawn around it and nothing re-encoded on the way out.
  if (entry.bleed && entry.file) {
    const sizes = `(max-width: ${entry.width}px) 100vw, ${entry.width}px`;
    const srcSet = entry.sourceWidth ? `${entry.file} ${entry.sourceWidth}w` : undefined;
    /*
     * The picture's own background is the page's colour, but the page also
     * carries a gradient over it, so where the glow passes the file the
     * difference drew the box: a rectangle with two visible edges at 1440.
     *
     * So the file's four edges are faded out instead. Two linear gradients
     * crossed over each other hold the middle at full strength and let only
     * the outer twelfth go, which is wide enough that no edge is a line and
     * narrow enough that nothing drawn in the picture is touched: the
     * computed point nearest an edge sits at 85 % of the width.
     */
    const fade = [
      'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
      'linear-gradient(to bottom, transparent 0%, #000 8%, #000 92%, transparent 100%)',
    ].join(', ');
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
          style={{
            maxWidth: entry.width,
            maskImage: fade,
            WebkitMaskImage: fade,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </picture>
    );
  }

  return (
    <Image
      src={entry.file}
      alt={label}
      width={entry.width}
      height={entry.height}
      priority={priority}
      sizes={`(max-width: ${entry.width}px) 100vw, ${entry.width}px`}
      className={cn(fit ? 'h-auto max-h-full w-auto' : 'h-auto w-full', className)}
      style={{ maxWidth: fit ? `min(${entry.width}px, 100%)` : entry.width }}
    />
  );
}

function Drawing({
  entry,
  label,
  className,
  fit = false,
}: {
  entry: AssetEntry;
  label: string;
  className?: string;
  fit?: boolean;
}) {
  const svg = readSvg(entry.file!);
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
