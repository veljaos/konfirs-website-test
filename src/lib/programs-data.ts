import { cache } from 'react';
import { payloadClient } from '@/lib/payload/client';
import { calendarDay } from '@/lib/time/day';
import type { Locale } from '@/lib/i18n/locales';
import type { BuildFile, ReleaseView } from '@/lib/programs';
import type { Platform } from '@/payload/collections/programs';

type Row = Record<string, unknown>;

/** Every published program, in the order an editor set. */
export async function listPrograms(locale: Locale): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'programs',
    where: { _status: { equals: 'published' } },
    sort: ['order', 'name'],
    limit: 50,
    depth: 1,
    locale,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

export const isPreparing = (program: Row) => program.state !== 'available';

/**
 * The programs still being made, by name, with their addresses: a page that
 * names one of them says so.
 */
export const preparingPrograms = cache(async (locale: Locale): Promise<Map<string, string>> => {
  const programs = await listPrograms(locale);
  return new Map(
    programs.filter(isPreparing).map((one) => [String(one.name), `/programi/${String(one.slug)}`]),
  );
});

export async function programBySlug(slug: string, locale: Locale): Promise<Row | null> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'programs',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
    locale,
    overrideAccess: true,
  });
  return (found.docs[0] as unknown as Row) ?? null;
}

/**
 * The releases of one program, newest first, as the page reads them.
 *
 * A build's address is either our own route, which counts and resumes, or
 * whatever address an editor wrote for a build that lives on GitHub.
 */
export async function releasesOf(
  programId: string | number,
  locale: Locale,
): Promise<ReleaseView[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'releases',
    where: { program: { equals: programId } },
    sort: '-releasedOn',
    limit: 50,
    depth: 1,
    locale,
    overrideAccess: true,
  });

  return (found.docs as unknown as Row[]).map((release) => ({
    version: String(release.version ?? ''),
    releasedOn: calendarDay(release.releasedOn as string | null),
    channel: String(release.channel ?? 'stable'),
    files: (Array.isArray(release.files) ? (release.files as Row[]) : [])
      .map((entry): BuildFile | null => {
        const stored = entry.file as Row | string | number | null | undefined;
        const fileId = stored && typeof stored === 'object' ? stored.id : stored;
        const url = typeof entry.url === 'string' ? entry.url.trim() : '';
        const href =
          fileId !== null && fileId !== undefined && fileId !== ''
            ? `/api/programi/${String(fileId)}`
            : url;
        if (!href) return null;
        return {
          platform: String(entry.platform ?? 'windows') as Platform,
          architecture: String(entry.architecture ?? 'x64'),
          format: String(entry.format ?? 'zip'),
          sha256: typeof entry.sha256 === 'string' && entry.sha256 ? entry.sha256 : null,
          bytes: typeof entry.bytes === 'number' ? entry.bytes : null,
          codeSigned: entry.codeSigned === true,
          href,
          name:
            stored && typeof stored === 'object'
              ? String(stored.filename ?? '')
              : decodeURIComponent(url.split(/[?#]/)[0]!.split('/').at(-1) ?? ''),
          downloads: Number(entry.downloads ?? 0),
        };
      })
      .filter((file): file is BuildFile => file !== null),
  }));
}
