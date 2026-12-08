import { siteConfig, type SiteKey, type ThemeKey } from '@/lib/site';

/**
 * The colours the share image is drawn with.
 *
 * An ImageResponse is rendered outside the browser, so it cannot read
 * tokens.css: these are the same hexes as the tokens of each theme, and the
 * test beside this file fails if the two drift apart. That is the whole
 * reason the duplication is tolerable.
 */
export interface OgPalette {
  ground: string;
  ink: string;
  muted: string;
  accent: string;
}

export const OG_PALETTES: Record<ThemeKey, OgPalette> = {
  konfirs: { ground: '#f6f8fa', ink: '#141413', muted: '#5c5c58', accent: '#2e7d4f' },
  liro: { ground: '#141413', ink: '#ffffff', muted: '#9c9b95', accent: '#0078d4' },
  insights: { ground: '#141413', ink: '#ffffff', muted: '#9c9b95', accent: '#2b59c3' },
  intelligence: { ground: '#141413', ink: '#ffffff', muted: '#9c9b95', accent: '#2e7d4f' },
};

export function ogPalette(site: SiteKey): OgPalette {
  return OG_PALETTES[siteConfig(site).theme];
}
