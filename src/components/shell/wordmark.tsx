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
 * Liro is the three words "Liro Business Apps", set alike: the product has
 * one name and it reads as one name. Insights,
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
  //
  // Under 400 px the wordmark becomes the symbol. The full lockup is about
  // 210 px wide, and beside the host switcher, the language and the menu
  // button at 390 px there is not that much: the product name was cut off
  // mid-word, which is the one part of the lockup that cannot be. The
  // symbol says Konfirs in a quarter of the width.
  const product = config.name.replace(/^Konfirs\s+/, '');
  return (
    <span className={cn('inline-flex items-center gap-2 sm:gap-3', className)}>
      <span className="hidden min-[400px]:inline-flex">{konfirs}</span>
      <span className="inline-flex min-[400px]:hidden">
        <KonfirsSymbol size={height} dark={dark} />
      </span>
      <span
        aria-hidden
        className="bg-border-control inline-block w-px self-stretch"
        style={{ height }}
      />
      <span
        translate="no"
        className="leading-none font-medium whitespace-nowrap"
        style={{ fontSize: Math.round(height * 0.82) }}
      >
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
  /*
   * Three words, one style.
   *
   * The lockup used to be the drawn Liro wordmark with "Business Apps" set
   * beside it in type: two faces, two weights and two sizes for one name,
   * which read as a product called Liro with something written after it.
   * The product is called Liro Business Apps, so all three words are set the
   * same way, in Space Grotesk 500, at one size.
   *
   * The drawn wordmark is still the mark: it is the icon, the favicon and
   * what the application itself carries. It is not how the name is written
   * in a sentence or in a header, which is what this is.
   */
  /*
   * The mark is in front of the words now. Round seven's review asked for
   * the drawn mark in the header and the footer, where there was only type;
   * setting "Liro" from the drawn wordmark and "Business Apps" in type
   * beside it is the two-faces problem above, so the icon stands in front
   * of all three words instead. The icon is the mark, the words are the
   * name, and neither is pretending to be the other.
   */
  /*
   * Under 400 px the same three words are set smaller rather than cut.
   *
   * "Liro Business Apps" was running out of the header at 390 px and ending
   * as "Liro Business Ap…". The name is the name: it does not get shortened
   * to fit a phone. It gets set at thirteen pixels instead of fifteen,
   * which fits, and the icon shrinks with it.
   */
  const size = Math.round(height * 0.82);
  return (
    <span
      className={cn(
        'font-liro inline-flex items-center gap-1.5 leading-none font-medium whitespace-nowrap sm:gap-2',
        'text-[13px] min-[400px]:text-[length:var(--lockup-size)]',
        white ? 'text-white' : 'text-[#0078D4]',
        className,
      )}
      style={{ ['--lockup-size' as string]: `${String(size)}px` }}
    >
      <img
        src="/brand/liro-icon.svg"
        alt=""
        width={height}
        height={height}
        className="h-[16px] w-[16px] shrink-0 min-[400px]:h-[var(--lockup-icon)] min-[400px]:w-[var(--lockup-icon)]"
        style={{ ['--lockup-icon' as string]: `${String(height)}px` }}
      />
      Liro Business Apps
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
