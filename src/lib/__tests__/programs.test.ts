import { describe, expect, it } from 'vitest';
import {
  checksumCommand,
  latestJson,
  newestStable,
  orderedFor,
  platformOf,
  readRange,
  readableSize,
} from '@/lib/programs';
import type { ReleaseView } from '@/lib/programs';
import { ProgramFiles } from '@/payload/collections/programs';

/**
 * The downloads page, as rules rather than as a layout.
 *
 * Which build somebody is offered first, which release is the current one,
 * how a size reads, what a program checking for its own update is told, and
 * how a half-finished download is resumed. Each of these is the kind of
 * thing that is right or wrong and nothing in between.
 */

const release = (version: string, releasedOn: string, channel = 'stable'): ReleaseView => ({
  version,
  releasedOn,
  channel,
  files: [
    {
      platform: 'linux',
      architecture: 'x64',
      format: 'appimage',
      sha256: 'c'.repeat(64),
      bytes: 90_000_000,
      codeSigned: false,
      href: '/api/programi/3',
      name: 'program-3',
      downloads: 0,
    },
    {
      platform: 'windows',
      architecture: 'x64',
      format: 'exe',
      sha256: 'a'.repeat(64),
      bytes: 120_000_000,
      codeSigned: false,
      href: '/api/programi/1',
      name: 'program-1',
      downloads: 0,
    },
  ],
});

describe('the platform a visitor is on', () => {
  it('reads the three it can serve', () => {
    expect(platformOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(platformOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('macos');
    expect(platformOf('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
  });

  it('offers nothing to a phone, because none of these run there', () => {
    expect(platformOf('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBeNull();
    expect(platformOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBeNull();
  });

  it('says nothing when it cannot tell', () => {
    expect(platformOf('')).toBeNull();
    expect(platformOf(null)).toBeNull();
  });
});

describe('which release is the current one', () => {
  it('is the newest stable, not the newest', () => {
    const releases = [
      release('2.0.0-beta.1', '2027-02-01', 'beta'),
      release('1.4.0', '2027-01-10'),
    ];
    expect(newestStable(releases)?.version).toBe('1.4.0');
  });

  it('is nothing when every release is a beta', () => {
    expect(newestStable([release('2.0.0-beta.1', '2027-02-01', 'beta')])).toBeNull();
  });
});

describe('which build is offered first', () => {
  it('is the one for the machine the reader is on', () => {
    const { first, rest } = orderedFor(release('1.4.0', '2027-01-10'), 'windows');
    expect(first?.platform).toBe('windows');
    expect(rest.map((file) => file.platform)).toEqual(['linux']);
  });

  it('offers none first when the platform is unknown, and all the rest', () => {
    const { first, rest } = orderedFor(release('1.4.0', '2027-01-10'), null);
    expect(first).toBeNull();
    expect(rest).toHaveLength(2);
  });
});

describe('a size somebody reads before pressing', () => {
  it('counts in megabytes, and in gigabytes past a thousand', () => {
    expect(readableSize(120_000_000)).toMatch(/^114(,4)?\u00a0MB$/);
    expect(readableSize(3_000_000_000)).toMatch(/GB$/);
  });

  it('says nothing about a size nobody recorded', () => {
    expect(readableSize(null)).toBeNull();
    expect(readableSize(0)).toBeNull();
  });
});

describe('what a program is told about its own update', () => {
  it('names the version, the address and the checksum, per platform', () => {
    const body = latestJson(
      { slug: 'liro-bridge', name: 'Liro Bridge' },
      newestStable([release('1.4.0', '2027-01-10')]),
      'https://konfirs.com',
    ) as {
      latest: { version: string; platforms: Record<string, { url: string; sha256: string }> };
    };

    expect(body.latest.version).toBe('1.4.0');
    expect(body.latest.platforms['windows-x64']?.url).toBe('https://konfirs.com/api/programi/1');
    expect(body.latest.platforms['windows-x64']?.sha256).toBe('a'.repeat(64));
  });

  it('says there is nothing yet rather than inventing a version', () => {
    const body = latestJson(
      { slug: 'liro-folio', name: 'Liro Folio' },
      null,
      'https://konfirs.com',
    );
    expect(body.latest).toBeNull();
  });
});

describe('resuming a download', () => {
  it('reads the three shapes a browser sends', () => {
    expect(readRange('bytes=0-', 1000)).toEqual({ start: 0, end: 999 });
    expect(readRange('bytes=100-199', 1000)).toEqual({ start: 100, end: 199 });
    expect(readRange('bytes=-200', 1000)).toEqual({ start: 800, end: 999 });
  });

  it('serves the whole file when nothing is asked for', () => {
    expect(readRange(null, 1000)).toBeNull();
  });

  it('refuses a range that is not in the file', () => {
    expect(readRange('bytes=2000-', 1000)).toBe('bad');
    expect(readRange('bytes=500-100', 1000)).toBe('bad');
    expect(readRange('bytes=-', 1000)).toBe('bad');
    expect(readRange('kilobytes=0-10', 1000)).toBe('bad');
  });

  it('clips an end past the last byte rather than refusing', () => {
    expect(readRange('bytes=900-5000', 1000)).toEqual({ start: 900, end: 999 });
  });
});

describe('checking a downloaded file', () => {
  it('gives the line for the machine the file is for', () => {
    expect(checksumCommand('windows', 'Liro Bridge.exe')).toBe(
      'certutil -hashfile "Liro Bridge.exe" SHA256',
    );
    expect(checksumCommand('macos', 'a.dmg')).toBe('shasum -a 256 "a.dmg"');
    expect(checksumCommand('linux', 'a.deb')).toBe('sha256sum "a.deb"');
  });
});

describe('uploading a build', () => {
  it('takes an .exe, which Payload refuses on its own', () => {
    expect(ProgramFiles.upload).toMatchObject({ allowRestrictedFileTypes: true });
  });
});
