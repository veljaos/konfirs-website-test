import { Inter, Outfit, Space_Grotesk } from 'next/font/google';

/**
 * Three faces, self-hosted by next/font so nothing is fetched from a third
 * party at render time. Cyrillic is in the subsets because the Serbian
 * content is rendered in it on request.
 *
 * `size-adjust` comes from next/font's own fallback metrics, which is what
 * keeps the layout from shifting when the face arrives.
 */

export const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600'],
});

export const outfit = Outfit({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-outfit',
  weight: ['600'],
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-grotesk',
  weight: ['600'],
});

export const fontVariables = [inter.variable, outfit.variable, spaceGrotesk.variable].join(' ');
