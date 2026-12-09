import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, configKeyOf, requestHash, sebPlist, sebSettings, verifySeb } from '../seb';

const settings = sebSettings({
  startUrl: 'https://akademija.konfirs.com/ispit/pdv',
  quitUrl: 'https://akademija.konfirs.com/nalog/obuke',
  quitPassword: 'tajna',
});

describe('canonicalJson', () => {
  it('sorts keys case-insensitively and writes no whitespace', () => {
    expect(canonicalJson({ b: 1, A: 2, c: true })).toBe('{"A":2,"b":1,"c":true}');
  });

  it('leaves originatorVersion out, as SEB requires', () => {
    expect(canonicalJson({ originatorVersion: 'SEB_3.5', a: 1 })).toBe('{"a":1}');
  });

  it('treats nested dictionaries the same way', () => {
    expect(canonicalJson({ a: { z: 1, Y: 2 } })).toBe('{"a":{"Y":2,"z":1}}');
  });

  it('keeps an array in its order', () => {
    expect(canonicalJson({ a: [3, 1, 2] })).toBe('{"a":[3,1,2]}');
  });
});

describe('configKeyOf', () => {
  it('is the hash of the canonical JSON', () => {
    const expected = createHash('sha256').update(canonicalJson(settings)).digest('hex');
    expect(configKeyOf(settings)).toBe(expected);
  });

  it('changes when any setting changes', () => {
    const other = sebSettings({
      startUrl: 'https://akademija.konfirs.com/ispit/drugi',
      quitUrl: 'https://akademija.konfirs.com/nalog/obuke',
    });
    expect(configKeyOf(other)).not.toBe(configKeyOf(settings));
  });
});

describe('verifySeb', () => {
  const url = 'https://akademija.konfirs.com/ispit/pdv';
  const configKey = configKeyOf(settings);

  it('refuses a request with neither header: that is a normal browser', () => {
    expect(verifySeb({ url, configKey })).toEqual({ ok: false, reason: 'no-headers' });
  });

  it('takes a right Config Key hash', () => {
    expect(verifySeb({ url, configKey, configKeyHash: requestHash(url, configKey) })).toEqual({
      ok: true,
    });
  });

  it('refuses a Config Key hash made for another URL', () => {
    expect(
      verifySeb({
        url,
        configKey,
        configKeyHash: requestHash('https://akademija.konfirs.com/drugo', configKey),
      }),
    ).toEqual({ ok: false, reason: 'config-key' });
  });

  it('refuses a changed configuration', () => {
    expect(verifySeb({ url, configKey, configKeyHash: requestHash(url, 'izmenjeno') })).toEqual({
      ok: false,
      reason: 'config-key',
    });
  });

  it('checks the Browser Exam Key where one was pasted in', () => {
    const bek = 'abc123';
    expect(
      verifySeb({
        url,
        configKey,
        configKeyHash: requestHash(url, configKey),
        requestHash: requestHash(url, bek),
        browserExamKeys: [bek],
      }),
    ).toEqual({ ok: true });

    expect(
      verifySeb({
        url,
        configKey,
        configKeyHash: requestHash(url, configKey),
        requestHash: requestHash(url, 'drugi'),
        browserExamKeys: [bek],
      }),
    ).toEqual({ ok: false, reason: 'browser-exam-key' });
  });

  it('takes any one of several pasted keys, one per platform', () => {
    const keys = ['windows-key', 'mac-key'];
    expect(
      verifySeb({
        url,
        configKey,
        configKeyHash: requestHash(url, configKey),
        requestHash: requestHash(url, 'mac-key'),
        browserExamKeys: keys,
      }),
    ).toEqual({ ok: true });
  });

  it('refuses a request hash alone when no key was pasted in', () => {
    expect(verifySeb({ url, configKey, requestHash: requestHash(url, 'whatever') })).toEqual({
      ok: false,
      reason: 'config-key',
    });
  });
});

describe('sebPlist', () => {
  it('writes a property list SEB can read', () => {
    const xml = sebPlist(settings);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<key>startURL</key>');
    expect(xml).toContain('<string>https://akademija.konfirs.com/ispit/pdv</string>');
    expect(xml).toContain('<key>allowedDisplaysMaxNumber</key>');
    expect(xml).toContain('<integer>1</integer>');
    expect(xml).toContain('<true/>');
    expect(xml.trimEnd().endsWith('</plist>')).toBe(true);
  });

  it('escapes a URL with a query', () => {
    const xml = sebPlist(
      sebSettings({ startUrl: 'https://x.test/a?b=1&c=2', quitUrl: 'https://x.test/' }),
    );
    expect(xml).toContain('https://x.test/a?b=1&amp;c=2');
  });

  it('stores the quit password hashed, never in the clear', () => {
    const xml = sebPlist(settings);
    expect(xml).not.toContain('tajna');
    expect(xml).toContain(createHash('sha256').update('tajna').digest('hex'));
  });
});
