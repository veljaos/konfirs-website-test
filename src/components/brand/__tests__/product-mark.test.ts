import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SectionLabel, hasProductMark } from '../product-mark';

/**
 * Liro Bridge has a mark of its own and Liro Folio has none. Both halves
 * matter: the icon has to appear where the product is named, and nothing may
 * be drawn in place of the logo Liro Folio does not have.
 */
describe('a product label', () => {
  it('carries the Liro Bridge icon', () => {
    const html = renderToStaticMarkup(createElement(SectionLabel, { label: 'Liro Bridge' }));
    expect(html).toContain('/brand/liro-bridge/liro-bridge-ikonica-256.png');
    // Decorative: the name is written beside it, in words.
    expect(html).toContain('alt=""');
    expect(html).toContain('Liro Bridge');
    expect(html).toMatch(/width="4[0-8]"/);
  });

  it('draws nothing for Liro Folio, which has no logo', () => {
    const html = renderToStaticMarkup(createElement(SectionLabel, { label: 'Liro Folio' }));
    expect(html).not.toContain('<img');
    expect(html).toContain('Liro Folio');
    expect(hasProductMark('Liro Folio')).toBe(false);
  });

  it('leaves every other eyebrow as it was', () => {
    const html = renderToStaticMarkup(createElement(SectionLabel, { label: 'Fakture' }));
    expect(html).toBe('<span class="label">Fakture</span>');
  });
});
