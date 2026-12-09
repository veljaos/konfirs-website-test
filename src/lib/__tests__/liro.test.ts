import { describe, expect, it } from 'vitest';
import {
  DEMO_MARK,
  DEMO_PATH,
  demoCopy,
  demoPageRedirects,
  enquiryPath,
  resolveDemoCta,
  type DemoCta,
} from '../liro';

const labels = { demo: 'Isprobajte demo', enquiry: 'Pošaljite upit', enquiryHref: '/upit' };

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
    expect(out).toEqual({ label: 'Pošaljite upit', href: '/upit' });
    expect(out.external).toBeUndefined();
  });

  it('survives a missing link', () => {
    expect(resolveDemoCta(null, labels, null)).toBeNull();
    expect(resolveDemoCta(undefined, labels, 'https://demo.example.com')).toBeUndefined();
  });
});

describe('enquiryPath', () => {
  it('is a page of its own in each language', () => {
    expect(enquiryPath('sr')).toBe('/upit');
    expect(enquiryPath('en')).toBe('/en/enquiry');
  });
});

describe('demoPageRedirects', () => {
  it('sends /demo to the enquiry while there is no demo', () => {
    expect(demoPageRedirects('liro', 'demo', false)).toBe(true);
    expect(demoPageRedirects('liro', 'probni', false)).toBe(true);
  });

  it('leaves the page alone once the demo exists', () => {
    expect(demoPageRedirects('liro', 'demo', true)).toBe(false);
  });

  it('is about the Liro host and that one address', () => {
    expect(demoPageRedirects('www', 'demo', false)).toBe(false);
    expect(demoPageRedirects('liro', 'cenovnik', false)).toBe(false);
  });
});

describe('demoCopy', () => {
  const hero = {
    blockType: 'heroBand',
    heading: 'Cela firma na jednom mestu.',
    reassurance: `${DEMO_MARK} Demo je gotova firma sa podacima.`,
  };

  it('drops the marked line while there is no demo', () => {
    expect(demoCopy(hero, false)).toEqual({
      blockType: 'heroBand',
      heading: 'Cela firma na jednom mestu.',
    });
  });

  it('shows it without the mark once there is a demo', () => {
    expect(demoCopy(hero, true)).toEqual({
      blockType: 'heroBand',
      heading: 'Cela firma na jednom mestu.',
      reassurance: 'Demo je gotova firma sa podacima.',
    });
  });

  it('takes a whole section whose heading needs the demo', () => {
    const panel = { blockType: 'ctaPanel', heading: `${DEMO_MARK} Pogledajte demo.` };
    expect(demoCopy(panel, false)).toBeNull();
    expect(demoCopy(panel, true)).toEqual({ blockType: 'ctaPanel', heading: 'Pogledajte demo.' });
  });

  it('returns unmarked sections untouched', () => {
    const block = { blockType: 'faq', heading: 'Česta pitanja' };
    expect(demoCopy(block, false)).toBe(block);
  });
});
