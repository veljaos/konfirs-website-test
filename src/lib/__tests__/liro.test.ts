import { describe, expect, it } from 'vitest';
import { DEMO_PATH, ENQUIRY_ANCHOR, resolveDemoCta, type DemoCta } from '../liro';

const labels = { demo: 'Isprobajte demo', enquiry: 'Pošaljite upit' };

describe('resolveDemoCta', () => {
  it('leaves every other link alone', () => {
    const cta = { label: 'Cenovnik', href: '/cenovnik' };
    expect(resolveDemoCta(cta, labels, 'https://demo.example.com')).toBe(cta);
    expect(resolveDemoCta(cta, labels, null)).toBe(cta);
  });

  it('opens the demo in a new tab once there is one', () => {
    const out = resolveDemoCta(
      { label: 'Isprobajte demo', href: DEMO_PATH },
      labels,
      'https://demo.example.com',
    );
    expect(out).toEqual({
      label: 'Isprobajte demo',
      href: 'https://demo.example.com',
      external: true,
      event: 'liro_demo_opened',
    });
  });

  it('becomes the written enquiry while there is no demo', () => {
    const out = resolveDemoCta<DemoCta>(
      { label: 'Isprobajte demo', href: DEMO_PATH },
      labels,
      null,
    );
    expect(out).toEqual({ label: 'Pošaljite upit', href: ENQUIRY_ANCHOR });
    expect(out.external).toBeUndefined();
  });

  it('survives a missing link', () => {
    expect(resolveDemoCta(null, labels, null)).toBeNull();
    expect(resolveDemoCta(undefined, labels, 'https://demo.example.com')).toBeUndefined();
  });
});
