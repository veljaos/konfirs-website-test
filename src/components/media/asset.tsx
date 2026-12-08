import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { asset, type AssetEntry } from '@/lib/assets/manifest';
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
  const raw = fs.readFileSync(full, 'utf8');
  // The file carries its own width and height; the page decides the size.
  const svg = raw
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace('<svg', '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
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
