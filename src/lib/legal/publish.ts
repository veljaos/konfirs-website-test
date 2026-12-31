import type { BasePayload, PayloadRequest } from 'payload';
import { proseWithHeadings } from '@/lib/blocks/build';
import { today } from '@/lib/time/day';
import { LEGAL_KEYS, legalPath, type LegalKey } from './documents';
import { confirmedVersions, inForce, type LegalVersion } from './store';
import { readLegal, withoutLinks } from './text';

/**
 * The page of the site that stands for a legal text.
 *
 * The words are read from the version itself. The page is what the sitemap,
 * the search, the links and the language menu know about, so it is written
 * and published here, with the same words, the day a version starts to
 * apply. Until a text is confirmed whatever page was there stays as it is.
 */
export async function showLegalPages(
  payload: BasePayload,
  options: { req?: PayloadRequest; only?: LegalKey } = {},
): Promise<number> {
  const keys = options.only ? [options.only] : LEGAL_KEYS;
  const versions = await confirmedVersions(payload, { document: { in: keys } }, options.req);
  let shown = 0;
  for (const key of keys) {
    const current = inForce(
      versions.filter((one) => one.document === key),
      today(),
    );
    if (current && (await show(payload, current, options.req))) shown += 1;
  }
  return shown;
}

async function show(
  payload: BasePayload,
  version: LegalVersion,
  req?: PayloadRequest,
): Promise<boolean> {
  const slug = legalPath(version.document).slice(1);
  const how = { locale: 'sr', overrideAccess: true, req } as const;
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: 'www' } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 0,
    ...how,
  });
  const page = docs[0] as unknown as
    { id: number; legalVersion?: number | null; _status?: string; seo?: object } | undefined;
  if (page?.legalVersion === version.id && page._status === 'published') return false;

  const data = {
    title: version.title,
    blocks: [
      proseWithHeadings({
        sections: [
          ...(version.lead ? [{ paragraphs: [withoutLinks(version.lead)] }] : []),
          ...version.articles.map((one, at) => ({
            heading: `${String(at + 1)}. ${one.heading}`,
            paragraphs: plain(one.text),
          })),
        ],
      }),
    ],
    seo: { ...page?.seo, description: shortened(withoutLinks(version.lead)) },
    legalVersion: version.id,
    holdUntilWritten: false,
    placeholderNote: null,
    reviewNote: null,
    _status: 'published' as const,
  } as never;
  if (page) await payload.update({ collection: 'pages', id: page.id, data, ...how });
  else {
    await payload.create({
      collection: 'pages',
      data: { ...(data as object), site: 'www', slug } as never,
      ...how,
    });
  }
  return true;
}

const plain = (text: string): string[] =>
  readLegal(text).flatMap((block) =>
    block.kind === 'text'
      ? [withoutLinks(block.text)]
      : block.kind === 'list'
        ? block.items.map(withoutLinks)
        : block.rows.map((row) =>
            row.map((cell, at) => `${block.head[at] ?? ''}: ${withoutLinks(cell)}`).join('. '),
          ),
  );

/** Whole words, and no more of them than a search result shows. */
export function shortened(text: string, most = 155): string {
  if (text.length <= most) return text;
  return `${text.slice(0, text.lastIndexOf(' ', most - 1)).replace(/[,.;:]$/, '')}…`;
}
