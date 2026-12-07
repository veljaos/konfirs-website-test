import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { OG_ACCENTS, ogAccent } from '../palette';

const tokens = fs.readFileSync(path.join(process.cwd(), 'src', 'styles', 'tokens.css'), 'utf8');

const tokenValue = (name: string): string | undefined =>
  new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8});`).exec(tokens)?.[1]?.toLowerCase();

describe('the share image palette', () => {
  it('uses the same accents as the stylesheet', () => {
    expect(tokenValue('accent-green-600')).toBe(OG_ACCENTS.green);
    expect(tokenValue('accent-liro-600')).toBe(OG_ACCENTS.liro);
  });

  it('gives Liro its own accent and everything else the house one', () => {
    expect(ogAccent('liro')).toBe(OG_ACCENTS.liro);
    for (const site of ['www', 'intelligence', 'insights', 'akademija'] as const) {
      expect(ogAccent(site)).toBe(OG_ACCENTS.green);
    }
  });
});
