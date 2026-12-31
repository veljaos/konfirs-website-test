import { describe, expect, it } from 'vitest';
import { askedHost, siteFromHost } from '@/lib/site';

describe('the host a person asked for', () => {
  it('is the Host header for a visitor, whatever else they send', () => {
    const sent = new Headers({ host: 'liro.konfirs.com', 'x-forwarded-host': 'konfirs.com' });
    expect(siteFromHost(askedHost(sent))).toBe('liro');
  });

  it('is the forwarded one when the server reads its own page', () => {
    for (const host of ['localhost:3000', '127.0.0.1:3000', '[::]:3000']) {
      const own = new Headers({ host, 'x-forwarded-host': 'akademija.konfirs.com' });
      expect(siteFromHost(askedHost(own))).toBe('akademija');
    }
    expect(askedHost(new Headers({ host: 'localhost:3000' }))).toBe('localhost:3000');
  });
});
