import type { Platform } from '@/payload/collections/programs';
import { PLATFORMS } from '@/payload/collections/programs';

/**
 * Which build a visitor is offered first.
 *
 * One primary button for the platform they are on, everything else under
 * "Druge verzije": Hick's law, from the UX rules. The guess comes from the
 * user agent, which is a guess and is treated as one, so the other builds
 * are always one click away and never hidden behind a choice.
 */
export function platformOf(userAgent: string | null | undefined): Platform | null {
  const agent = (userAgent ?? '').toLowerCase();
  if (!agent) return null;
  // A phone first, and before macOS: an iPhone says "like Mac OS X" in its
  // user agent, and Android is Linux. Neither is a machine these run on, so
  // neither is offered a build it cannot use.
  if (/iphone|ipad|ipod|android|windows phone/.test(agent)) return null;
  if (/windows/.test(agent)) return 'windows';
  if (/mac os x|macintosh/.test(agent)) return 'macos';
  if (/linux|x11|cros/.test(agent)) return 'linux';
  return null;
}

export interface BuildFile {
  platform: Platform;
  architecture: string;
  format: string;
  sha256: string | null;
  bytes: number | null;
  codeSigned: boolean;
  /** Where the bytes come from: our own route, or somebody else's address. */
  href: string;
  /** What the file is called once downloaded, for the line that checks it. */
  name: string;
  downloads: number;
}

export interface ReleaseView {
  version: string;
  releasedOn: string;
  channel: string;
  files: BuildFile[];
}

/** The newest stable release, which is what a program page offers. */
export function newestStable(releases: readonly ReleaseView[]): ReleaseView | null {
  const stable = releases.filter((release) => release.channel === 'stable');
  return [...stable].sort((one, two) => two.releasedOn.localeCompare(one.releasedOn))[0] ?? null;
}

/** The builds of one release, the reader's platform first. */
export function orderedFor(
  release: ReleaseView | null,
  platform: Platform | null,
): { first: BuildFile | null; rest: BuildFile[] } {
  if (!release) return { first: null, rest: [] };
  const sorted = [...release.files].sort(
    (one, two) => PLATFORMS.indexOf(one.platform) - PLATFORMS.indexOf(two.platform),
  );
  const first = platform ? (sorted.find((file) => file.platform === platform) ?? null) : null;
  return { first, rest: sorted.filter((file) => file !== first) };
}

/** `412 MB`, `1,4 GB`: a size somebody reads before pressing a button. */
export function readableSize(bytes: number | null | undefined, locale = 'sr'): string | null {
  if (!bytes || bytes < 0) return null;
  const mega = bytes / (1024 * 1024);
  if (mega < 1024) {
    return `${new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'sr-RS', {
      maximumFractionDigits: mega < 10 ? 1 : 0,
    }).format(mega)}\u00a0MB`;
  }
  return `${new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'sr-RS', {
    maximumFractionDigits: 1,
  }).format(mega / 1024)}\u00a0GB`;
}

/**
 * What `latest.json` answers: the newest stable build per platform, with its
 * address and its checksum, so a program can check for its own updates
 * without anybody scraping a page.
 */
export function latestJson(
  program: { slug: string; name: string },
  release: ReleaseView | null,
  origin: string,
): Record<string, unknown> {
  if (!release) return { program: program.slug, name: program.name, latest: null };
  return {
    program: program.slug,
    name: program.name,
    latest: {
      version: release.version,
      releasedOn: release.releasedOn,
      platforms: Object.fromEntries(
        release.files.map((file) => [
          `${file.platform}-${file.architecture}`,
          {
            url: file.href.startsWith('http') ? file.href : `${origin}${file.href}`,
            format: file.format,
            sha256: file.sha256,
            bytes: file.bytes,
            codeSigned: file.codeSigned,
          },
        ]),
      ),
    },
  };
}

/** `bytes=0-`, `bytes=1000-1999`, `bytes=-500`, or nothing we can serve. */
export function readRange(
  header: string | null,
  size: number,
): { start: number; end: number } | null | 'bad' {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return 'bad';
  const [, from, to] = match;

  if (from === '' && to === '') return 'bad';
  if (from === '') {
    const last = Number(to);
    if (!Number.isFinite(last) || last <= 0) return 'bad';
    return { start: Math.max(0, size - last), end: size - 1 };
  }

  const start = Number(from);
  if (!Number.isFinite(start) || start >= size) return 'bad';
  const end = to === '' ? size - 1 : Math.min(Number(to), size - 1);
  if (!Number.isFinite(end) || end < start) return 'bad';
  return { start, end };
}

/** What to type to see a downloaded file's SHA-256, on the machine it is for. */
export function checksumCommand(platform: Platform, name: string): string {
  if (platform === 'windows') return `certutil -hashfile "${name}" SHA256`;
  if (platform === 'macos') return `shasum -a 256 "${name}"`;
  return `sha256sum "${name}"`;
}
