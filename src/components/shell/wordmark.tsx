/* eslint-disable @next/next/no-img-element -- static SVG files; see the note below. */
/*
 * next/image neither optimises SVG nor serves it from a smaller source, so
 * it would add a trip through the image pipeline and nothing else. A plain
 * img with explicit dimensions is the cheaper and simpler thing here.
 */
import { cn } from '@/lib/cn';
import { siteConfig, type SiteKey } from '@/lib/site';

/**
 * The logo, by the Brand Book's rules.
 *
 * Konfirs shows the wordmark, never the wordmark and the symbol together.
 * Liro shows the Liro wordmark followed by "Business Apps" in Space Grotesk
 * 500, because the product is always called Liro Business Apps. Insights,
 * Intelligence and Akademija show the Konfirs wordmark, a one pixel divider
 * and the product name in Outfit 500.
 *
 * The files are served as images rather than inlined: a logo neither carries
 * page text nor animates, so one cached request beats five kilobytes of
 * markup on every page.
 *
 * Which file is used follows the ground the mark stands on, not the host:
 * the footer is a dark band on every host, including the light ones, and a
 * black wordmark on it is an invisible wordmark.
 */

const WORDMARK_RATIO = 483.5 / 80.698; // ~5.99
const LIRO_RATIO = 173.5 / 72.1; // ~2.41

export function Wordmark({
  site,
  className,
  height = 22,
  onDark,
}: {
  site: SiteKey;
  /** Height of the mark in pixels. The width follows from the artwork. */
  height?: number;
  className?: string;
  /** The ground this mark stands on. Left out, the host's theme decides. */
  onDark?: boolean;
}) {
  const config = siteConfig(site);
  const dark = onDark ?? config.theme !== 'konfirs';

  if (site === 'liro') {
    return <LiroLockup height={height} white={dark} className={className} />;
  }

  const konfirs = (
    <img
      src={dark ? '/brand/konfirs-wordmark-white.svg' : '/brand/konfirs-wordmark-black.svg'}
      alt="Konfirs"
      width={Math.round(height * WORDMARK_RATIO)}
      height={height}
      style={{ height, width: 'auto' }}
    />
  );

  if (site === 'www') {
    return <span className={cn('inline-flex items-center', className)}>{konfirs}</span>;
  }

  // Insights, Intelligence, Akademija: wordmark, divider, product name.
  const product = config.name.replace(/^Konfirs\s+/, '');
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      {konfirs}
      <span
        aria-hidden
        className="bg-border-control inline-block w-px self-stretch"
        style={{ height }}
      />
      <span className="leading-none font-medium" style={{ fontSize: Math.round(height * 0.82) }}>
        {product}
      </span>
    </span>
  );
}

/**
 * The Liro lockup: the wordmark and "Business Apps" in Space Grotesk 500.
 * It is also what the dark Liro band on konfirs.com shows, which is why it
 * takes its own colour rather than reading the page's theme.
 */
export function LiroLockup({
  height = 22,
  white = true,
  className,
}: {
  height?: number;
  white?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      <img
        src={white ? '/brand/liro-wordmark-white.svg' : '/brand/liro-wordmark-blue.svg'}
        alt="Liro"
        width={Math.round(height * LIRO_RATIO)}
        height={height}
        style={{ height, width: 'auto' }}
      />
      <span
        className="font-liro leading-none font-medium"
        style={{ fontSize: Math.round(height * 0.62) }}
      >
        Business Apps
      </span>
    </span>
  );
}

/** The symbol alone, for square spaces. Never beside the wordmark. */
export function KonfirsSymbol({
  size = 24,
  dark = false,
  className,
}: {
  size?: number;
  dark?: boolean;
  className?: string;
}) {
  return (
    <img
      src={dark ? '/brand/konfirs-symbol-white.svg' : '/brand/konfirs-symbol-black.svg'}
      alt="Konfirs"
      width={size}
      height={size}
      className={className}
    />
  );
}
