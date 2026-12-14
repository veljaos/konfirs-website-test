import { describe, expect, it } from 'vitest';
import { stored } from '../build';

/**
 * What an invoice row keeps of the document it was drawn from.
 *
 * The logo is ninety kilobytes of base64 and the same on every invoice. Kept
 * per row it is most of the database and none of the meaning, and it is also
 * what made the pro forma fail to be issued at all: the field refuses more
 * than forty thousand characters.
 */

const document = {
  type: 'proforma',
  assets: { logo: { mime: 'image/svg+xml', data: 'x'.repeat(90_000) } },
  issuer: { name: 'Konfirs d.o.o. Beograd', logo: { asset: 'logo' } },
  document: { title: 'Predračun', lines: [{ label: 'Obuka', unit: 2_880_000 }] },
};

describe('what is kept on the invoice row', () => {
  it('leaves the pictures out', () => {
    const kept = JSON.parse(stored(document)) as Record<string, unknown>;
    expect(kept.assets).toBeUndefined();
    expect(kept.issuer).toEqual(document.issuer);
    expect(kept.document).toEqual(document.document);
  });

  it('is short enough for the field to take it', () => {
    expect(stored(document).length).toBeLessThan(40_000);
  });

  it('still names the logo, so the file can be drawn again', () => {
    expect(stored(document)).toContain('"asset":"logo"');
  });
});
